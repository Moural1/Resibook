import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

import { isDisabledCommercialRoute } from "../src/lib/product-config.ts";
import {
  isResibookAdmin,
  isSubscriptionExempt,
} from "../src/lib/auth-role.ts";
import { detectDirectIdentifier } from "../src/lib/clinical-privacy.ts";
import { buildWebhookEventId } from "../src/lib/billing/webhook-event-id.ts";
import { BILLING_PLANS, MERCADO_PAGO_WEBHOOK_URL } from "../src/lib/billing/plans.ts";
import {
  getBillingRuntimeConfig,
  getMercadoPagoAccessToken,
} from "../src/lib/billing/config.ts";
import { buildCheckoutPayload } from "../src/lib/billing/checkout-payload.ts";
import { sanitizeBillingLog } from "../src/lib/billing/logger.ts";
import { buildSubscriptionRow } from "../src/lib/billing/persistence.ts";
import { normalizeBillingEmail } from "../src/lib/billing/email.ts";
import {
  extractMercadoPagoDiagnostic,
  MercadoPagoApiError,
  mercadoPagoErrorResponse,
} from "../src/lib/billing/mercado-pago-error.ts";
import {
  buildManualPixOrder,
  getManualPixAccessState,
  getManualPixDaysRemaining,
  getManualPixConfig,
  isManualPixExpiringSoon,
} from "../src/lib/billing/manual-pix.ts";
import {
  getBestActiveEntitlement,
  hasSubscriptionAccess,
} from "../src/lib/billing/entitlement.ts";
import {
  buildExternalReference,
  parseExternalReference,
  verifyMercadoPagoSignature,
} from "../src/lib/billing/security.ts";

test("filtro clínico detecta identificadores diretos sem bloquear dados clínicos comuns", () => {
  assert.equal(detectDirectIdentifier("CPF: 123.456.789-00"), "cpf");
  assert.equal(detectDirectIdentifier("nome do paciente: Maria"), "labelled_identifier");
  assert.equal(detectDirectIdentifier("contato teste@example.com"), "email");
  assert.equal(detectDirectIdentifier("FC 88 bpm, QRS 90 ms, dor torácica"), null);
});

test("rotas de IA usam cota atômica sem armazenar conteúdo clínico", () => {
  const migration = readFileSync(
    new URL(
      "../supabase/migrations/20260813120000_critical_security_baseline.sql",
      import.meta.url
    ),
    "utf8"
  );
  const caseRoute = readFileSync(
    new URL("../src/app/api/ai/case-review/route.ts", import.meta.url),
    "utf8"
  );
  const ecgRoute = readFileSync(
    new URL("../src/app/api/ecg/analyze/route.ts", import.meta.url),
    "utf8"
  );

  assert.match(migration, /create table if not exists public\.ai_rate_limit_events/);
  assert.match(migration, /pg_advisory_xact_lock/);
  assert.match(migration, /case p_route[\s\S]*case-review[\s\S]*ecg-analyze/);
  assert.doesNotMatch(migration, /\b(prompt|image|clinical_content)\s+text\b/i);
  assert.match(caseRoute, /consumeAiRateLimit\(supabase, "case-review"\)/);
  assert.match(ecgRoute, /consumeAiRateLimit\(supabase, "ecg-analyze"\)/);
  assert.match(ecgRoute, /deidentifiedConfirmed !== true/);
});

test("webhook usa identificador do provedor e ledger idempotente", () => {
  assert.equal(
    buildWebhookEventId({
      bodyEventId: 987,
      requestId: "request-1",
      notificationType: "payment",
      dataId: "123",
    }),
    "event:987"
  );
  assert.equal(
    buildWebhookEventId({
      requestId: "request-1",
      notificationType: "payment",
      dataId: "123",
    }),
    "request:request-1"
  );

  const migration = readFileSync(
    new URL(
      "../supabase/migrations/20260813120000_critical_security_baseline.sql",
      import.meta.url
    ),
    "utf8"
  );
  const route = readFileSync(
    new URL("../src/app/api/mercado-pago/webhook/route.ts", import.meta.url),
    "utf8"
  );
  assert.match(migration, /unique \(provider, environment, provider_event_id\)/);
  assert.match(migration, /force row level security/);
  assert.match(route, /claimWebhookEvent/);
  assert.match(route, /finishWebhookEvent/);
});

