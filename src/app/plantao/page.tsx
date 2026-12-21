import Link from "next/link";
import ModulePageHeader from "@/components/module-page-header";
import ResibookGuard from "@/components/resibook-guard";
import ComplaintBoard from "@/components/complaint-board";
import CentralCaso from "@/components/shift/central-caso";
import { FavoritosFluxos } from "@/components/fluxos/favoritos";
import OfflinePlantao from "@/components/fluxos/offline-plantao";
import { AREA_PLANTAO, GRUPOS_PLANTAO, TEMAS_PLANTAO, hrefTemaPlantao } from "@/lib/fluxos/plantao-indice";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  ClipboardCheck,
  ClipboardList,
  FileText,
  Gauge,
  ListChecks,
  LogOut,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Tags,
  Workflow,
} from "lucide-react";

const SHIFT_ACTIONS = [
  {
    title: "Roteiro de caso",
    description: "Digite uma queixa e abra o fluxo completo já contextualizado.",
    href: "/plantao/roteiro-caso",
    icon: Workflow,
  },
  {
    title: "Começar caso",
    description: "Estruture queixa, sinais vitais, prioridade e passagem.",
    href: "/caso-rapido",
    icon: Gauge,
  },
  {
    title: "Passagem SBAR",
    description: "Monte uma passagem objetiva para troca de plantão.",
    href: "/plantao/sbar",
    icon: FileText,
  },
  {
    title: "Pendências",
    description: "Organize exames, reavaliações e decisões antes da troca.",
    href: "/plantao/pendencias",
    icon: ListChecks,
  },
  {
    title: "Encaminhamento assistido",
    description: "Transforme a anamnese em uma narrativa clara para a referência.",
    href: "/plantao/encaminhamento",
    icon: Send,
  },
  {
    title: "Checklist de risco",
    description: "Revise red flags, bloqueios de alta e documentação.",
    href: "/plantao/checklist-risco",
    icon: ShieldCheck,
  },
  {
    title: "Buscar conduta",
    description: "Abra protocolos e condutas por síndrome.",
    href: "/condutas",
    icon: ShieldAlert,
  },
  {
    title: "Prescrever",
    description: "Acesse modelos e copie prescrições com mais rapidez.",
    href: "/prescricao",
    icon: ClipboardList,
  },
  {
    title: "Prescrição guiada",
    description: "Organize sintomas, segurança e reavaliação por síndrome.",
    href: "/plantao/prescricao-guiada",
    icon: ClipboardList,
  },
  {
    title: "Orientações de alta",
    description: "Gere orientações e sinais de retorno para o paciente.",
    href: "/plantao/alta-segura",
    icon: LogOut,
  },
  {
    title: "Modelos",
    description: "Anamnese, exame físico e evolução prontos para copiar.",
    href: "/exames-evolucao",
    icon: FileText,
  },
  {
    title: "Consultar CID",
    description: "Pesquise código e descrição sem sair do fluxo.",
    href: "/cids",
    icon: Tags,
  },
  {
    title: "Revisar depois",
    description: "Volte para flashcards e tópicos ao fim do plantão.",
    href: "/flashcards",
    icon: Stethoscope,
  },
];

const SAFETY_CHECKS = [
  "Alergias, gestação, função renal/hepática e medicações em uso",
  "Sinais vitais repetidos quando houver dor, febre, dispneia ou instabilidade",
  "Red flags documentados antes de alta, observação ou transferência",
  "Hipótese principal, diferenciais perigosos e plano de reavaliação",
  "Orientações de retorno e pendências comunicadas com clareza",
];


export default function PlantaoPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <ModulePageHeader
        eyebrow="Resibook Shift"
        title="Central de plantão"
        description="O caso ativo no centro: alertas dos sinais vitais, prioridade definida por você, etapas do atendimento e o kit da queixa com conduta, calculadoras e fluxogramas."
        badges={[
          { label: "Alertas automáticos", tone: "cyan" },
          { label: "Etapas do atendimento", tone: "emerald" },
        ]}
        actions={
          <>
            <Link
              href="/caso-rapido"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition"
            >
              <Gauge className="h-4 w-4" />
              Caso rápido
            </Link>
            <Link
              href={`/fluxos/${AREA_PLANTAO}`}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition"
            >
              <BookOpenCheck className="h-4 w-4" />
              Plantão de porta
            </Link>
            <Link
              href="/plantao/roteiro-caso"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition"
            >
              <Workflow className="h-4 w-4" />
              Roteiro
            </Link>
          </>
        }
      >
        <CentralCaso />
      </ModulePageHeader>

      <ResibookGuard context="plantao" />

      <section aria-labelledby="plantao-de-porta" className="rounded-xl border border-slate-200 bg-white p-4 md:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Passo a passo · Caso resolvido</p>
            <h2 id="plantao-de-porta" className="mt-1 text-lg font-semibold tracking-tight text-slate-950">
              Plantão de porta
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">Os {TEMAS_PLANTAO.length} temas do pronto atendimento, com prescrição e registro prontos para copiar.</p>
            <div className="mt-1.5">
              <OfflinePlantao />
            </div>
          </div>
          <Link
            href={`/fluxos/${AREA_PLANTAO}`}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Ver todos os temas
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-4">
          <FavoritosFluxos area={AREA_PLANTAO} titulo="Favoritos do plantão" />
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {GRUPOS_PLANTAO.map((grupo) => (
            <div key={grupo.id}>
              <h3 className="text-sm font-semibold text-slate-900">{grupo.nome}</h3>
              <p className="text-xs text-slate-500">{grupo.descricao}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {grupo.temas.map((tema) => (
                  <Link
                    key={tema.id}
                    href={hrefTemaPlantao(tema.id)}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-cyan-700/40 hover:bg-cyan-50 hover:text-cyan-900"
                  >
                    {tema.titulo}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.5fr)]">
        <div className="rounded-xl border border-slate-200 bg-white p-4 md:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Mais ferramentas</p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-slate-950">Do plantão à passagem</h2>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {SHIFT_ACTIONS.map((item) => (
              <ActionCard key={item.title} {...item} />
            ))}
          </div>
        </div>

        <aside className="rounded-xl border border-slate-200 bg-white p-4 md:p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-600">
              <ClipboardCheck className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Checklist</p>
              <h2 className="text-lg font-semibold tracking-tight text-slate-950">Segurança antes de fechar</h2>
            </div>
          </div>
          <ul className="mt-4 space-y-3">
            {SAFETY_CHECKS.map((item) => (
              <li key={item} className="flex gap-2 text-sm leading-6 text-slate-700">
                <ClipboardCheck className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-[15px] font-semibold text-slate-900">Roteiros por síndrome</h2>
            <p className="mt-0.5 text-sm text-slate-500">Prioridades e riscos de cada queixa, para consultar sem abrir um caso.</p>
          </div>
          <Link
            href="/condutas"
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Search className="h-4 w-4" />
            Ver todas as condutas
          </Link>
        </div>
        <ComplaintBoard />
      </section>
    </div>
  );
}

function ActionCard({
  href,
  title,
  description,
  icon: Icon,
}: {
  href: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Link href={href} className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-slate-300 hover:shadow-sm">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2 text-sm font-semibold text-slate-950">
          {title}
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-300 transition group-hover:text-slate-500" />
        </span>
        <span className="mt-0.5 block text-xs leading-5 text-slate-500">{description}</span>
      </span>
    </Link>
  );
}
