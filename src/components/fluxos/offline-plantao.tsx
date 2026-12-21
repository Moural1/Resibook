"use client";

import { useEffect, useState } from "react";
import { CloudOff, LoaderCircle } from "lucide-react";
import { PAGINAS_OFFLINE_PLANTAO } from "@/lib/fluxos/plantao-indice";

/* Pede ao service worker (public/sw.js) para guardar todas as páginas do
   Plantão de porta neste aparelho, para abrir sem internet. Roda uma vez por
   sessão do navegador; as páginas visitadas também se atualizam sozinhas.
   O conteúdo é público (sem dados de paciente) e é apagado ao sair da conta. */

const SESSAO = "resibook:plantao-offline:sessao";
const RESULTADO = "resibook:plantao-offline:resultado";

type Estado = { fase: "oculto" } | { fase: "guardando" } | { fase: "pronto"; ok: number; total: number };

function lerResultado(): Estado {
  try {
    const salvo = JSON.parse(window.localStorage.getItem(RESULTADO) || "null");
    if (salvo && typeof salvo.ok === "number" && typeof salvo.total === "number") return { fase: "pronto", ok: salvo.ok, total: salvo.total };
  } catch {
    /* sem armazenamento */
  }
  return { fase: "oculto" };
}

export default function OfflinePlantao() {
  const [estado, setEstado] = useState<Estado>({ fase: "oculto" });

  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    const sw = navigator.serviceWorker;
    let ativo = true;

    function aoReceber(event: MessageEvent) {
      const dados = event.data;
      if (!dados || dados.type !== "resibook:precache-done") return;
      const resultado = { ok: Number(dados.ok) || 0, total: Number(dados.total) || 0 };
      try {
        window.localStorage.setItem(RESULTADO, JSON.stringify(resultado));
      } catch {
        /* sem armazenamento */
      }
      if (ativo) setEstado({ fase: "pronto", ...resultado });
    }

    sw.addEventListener("message", aoReceber);
    const anterior = lerResultado();
    if (anterior.fase === "pronto") setEstado(anterior);

    let jaGuardou = false;
    try {
      jaGuardou = window.sessionStorage.getItem(SESSAO) === "1";
    } catch {
      /* sem armazenamento: guarda de novo, é idempotente */
    }

    if (!jaGuardou) {
      sw.ready
        .then((registro) => {
          const destino = sw.controller ?? registro.active;
          if (!destino || !ativo) return;
          try {
            window.sessionStorage.setItem(SESSAO, "1");
          } catch {
            /* sem armazenamento */
          }
          if (anterior.fase !== "pronto") setEstado({ fase: "guardando" });
          destino.postMessage({ type: "resibook:precache", urls: PAGINAS_OFFLINE_PLANTAO });
        })
        .catch(() => undefined);
    }

    return () => {
      ativo = false;
      sw.removeEventListener("message", aoReceber);
    };
  }, []);

  if (estado.fase === "oculto") return null;
  if (estado.fase === "guardando") {
    return (
      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        Guardando o Plantão de porta para usar sem internet…
      </p>
    );
  }
  if (estado.ok === 0) return null;
  return (
    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
      <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />
      {estado.ok >= estado.total
        ? "Disponível sem internet neste aparelho"
        : `${estado.ok} de ${estado.total} páginas disponíveis sem internet neste aparelho`}
    </p>
  );
}
