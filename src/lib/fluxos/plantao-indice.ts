/* Índice leve do Plantão de porta: só id, título, grupo e termos de busca.
   Usado pela Central de plantão, pelo Roteiro de caso e pelo modo offline sem
   carregar o conteúdo dos temas (plantao.ts). Os ids e títulos precisam
   bater com PLANTAO — o teste em scripts/fluxos.test.mjs garante isso. */

export type TemaPlantaoIndice = { id: string; titulo: string; termos: string[] };
export type GrupoPlantao = { id: string; nome: string; descricao: string; temas: TemaPlantaoIndice[] };

export const AREA_PLANTAO = "plantao";

export const GRUPOS_PLANTAO: GrupoPlantao[] = [
  {
    id: "graves",
    nome: "Casos graves",
    descricao: "Estabilizar primeiro, sem deixar passar o que mata.",
    temas: [
      { id: "dor-toracica", titulo: "Dor torácica", termos: ["dor toracica", "dor no peito", "precordialgia", "infarto", "iam", "sca", "angina"] },
      { id: "rebaixamento-consciencia", titulo: "Rebaixamento do nível de consciência", termos: ["rebaixamento", "sonolencia", "confusao mental", "coma", "glasgow", "hipoglicemia", "nivel de consciencia"] },
      { id: "abdome-agudo-porta", titulo: "Abdome agudo na porta", termos: ["dor abdominal", "abdome agudo", "dor na barriga", "apendicite"] },
      { id: "hipotensao-choque", titulo: "Hipotensão e choque", termos: ["hipotensao", "choque", "sepse", "anafilaxia", "pressao baixa"] },
      { id: "convulsao-estado-de-mal", titulo: "Crise convulsiva e estado de mal", termos: ["convulsao", "crise convulsiva", "estado de mal", "epilepsia"] },
      { id: "intoxicacao-exogena-porta", titulo: "Intoxicação exógena", termos: ["intoxicacao exogena", "overdose", "envenenamento", "tentativa de suicidio", "chumbinho"] },
      { id: "gestante-critica", titulo: "Gestante crítica", termos: ["gestante", "gravida", "eclampsia", "pre eclampsia", "puerpera", "hemorragia pos parto"] },
      { id: "deficit-focal", titulo: "Déficit neurológico focal", termos: ["deficit focal", "avc", "derrame", "hemiparesia", "afasia", "boca torta"] },
      { id: "crise-hipertensiva", titulo: "Crise hipertensiva", termos: ["crise hipertensiva", "pressao alta", "hipertensao", "urgencia hipertensiva", "emergencia hipertensiva"] },
    ],
  },
  {
    id: "comuns",
    nome: "Casos comuns",
    descricao: "O volume do plantão: tratar bem, orientar e liberar com segurança.",
    temas: [
      { id: "rinossinusite-porta", titulo: "Sinusite (rinossinusite aguda)", termos: ["sinusite", "rinossinusite", "coriza", "congestao nasal", "resfriado"] },
      { id: "tosse-porta", titulo: "Tosse", termos: ["tosse", "coqueluche"] },
      { id: "lombalgia-porta", titulo: "Lombalgia", termos: ["lombalgia", "dor lombar", "dor nas costas", "ciatica"] },
      { id: "dor-no-corpo-febre-aguda", titulo: "Dor no corpo e febre aguda", termos: ["dor no corpo", "mialgia", "dengue", "chikungunya", "virose", "gripe", "covid"] },
      { id: "intoxicacao-alimentar", titulo: "Intoxicação alimentar e gastroenterite", termos: ["intoxicacao alimentar", "gastroenterite", "diarreia", "vomitos", "vomito"] },
      { id: "conjuntivite-porta", titulo: "Conjuntivite e olho vermelho", termos: ["conjuntivite", "olho vermelho"] },
      { id: "febre-adulto", titulo: "Febre no adulto", termos: ["febre"] },
      { id: "lesao-de-pele", titulo: "Lesão de pele", termos: ["lesao de pele", "celulite", "erisipela", "urticaria", "coceira", "abscesso", "herpes zoster", "escabiose", "sarna"] },
      { id: "dor-de-garganta", titulo: "Dor de garganta (faringoamigdalite)", termos: ["dor de garganta", "garganta", "odinofagia", "amigdalite", "faringite", "faringoamigdalite"] },
      { id: "disuria-itu", titulo: "Disúria e infecção urinária", termos: ["disuria", "infeccao urinaria", "itu", "cistite", "pielonefrite", "ardencia ao urinar", "dor ao urinar"] },
      { id: "ferimento-e-tetano", titulo: "Ferimento, sutura e tétano", termos: ["ferimento", "corte", "laceracao", "sutura", "tetano", "antitetanica", "prego"] },
      { id: "mordedura-e-raiva", titulo: "Mordedura e profilaxia da raiva", termos: ["mordedura", "mordida", "raiva", "antirrabica", "morcego", "arranhadura", "mordida de cachorro"] },
    ],
  },
  {
    id: "legal",
    nome: "Segurança legal",
    descricao: "Documentos e condutas que protegem o paciente e você.",
    temas: [
      { id: "receita-e-atestado", titulo: "Receita e atestado", termos: ["atestado", "receita", "receituario", "declaracao de comparecimento"] },
      { id: "retorno-e-alta-segura", titulo: "Alta segura e orientação de retorno", termos: ["alta segura", "orientacao de alta", "sinais de retorno"] },
      { id: "referenciar-e-transferir", titulo: "Referenciar e transferir", termos: ["transferencia", "transferir", "referenciar", "regulacao", "vaga zero"] },
      { id: "documentar-prontuario", titulo: "Documentar para se proteger", termos: ["prontuario", "documentar", "recusa terapeutica", "evasao"] },
      { id: "comunicar-obito", titulo: "Comunicar óbito e declaração de óbito", termos: ["obito", "declaracao de obito", "ma noticia", "morte"] },
    ],
  },
];

export const TEMAS_PLANTAO: TemaPlantaoIndice[] = GRUPOS_PLANTAO.flatMap((grupo) => grupo.temas);

export function hrefTemaPlantao(id: string) {
  return `/fluxos/${AREA_PLANTAO}/${id}`;
}

/* Páginas do Plantão de porta guardadas para abrir sem internet. */
export const PAGINAS_OFFLINE_PLANTAO = [`/fluxos/${AREA_PLANTAO}`, ...TEMAS_PLANTAO.map((tema) => hrefTemaPlantao(tema.id))];

function normalizar(texto: string) {
  return ` ${texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()} `;
}

/* Tema do plantão que melhor corresponde a uma queixa livre ("febre alta há
   2 dias", "dor no peito"). Casa termos inteiros; o termo mais longo vence. */
export function temaPlantaoPorTexto(...textos: (string | null | undefined)[]): TemaPlantaoIndice | null {
  for (const texto of textos) {
    if (!texto?.trim()) continue;
    const alvo = normalizar(texto);
    let melhor: { tema: TemaPlantaoIndice; peso: number } | null = null;
    for (const tema of TEMAS_PLANTAO) {
      for (const termo of tema.termos) {
        if (alvo.includes(` ${termo} `) && (!melhor || termo.length > melhor.peso)) melhor = { tema, peso: termo.length };
      }
    }
    if (melhor) return melhor.tema;
  }
  return null;
}