test("full catalog follows the real entitlement without granting admin", () => {
  const email = "igormouralopes@hotmail.com";
  const migration = readFileSync(
    new URL(
      "../supabase/migrations/20260808120000_prescription_access_by_entitlement.sql",
      import.meta.url
    ),
    "utf8"
  );

  assert.equal(isSubscriptionExempt({ email }), true);
  assert.equal(isResibookAdmin({ email }), false);
  assert.match(migration, /igormouralopes@hotmail\.com/);
  assert.match(migration, /from public\.billing_subscriptions as subscription/);
  assert.match(migration, /subscription\.user_id = \(select auth\.uid\(\)\)/);
  assert.match(migration, /subscription\.environment = 'production'/);
  assert.match(migration, /subscription\.plan_id = 'complete'/);
  assert.match(migration, /subscription\.status = 'authorized'/);
  assert.match(migration, /subscription\.status in \('active', 'cancelled'\)/);
  assert.match(migration, /subscription\.current_period_end > now\(\)/);
  assert.match(migration, /security invoker/i);
  assert.doesNotMatch(
    migration,
    /for (insert|update|delete)[\s\S]*has_resibook_full_clinical_access/i
  );
});

test("carteira de pacientes permanece disponível para usuários autenticados", () => {
  assert.equal(isDisabledCommercialRoute("/pacientes"), false);
  assert.equal(isDisabledCommercialRoute("/pacientes/123"), false);
  assert.equal(isDisabledCommercialRoute("/api/patients"), false);
  assert.equal(isDisabledCommercialRoute("/api/patients/123"), false);
});

test("admin vem só da marcação interna, nunca do e-mail", () => {
  assert.equal(isResibookAdmin({ email: "igormoura@resibook.com" }), false);
  assert.equal(
    isResibookAdmin({ email: "igormoura@resibook.com", user_metadata: { role: "admin" } }),
    false
  );
  assert.equal(isResibookAdmin({ email: "medico@example.com" }), false);
  assert.equal(
    isResibookAdmin({
      email: "medico@example.com",
      app_metadata: { role: "admin" },
    }),
    true
  );
});

test("contas internas ficam isentas da cobrança sem receber permissão administrativa", () => {
  for (const email of ["liviaarosa05@gmail.com", "convidado@resibook.com"]) {
    assert.equal(isSubscriptionExempt({ email }), true);
    assert.equal(isResibookAdmin({ email }), false);
  }
  assert.equal(isSubscriptionExempt({ email: " LIVIAAROSA05@GMAIL.COM " }), true);
  // Contas antigas da equipe no domínio resibook.com não isentam mais.
  for (const email of [
    "liviarosa@resibook.com",
    "thiagoyan@resibook.com",
    "isabellaestevo@resibook.com",
  ]) {
    assert.equal(isSubscriptionExempt({ email }), false);
  }
  assert.equal(isSubscriptionExempt({ email: "medico@example.com" }), false);
});

