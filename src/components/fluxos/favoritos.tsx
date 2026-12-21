"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArrowRight, Star } from "lucide-react";

/* Temas favoritos dos fluxogramas, guardados neste aparelho (localStorage).
   Só ids e títulos de conteúdo público: nenhum dado de paciente ou de conta. */

export type FavoritoFluxo = { area: string; tema: string; titulo: string };

const CHAVE = "resibook:fluxos-favoritos:v1";
const EVENTO = "resibook:fluxos-favoritos";
const LIMITE = 12;
const VAZIO: FavoritoFluxo[] = [];

let cacheBruto: string | null = null;
let cacheLista: FavoritoFluxo[] = VAZIO;

function ler(): FavoritoFluxo[] {
  let bruto: string | null = null;
  try {
    bruto = window.localStorage.getItem(CHAVE);
  } catch {
    return VAZIO;
  }
  if (bruto === cacheBruto) return cacheLista;
  cacheBruto = bruto;
  try {
    const lista = bruto ? JSON.parse(bruto) : [];
    cacheLista = Array.isArray(lista)
      ? lista.filter(
          (item): item is FavoritoFluxo =>
            item && typeof item.area === "string" && typeof item.tema === "string" && typeof item.titulo === "string"
        )
      : VAZIO;
  } catch {
    cacheLista = VAZIO;
  }
  return cacheLista;
}

function gravar(lista: FavoritoFluxo[]) {
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(lista.slice(0, LIMITE)));
  } catch {
    /* Armazenamento bloqueado (aba anônima): o favorito vale só até recarregar. */
    cacheBruto = null;
    cacheLista = lista.slice(0, LIMITE);
  }
  window.dispatchEvent(new Event(EVENTO));
}

function assinar(aoMudar: () => void) {
  window.addEventListener(EVENTO, aoMudar);
  window.addEventListener("storage", aoMudar);
  return () => {
    window.removeEventListener(EVENTO, aoMudar);
    window.removeEventListener("storage", aoMudar);
  };
}

export function useFavoritosFluxos() {
  return useSyncExternalStore(assinar, ler, () => VAZIO);
}

export function BotaoFavorito({ area, tema, titulo }: FavoritoFluxo) {
  const favoritos = useFavoritosFluxos();
  const ativo = favoritos.some((item) => item.area === area && item.tema === tema);

  function alternar() {
    const atuais = ler();
    gravar(
      ativo
        ? atuais.filter((item) => !(item.area === area && item.tema === tema))
        : [{ area, tema, titulo }, ...atuais.filter((item) => !(item.area === area && item.tema === tema))]
    );
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-pressed={ativo}
      className="inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium"
    >
      <Star className={`h-4 w-4 ${ativo ? "fill-amber-400 text-amber-500" : ""}`} aria-hidden="true" />
      {ativo ? "Favorito" : "Favoritar"}
    </button>
  );
}

/* Lista de favoritos. `area` filtra por área; sem favoritos, mostra a dica. */
export function FavoritosFluxos({ area, titulo = "Seus favoritos" }: { area?: string; titulo?: string }) {
  const todos = useFavoritosFluxos();
  const favoritos = area ? todos.filter((item) => item.area === area) : todos;

  return (
    <section aria-label={titulo} className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
      <div className="flex items-center gap-2">
        <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-slate-900">{titulo}</h2>
      </div>
      {favoritos.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {favoritos.map((item) => (
            <Link
              key={`${item.area}/${item.tema}`}
              href={`/fluxos/${item.area}/${item.tema}`}
              className="group inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 transition hover:border-amber-400"
            >
              {item.titulo}
              <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition group-hover:text-amber-600" aria-hidden="true" />
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-1.5 text-sm leading-6 text-slate-600">
          Toque em <span className="font-semibold">Favoritar</span> no topo de um tema para ele aparecer aqui. Os favoritos ficam salvos neste aparelho.
        </p>
      )}
    </section>
  );
}
