import Link from "next/link";
import { BookMarked, ClipboardList, FileText, Library, Pill, Workflow } from "lucide-react";
import CopyButton from "@/components/copy-button";
import PrescriptionSheet from "@/components/prescription-sheet";
import { encontrarTema, type CasoExemplo, type EtapaAtendimento, type Tema } from "@/lib/fluxos";

/* Blocos do Plantão de porta: passo a passo do atendimento, caso resolvido
   (receita e registro copiáveis) e ligação com o resto do Resibook. */

export function PassoAPasso({ etapas }: { etapas: EtapaAtendimento[] }) {
  return (
    <ol className="grid gap-2 md:grid-cols-2">
      {etapas.map((etapa, index) => (
        <li key={etapa.etapa} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cyan-800 text-xs font-bold tabular-nums text-white">
            {index + 1}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-950">{etapa.etapa}</p>
            <p className="mt-0.5 text-sm leading-6 text-slate-600">{etapa.texto}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function CasoResolvido({ caso }: { caso: CasoExemplo }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 bg-slate-50/70 p-5 md:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-800">Caso de exemplo</p>
        <h3 className="mt-1 text-lg font-semibold text-slate-950">{caso.titulo}</h3>
        <p className="mt-2 text-[15px] leading-7 text-slate-700">{caso.historia}</p>
      </div>

      <div className="space-y-5 p-5 md:px-6">
        <section>
          <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-950">
            <ClipboardList className="h-4 w-4 text-cyan-800" aria-hidden="true" />
            Raciocínio
          </h4>
          <ul className="mt-2 space-y-1.5">
            {caso.raciocinio.map((item) => (
              <li key={item} className="flex gap-2 text-sm leading-6 text-slate-700">
                <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-700" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {caso.prescricao ? (
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-950">
                <Pill className="h-4 w-4 text-cyan-800" aria-hidden="true" />
                Prescrição do caso
              </h4>
              <CopyButton text={caso.prescricao} label="Copiar prescrição" />
            </div>
            <div className="mt-3">
              <PrescriptionSheet value={caso.prescricao} paper label={caso.titulo} />
            </div>
          </section>
        ) : null}

        {caso.registro ? (
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-950">
                <FileText className="h-4 w-4 text-cyan-800" aria-hidden="true" />
                {caso.rotuloRegistro ?? "Como registrar no prontuário"}
              </h4>
              <CopyButton text={caso.registro} label="Copiar texto" />
            </div>
            <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-sans text-sm leading-6 text-slate-700">
              {caso.registro}
            </pre>
          </section>
        ) : null}

        <p className="text-xs leading-5 text-slate-500">
          Caso fictício para estudo. Confira peso, alergias, função renal e o protocolo do seu serviço antes de prescrever.
        </p>
      </div>
    </article>
  );
}

export function ContinueNoResibook({ relacionados }: { relacionados: NonNullable<Tema["relacionados"]> }) {
  const fluxos = (relacionados.fluxos ?? []).map((ref) => ({ ref, achado: encontrarTema(ref.area, ref.tema) })).filter((item) => item.achado);

  return (
    <div className="grid gap-3 md:grid-cols-3">
      {fluxos.length ? (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-950">
            <Workflow className="h-4 w-4 text-cyan-800" aria-hidden="true" />
            Fluxogramas completos
          </p>
          <div className="mt-2 flex flex-col gap-1.5">
            {fluxos.map(({ ref, achado }) => (
              <Link key={`${ref.area}/${ref.tema}`} href={`/fluxos/${ref.area}/${ref.tema}`} className="text-sm font-medium text-cyan-800 hover:text-cyan-950">
                {achado!.tema.titulo}
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {relacionados.prescricoes?.length ? (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-950">
            <BookMarked className="h-4 w-4 text-cyan-800" aria-hidden="true" />
            Banco de prescrições
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {relacionados.prescricoes.map((termo) => (
              <Link
                key={termo}
                href={`/prescricao?q=${encodeURIComponent(termo)}`}
                className="rounded-full border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-cyan-700/40 hover:bg-cyan-50 hover:text-cyan-900"
              >
                {termo.charAt(0) + termo.slice(1).toLocaleLowerCase("pt-BR")}
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {relacionados.acervo?.length ? (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-950">
            <Library className="h-4 w-4 text-cyan-800" aria-hidden="true" />
            No seu Meu Resibook
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-500">Busca nos seus modelos e anotações pessoais.</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {relacionados.acervo.map((termo) => (
              <Link
                key={termo}
                href={`/meu-resibook?q=${encodeURIComponent(termo)}`}
                className="rounded-full border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-cyan-700/40 hover:bg-cyan-50 hover:text-cyan-900"
              >
                {termo}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