test("contas internas leem todo o banco de prescrições sem ganhar escrita administrativa", () => {
  const migration = readFileSync(
    new URL(
      "../supabase/migrations/20260806120000_full_clinical_access_prescriptions.sql",
      import.meta.url
    ),
    "utf8"
  );
  const internalAccounts = readFileSync(
    new URL("../supabase/migrations/20261029120000_internal_accounts_update.sql", import.meta.url),
    "utf8"
  );

  for (const email of ["igormouralopes@hotmail.com", "liviaarosa05@gmail.com", "convidado@resibook.com"]) {
    assert.match(internalAccounts, new RegExp(email.replaceAll(".", "\\.")));
  }
  for (const email of ["liviarosa@resibook.com", "thiagoyan@resibook.com", "isabellaestevo@resibook.com"]) {
    assert.doesNotMatch(internalAccounts, new RegExp(email.replaceAll(".", "\\.")));
  }

  assert.match(migration, /create policy prescription_templates_clinical_read/);
  assert.match(
    migration,
    /for select to authenticated[\s\S]*review_status = 'revisado'[\s\S]*public\.has_resibook_full_clinical_access\(\)/
  );
  assert.doesNotMatch(
    migration,
    /for (insert|update|delete)[\s\S]*has_resibook_full_clinical_access/i
  );
});

test("edição biblioteca bloqueia IA clínica e consultas também nas APIs", () => {
  assert.equal(isDisabledCommercialRoute("/consulta-audio"), true);
  assert.equal(isDisabledCommercialRoute("/api/ai/case-review"), true);
  assert.equal(isDisabledCommercialRoute("/api/consultas"), true);
  assert.equal(isDisabledCommercialRoute("/api/consultas/123"), true);
});

test("rotas da biblioteca permanecem disponíveis", () => {
  assert.equal(isDisabledCommercialRoute("/calculadoras"), false);
  assert.equal(isDisabledCommercialRoute("/meu-resibook"), false);
  assert.equal(isDisabledCommercialRoute("/api/global-search"), false);
});

test("preços dos planos não podem ser controlados pelo navegador", () => {
  assert.equal(BILLING_PLANS.basic.price, 30);
  assert.equal(BILLING_PLANS.complete.price, 50);
});

test("checkout usa o webhook público definitivo de assinaturas", () => {
  assert.equal(
    MERCADO_PAGO_WEBHOOK_URL,
    "https://www.resibook.com.br/api/mercado-pago/webhook"
  );
});

test("referência de cobrança vincula somente usuário e plano válidos", () => {
  const userId = "123e4567-e89b-12d3-a456-426614174000";
  const reference = buildExternalReference(userId, "complete", "test");
  assert.deepEqual(parseExternalReference(reference), {
    userId,
    planId: "complete",
    environment: "test",
  });
  assert.deepEqual(parseExternalReference(`resibook|${userId}|basic`), {
    userId,
    planId: "basic",
    environment: "production",
  });
  assert.equal(parseExternalReference("resibook|outro|admin"), null);
});

