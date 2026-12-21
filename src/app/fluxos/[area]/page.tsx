import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, ClipboardList, Zap } from "lucide-react";
import ModulePageHeader from "@/components/module-page-header";
import { FavoritosFluxos } from "@/components/fluxos/favoritos";
import OfflinePlantao from "@/components/fluxos/offline-plantao";
import { AREAS_FLUXOS, encontrarArea } from "@/lib/fluxos";
import { AREA_PLANTAO, GRUPOS_PLANTAO } from "@/lib/fluxos/plantao-indice";
import type { Tema } from "@/lib/fluxos/tipos";

type Props = { params: Promise<{ area: string }> };

export function generateStaticParams() {
  return AREAS_FLUXOS.map((area) => ({ area: area.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const area = encontrarArea((await params).area);
  return { title: area ? `${area.nome} · Fluxogramas` : "Fluxogramas" };
}

function CartaoTema({ areaId, tema }: { areaId: string; tema: Tema }) {
  return (
    <Link
      href={`/fluxos/${areaId}/${tema.id}`}
      className="group flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-4 transition hover:border-cyan-700/40"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[15px] font-semibold text-slate-900">{tema.titulo}</h3>
        <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-cyan-800" />
      </div>
      {tema.revisar?.[0] ? <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-500">{tema.revisar[0]}</p> : null}
      <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-slate-600">
        {tema.passoAPasso?.length ? <span className="rounded-full border border-slate-200 px-2 py-0.5">Passo a passo</span> : null}
        {tema.caso ? <span className="rounded-full border border-slate-200 px-2 py-0.5">Caso resolvido</span> : null}
        {tema.algoritmos?.length ? (
          <span className="rounded-full border border-slate-200 px-2 py-0.5">
            {tema.algoritmos.length === 1 ? "Algoritmo" : `${tema.algoritmos.length} algoritmos`}
          </span>
        ) : null}
      </div>
    </Link>
  );
}

export default async function AreaFluxosPage({ params }: Props) {
  const area = encontrarArea((await params).area);
  if (!area) notFound();
  const plantao = area.id === AREA_PLANTAO;
  const porId = new Map(area.temas.map((tema) => [tema.id, tema]));
  const grupos = plantao
    ? GRUPOS_PLANTAO.map((grupo) => ({
        ...grupo,
        temas: grupo.temas.map((item) => porId.get(item.id)).filter((tema): tema is Tema => Boolean(tema)),
      }))
    : [{ id: area.id, nome: "Temas", descricao: "", temas: area.temas }];

  return (
    <div className="space-y-6">
      <ModulePageHeader
        eyebrow="Fluxogramas"
        title={area.nome}
        description={
          plantao
            ? "O que chega ao pronto atendimento, pela queixa: passo a passo do atendimento, fluxograma de decisão e caso resolvido com prescrição e registro."
            : "Algoritmos de decisão, quadros comparativos, o que mais cai e as pegadinhas de cada tema."
        }
        metrics={[{ label: "Temas", value: area.temas.length }]}
        actions={
          <>
            <Link href="/fluxos" className="inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium">
              <ArrowLeft className="h-4 w-4" />
              Todos os temas
            </Link>
            {plantao ? (
              <Link href="/plantao" className="inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium">
                <ClipboardList className="h-4 w-4" />
                Central de plantão
              </Link>
            ) : null}
            <Link href={`/fluxos/${area.id}/relampago`} className="inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium">
              <Zap className="h-4 w-4" />
              Revisão relâmpago
            </Link>
          </>
        }
      />

      {plantao ? <OfflinePlantao /> : null}

      <FavoritosFluxos area={area.id} titulo={plantao ? "Favoritos do plantão" : "Favoritos"} />

      {grupos.map((grupo) => (
        <section key={grupo.id} aria-labelledby={`grupo-${grupo.id}`} className="space-y-3">
          <div>
            <h2 id={`grupo-${grupo.id}`} className="text-lg font-semibold text-slate-950">
              {grupo.nome}
            </h2>
            {grupo.descricao ? <p className="text-sm text-slate-500">{grupo.descricao}</p> : null}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {grupo.temas.map((tema) => (
              <CartaoTema key={tema.id} areaId={area.id} tema={tema} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