test("webhook do Mercado Pago exige assinatura HMAC válida", () => {
  const secret = "segredo-de-teste";
  const dataId = "ABC123";
  const requestId = "request-1";
  const timestamp = "1704908010";
  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${timestamp};`;
  const hash = createHmac("sha256", secret)
    .update(manifest)
    .digest("hex");

  assert.equal(verifyMercadoPagoSignature({
    xSignature: `ts=${timestamp},v1=${hash}`,
    xRequestId: requestId,
    dataId,
    secret,
  }), true);
  assert.equal(verifyMercadoPagoSignature({
    xSignature: `ts=${timestamp},v1=${"0".repeat(64)}`,
    xRequestId: requestId,
    dataId,
    secret,
  }), false);
});

test("checkout de teste usa comprador, referência e aviso isolados", () => {
  const payload = buildCheckoutPayload({
    environment: "test",
    plan: BILLING_PLANS.basic,
    userId: "123e4567-e89b-12d3-a456-426614174000",
    billingEmail: "real@example.com",
    testPayerEmail: "buyer@testuser.com",
    siteUrl: "https://preview.example.com",
  });
  assert.equal(payload.payer_email, "buyer@testuser.com");
  assert.match(payload.reason, /^\[TESTE\]/);
  assert.match(payload.external_reference, /\|test\|/);
  assert.equal(payload.notification_url, MERCADO_PAGO_WEBHOOK_URL);
});

test("checkout de produção preserva o comprador real e exige env crítica", () => {
  const env = {
    NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "service-role",
    MERCADO_PAGO_ACCESS_TOKEN: "production-token",
    MERCADO_PAGO_WEBHOOK_SECRET: "production-secret",
    RESIBOOK_BILLING_TEST_MODE: "false",
  };
  assert.equal(getBillingRuntimeConfig(env).configured, true);
  assert.equal(getBillingRuntimeConfig({ ...env, MERCADO_PAGO_ACCESS_TOKEN: "" }).configured, false);

  const payload = buildCheckoutPayload({
    environment: "production",
    plan: BILLING_PLANS.complete,
    userId: "123e4567-e89b-12d3-a456-426614174000",
    billingEmail: "customer@example.com",
    siteUrl: "https://www.resibook.com.br",
  });
  assert.equal(payload.payer_email, "customer@example.com");
  assert.doesNotMatch(payload.reason, /TESTE/);
  assert.match(payload.external_reference, /\|production\|/);
  assert.equal(getMercadoPagoAccessToken("production", env), "production-token");
  assert.notEqual(getMercadoPagoAccessToken("production", {
    ...env,
    MERCADO_PAGO_TEST_ACCESS_TOKEN: "test-token",
  }), "test-token");
});

test("e-mail de cobrança é editável, normalizado e validado", () => {
  assert.equal(normalizeBillingEmail(" Buyer@Example.COM "), "buyer@example.com");
  assert.equal(normalizeBillingEmail("email-invalido"), null);
});

test("erro do Mercado Pago retorna diagnóstico controlado e sanitizado", () => {
  const diagnostic = extractMercadoPagoDiagnostic({
    message: "payer buyer@example.com invalid",
    error: "bad_request",
    status_detail: "subscription_invalid_user",
    cause: [{ code: "invalid_email", payer_email: "buyer@example.com" }],
  });
  const response = mercadoPagoErrorResponse(
    new MercadoPagoApiError(400, "/preapproval", diagnostic, "request-123")
  );
  assert.equal(response.error, "mercado_pago_checkout_failed");
  assert.equal(response.mercadoPagoStatus, 400);
  assert.equal(response.mercadoPagoStatusDetail, "subscription_invalid_user");
  assert.doesNotMatch(JSON.stringify(response), /buyer@example\.com/);
});

test("modo teste nunca permite enforcement comercial", () => {
  const config = getBillingRuntimeConfig({
    NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "service-role",
    MERCADO_PAGO_TEST_ACCESS_TOKEN: "test-token",
    MERCADO_PAGO_TEST_WEBHOOK_SECRET: "test-secret",
    MERCADO_PAGO_TEST_PAYER_EMAIL: "buyer@testuser.com",
    RESIBOOK_BILLING_TEST_MODE: "true",
    RESIBOOK_ENFORCE_SUBSCRIPTIONS: "true",
  });
  assert.equal(config.configured, true);
  assert.equal(config.enforcementSafe, false);
});

test("enforcement false mantém o acesso liberado mesmo com produção configurada", () => {
  const config = getBillingRuntimeConfig({
    NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "service-role",
    MERCADO_PAGO_ACCESS_TOKEN: "production-token",
    MERCADO_PAGO_WEBHOOK_SECRET: "production-secret",
    RESIBOOK_BILLING_TEST_MODE: "false",
    RESIBOOK_ENFORCE_SUBSCRIPTIONS: "false",
  });
  assert.equal(config.configured, true);
  assert.equal(config.enforcementRequested, false);
  assert.equal(config.enforcementSafe, false);
});

test("referências externas mantêm usuários isolados", () => {
  const first = parseExternalReference(
    buildExternalReference("123e4567-e89b-12d3-a456-426614174000", "basic", "production")
  );
  const second = parseExternalReference(
    buildExternalReference("223e4567-e89b-12d3-a456-426614174001", "basic", "production")
  );
  assert.notEqual(first?.userId, second?.userId);
});

test("sincronização prepara billing_subscriptions com ambiente e preço validados", () => {
  const reference = {
    userId: "123e4567-e89b-12d3-a456-426614174000",
    planId: "basic",
    environment: "test",
  };
  const valid = buildSubscriptionRow({
    environment: "test",
    reference,
    paymentId: "payment-123",
    currentPeriodStart: "2026-07-03T00:00:00.000Z",
    now: "2026-07-03T00:00:00.000Z",
    subscription: {
      id: "preapproval-1",
      status: "authorized",
      auto_recurring: { transaction_amount: 30, currency_id: "BRL" },
    },
  });
  assert.equal(valid.environment, "test");
  assert.equal(valid.status, "authorized");
  assert.equal(valid.mercado_pago_payment_id, "payment-123");
  assert.equal(valid.current_period_start, "2026-07-03T00:00:00.000Z");

  const invalid = buildSubscriptionRow({
    environment: "test",
    reference,
    subscription: {
      id: "preapproval-2",
      status: "authorized",
      auto_recurring: { transaction_amount: 1, currency_id: "BRL" },
    },
  });
  assert.equal(invalid.status, "invalid_amount");

  const rejected = buildSubscriptionRow({
    environment: "production",
    reference: { ...reference, environment: "production" },
    paymentStatus: "rejected",
    paymentStatusDetail: "cc_rejected_other_reason",
    subscription: {
      id: "preapproval-rejected",
      status: "pending",
      auto_recurring: { transaction_amount: 30, currency_id: "BRL" },
    },
  });
  assert.equal(rejected.status, "payment_failed");
  assert.equal(hasSubscriptionAccess(rejected), false);
});

test("logs de billing removem credenciais e dados pessoais", () => {
  const secret = "APP_USR-super-secret-token";
  const sanitized = JSON.stringify(sanitizeBillingLog({
    accessToken: secret,
    webhookSecret: "webhook-value",
    nested: { payerEmail: "person@example.com", status: 401 },
  }));
  assert.doesNotMatch(sanitized, /APP_USR|webhook-value|person@example\.com/);
  assert.match(sanitized, /REDACTED/);
  assert.match(sanitized, /401/);
});

test("cancelamento mantém acesso somente até o fim do período pago", () => {
  const now = new Date("2026-07-04T12:00:00.000Z");
  assert.equal(
    hasSubscriptionAccess(
      {
        plan_id: "complete",
        status: "cancelled",
        current_period_end: "2026-08-04T12:00:00.000Z",
      },
      now
    ),
    true
  );
  assert.equal(
    hasSubscriptionAccess(
      {
        plan_id: "complete",
        status: "cancelled",
        current_period_end: "2026-07-03T12:00:00.000Z",
      },
      now
    ),
    false
  );
});

test("plano completo ativo prevalece sobre o básico", () => {
  const entitlement = getBestActiveEntitlement([
    { plan_id: "basic", status: "authorized", current_period_end: null },
    { plan_id: "complete", status: "authorized", current_period_end: null },
  ]);
  assert.equal(entitlement?.plan_id, "complete");
});

test("cancelamento pendente não cria período de acesso pago", () => {
  const row = buildSubscriptionRow({
    environment: "production",
    reference: {
      userId: "123e4567-e89b-12d3-a456-426614174000",
      planId: "basic",
      environment: "production",
    },
    currentPeriodEnd: "2026-08-04T12:00:00.000Z",
    keepAccessAfterCancellation: false,
    subscription: {
      id: "preapproval-pending-cancelled",
      status: "cancelled",
      next_payment_date: "2026-08-04T12:00:00.000Z",
    },
  });
  assert.equal(row.current_period_end, null);
});

test("Pix manual cria pedido pending com preço controlado pelo servidor", () => {
  const order = buildManualPixOrder({
    userId: "123e4567-e89b-12d3-a456-426614174000",
    planId: "complete",
    customerEmail: "doctor@example.com",
    customerName: "Dra. Teste",
  });
  assert.equal(order?.status, "pending");
  assert.equal(order?.payment_method, "pix_manual");
  assert.equal(order?.amount, 50);
  assert.equal(getManualPixConfig({}).configured, false);
});

test("Pix manual aprovado libera somente o período vigente", () => {
  const now = new Date("2026-07-05T12:00:00.000Z");
  assert.equal(hasSubscriptionAccess({
    plan_id: "complete",
    status: "active",
    current_period_end: "2026-08-04T12:00:00.000Z",
  }, now), true);
  assert.equal(hasSubscriptionAccess({
    plan_id: "complete",
    status: "active",
    current_period_end: "2026-07-04T12:00:00.000Z",
  }, now), false);
  assert.equal(hasSubscriptionAccess({
    plan_id: "complete",
    status: "rejected",
    current_period_end: "2026-08-04T12:00:00.000Z",
  }, now), false);
});

test("painel Pix identifica vencimento e dias restantes", () => {
  const order = {
    id: "123e4567-e89b-12d3-a456-426614174000",
    plan_id: "complete",
    status: "approved",
    amount: 50,
    customer_email: "doctor@example.com",
    created_at: "2026-07-05T12:00:00.000Z",
    access_expires_at: "2026-07-08T00:00:00.000Z",
  };
  assert.equal(
    getManualPixAccessState(order, new Date("2026-07-06T12:00:00.000Z")),
    "active"
  );
  assert.equal(
    getManualPixDaysRemaining(order.access_expires_at, new Date("2026-07-06T12:00:00.000Z")),
    2
  );
  assert.equal(
    getManualPixAccessState(order, new Date("2026-07-08T00:00:00.000Z")),
    "expired"
  );
  assert.equal(
    isManualPixExpiringSoon(order.access_expires_at, new Date("2026-07-06T12:00:00.000Z")),
    true
  );
  assert.equal(
    isManualPixExpiringSoon("2026-08-08T00:00:00.000Z", new Date("2026-07-06T12:00:00.000Z")),
    false
  );
});

test("painel Pix permite renovar e encerrar acesso sem abrir o Supabase", () => {
  const route = readFileSync(
    new URL("../src/app/api/admin/pix-manual/route.ts", import.meta.url),
    "utf8"
  );
  const client = readFileSync(
    new URL("../src/app/admin/pix-manual/pix-manual-admin-client.tsx", import.meta.url),
    "utf8"
  );
  assert.match(route, /action === "renew"/);
  assert.match(route, /action === "revoke"/);
  assert.match(route, /current_period_end: nextEnd\.toISOString\(\)/);
  assert.match(route, /status: "cancelled"/);
  assert.match(client, /Renovar \+30 dias/);
  assert.match(client, /Encerrar acesso/);
  assert.match(client, /Vence em 7 dias/);
});

test("checkout Pix orienta comprovante, status e renovação manual", () => {
  const checkout = readFileSync(
    new URL("../src/app/assinar/assinar-client.tsx", import.meta.url),
    "utf8"
  );
  const subscription = readFileSync(
    new URL("../src/app/minha-assinatura/page.tsx", import.meta.url),
    "utf8"
  );
  assert.match(checkout, /Enviar comprovante/);
  assert.match(checkout, /Atualizar status/);
  assert.match(checkout, /Aguardando conferência do comprovante/);
  assert.match(checkout, /Após conferência, o acesso fica ativo por 30 dias/);
  assert.match(subscription, /Pagamento por Pix manual/);
  assert.match(subscription, /Gere um novo pedido Pix para renovar/);
});

test("contas isentas não permanecem na tela de assinatura", () => {
  const subscribePage = readFileSync(
    new URL("../src/app/assinar/page.tsx", import.meta.url),
    "utf8"
  );

  assert.match(subscribePage, /isSubscriptionExempt\(user\)/);
  assert.match(subscribePage, /redirect\("\/dashboard"\)/);
  assert.ok(
    subscribePage.indexOf("isSubscriptionExempt(user)") <
      subscribePage.indexOf('.from("manual_pix_orders")')
  );
});

test("ECG guiado associa imagem local com checklist sem laudo automático", () => {
  const page = readFileSync(
    new URL("../src/app/ecg-guiado/page.tsx", import.meta.url),
    "utf8"
  );
  const route = readFileSync(
    new URL("../src/app/api/ecg/analyze/route.ts", import.meta.url),
    "utf8"
  );
  const shell = readFileSync(
    new URL("../src/components/app-shell.tsx", import.meta.url),
    "utf8"
  );
  assert.match(page, /ECG guiado/);
  assert.match(page, /accept="image\/\*"/);
  assert.match(page, /URL\.createObjectURL/);
  assert.match(page, /Analisar imagem com IA/);
  assert.match(page, /Cruzamento com dados manuais/);
  assert.match(page, /não faz diagnóstico automático por IA/i);
  assert.match(page, /Texto para evolução/);
  assert.match(route, /OPENAI_API_KEY/);
  assert.match(route, /input_image/);
  assert.match(route, /Não dê laudo definitivo/);
  assert.doesNotMatch(route, /billing_subscriptions|manual_pix_orders|insert\(/);
  assert.match(shell, /\/ecg-guiado/);
});

test("limpeza de usuários protege contas internas e remove registros órfãos", () => {
  const route = readFileSync(
    new URL("../src/app/api/admin/users/route.ts", import.meta.url),
    "utf8"
  );
  assert.match(route, /isSubscriptionExempt\(\{ email \}\)/);
  assert.match(route, /from\("login_logs"\)\.delete\(\)/);
  assert.match(route, /from\("blocked_users"\)\.delete\(\)/);
  assert.match(route, /deletedAccount: Boolean\(target\)/);
});

test("migration Pix isola usuários e restringe aprovação ao admin", () => {
  const migration = readFileSync(
    new URL("../supabase/migrations/20260705120000_manual_pix_billing.sql", import.meta.url),
    "utf8"
  );
  assert.match(migration, /user_id = \(select auth\.uid\(\)\)/);
  assert.match(migration, /public\.is_resibook_admin\(\)/);
  assert.match(migration, /if not public\.is_resibook_admin\(\)/);
  assert.match(migration, /status = 'active'/);
  assert.match(migration, /payment_method[\s\S]+pix_manual/);
  assert.doesNotMatch(migration, /for update to authenticated[\s\S]{0,120}user_id = \(select auth\.uid\(\)\)/);
});

test("nova tentativa de pagamento não libera acesso pelo botão", () => {
  const actions = readFileSync(
    new URL("../src/app/minha-assinatura/billing-actions.tsx", import.meta.url),
    "utf8"
  );
  assert.match(actions, /retry=1/);
  assert.doesNotMatch(actions, /status:\s*["']authorized["']/);
});

test("service worker não guarda APIs nem páginas com dados pessoais", () => {
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.match(sw, /url\.pathname\.startsWith\("\/api\/"\)\) return;/);
  assert.match(sw, /request\.method !== "GET"/);
  const pages = sw.match(/const OFFLINE_PAGES = \[([^\]]*)\]/)?.[1] || "";
  assert.deepEqual(
    pages.split(",").map((item) => item.trim().replace(/"/g, "")),
    ["/acls", "/calculadoras", "/ecg-guiado", "/fluxos"]
  );
  /* O pré-carregamento do Plantão de porta só aceita páginas de /fluxos. */
  assert.match(sw, /const PRECACHE_PATH = \/\^\\\/fluxos\\\//);
  assert.match(sw, /response\.redirected\) continue;/);
  const logout = readFileSync(new URL("../src/components/logout-button.tsx", import.meta.url), "utf8");
  assert.match(logout, /clearOfflinePages\(\)/);
});

test("migration de revisão espaçada isola cada usuário e não toca tabelas existentes", () => {
  const migration = readFileSync(
    new URL("../supabase/migrations/20261001150000_flashcard_spaced_repetition.sql", import.meta.url),
    "utf8"
  );
  assert.match(migration, /array\['flashcard_schedule', 'flashcard_study_days'\]/);
  assert.match(migration, /enable row level security/);
  assert.match(migration, /using \(user_id = \(select auth\.uid\(\)\)\) with check \(user_id = \(select auth\.uid\(\)\)\)/);
  assert.match(migration, /revoke all on table public\.%I from anon/);
  assert.match(migration, /on delete cascade/);
  assert.doesNotMatch(migration, /\b(drop table|alter table public\.flashcards|delete from|truncate)\b/i);
});

test("relatos de erro e analytics não carregam dados pessoais nem parâmetros de URL", async () => {
  const { redactErrorText, sanitizePath, sanitizeAnalyticsUrl } = await import("../src/lib/client-error-report.ts");
  const text = redactErrorText("Falha para joao@x.com cpf 123.456.789-00 id 3f2b8c1e-1a2b-4c3d-8e9f-0a1b2c3d4e5f", 300);
  assert.doesNotMatch(text, /joao@x\.com|123\.456|3f2b8c1e/);
  assert.equal(sanitizePath("/pacientes/3f2b8c1e-1a2b-4c3d-8e9f-0a1b2c3d4e5f?q=Maria#x"), "/pacientes/[id]");
  assert.equal(sanitizePath("/prescricao/42/editar"), "/prescricao/[id]/editar");
  assert.equal(sanitizeAnalyticsUrl("https://www.resibook.com.br/pacientes?q=Maria%20Silva"), "https://www.resibook.com.br/pacientes");
});

test("redirecionamento pós-login só aceita caminhos internos", async () => {
  const { safeInternalPath } = await import("../src/lib/safe-redirect.ts");
  const fora = ["//evil.com", "/\\evil.com", "/\\/evil.com", "https://evil.com", "evil.com", "/\tevil.com", "javascript:alert(1)", "", null, undefined];
  for (const valor of fora) assert.equal(safeInternalPath(valor, "/dashboard"), "/dashboard", JSON.stringify(valor));
  assert.equal(safeInternalPath("/fluxos/enamed?x=1#topo", "/dashboard"), "/fluxos/enamed?x=1#topo");
  assert.equal(safeInternalPath("/caso-rapido", "/dashboard"), "/caso-rapido");
  assert.equal(safeInternalPath("/%5Cevil.com", "/dashboard"), "/%5Cevil.com", "barra codificada continua interna");
});

test("links dos e-mails de acesso validam no servidor e levam à tela certa", () => {
  const confirm = readFileSync(new URL("../src/app/auth/confirm/route.ts", import.meta.url), "utf8");
  const proxy = readFileSync(new URL("../src/proxy.ts", import.meta.url), "utf8");
  assert.match(confirm, /verifyOtp\(\{ type: rawType, token_hash: tokenHash \}\)/);
  assert.match(confirm, /type === "recovery" \|\| type === "invite" \? "\/redefinir-senha" : "\/aceite-legal"/);
  assert.match(confirm, /safeInternalPath\(next, fallback\)/);
  // /redefinir-senha exige sessão, mas não aceite legal nem assinatura.
  assert.doesNotMatch(proxy, /PUBLIC_ROUTES = \[[^\]]*"\/redefinir-senha"/);
  assert.match(proxy, /if \(!isGuest && isInside\(pathname, \[PASSWORD_RESET_PATH\]\)\)/);
  assert.ok(
    proxy.indexOf("PASSWORD_RESET_PATH])") < proxy.indexOf("user_legal_acceptances"),
    "a troca de senha precisa vir antes da checagem de aceite e assinatura"
  );
});
