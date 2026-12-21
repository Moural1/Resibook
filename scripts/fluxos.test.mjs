import assert from "node:assert/strict";
import test from "node:test";

const { AREAS_FLUXOS, totaisFluxos, encontrarTema, vizinhos, textoDoTema } = await import("../src/lib/fluxos/index.ts");

test("fluxogramas: 6 áreas, 93 temas e 170 regras (relâmpago + raio-X)", () => {
  const totais = totaisFluxos();
  assert.equal(totais.areas, 6);
  assert.equal(totais.temas, 93);
  assert.equal(totais.regras, 170);
  assert.equal(totais.algoritmos, 75);
});

test("fluxogramas: ids únicos e todo tema tem conteúdo", () => {
  for (const area of AREAS_FLUXOS) {
    const ids = area.temas.map((tema) => tema.id);
    assert.equal(new Set(ids).size, ids.length, `ids repetidos em ${area.id}`);
    for (const tema of area.temas) {
      const partes = (tema.algoritmos?.length ?? 0) + (tema.quadros?.length ?? 0) + (tema.linhasDoTempo?.length ?? 0) + (tema.graficos?.length ?? 0);
      assert.ok(partes > 0, `${tema.id} sem algoritmo, quadro ou linha do tempo`);
      assert.ok((tema.oQueCai?.length ?? 0) > 0, `${tema.id} sem 'o que cai'`);
    }
  }
});

test("fluxogramas: decisões sempre têm ao menos dois ramos e quadros são retangulares", () => {
  function conferir(nos, contexto) {
    for (const no of nos) {
      if (no.tipo === "decisao") {
        assert.ok(no.ramos.length >= 2, `decisão com 1 ramo em ${contexto}`);
        for (const ramo of no.ramos) {
          assert.ok(ramo.passos.length > 0, `ramo vazio em ${contexto}`);
          conferir(ramo.passos, contexto);
        }
      } else {
        assert.ok(no.texto.trim().length > 2, `nó vazio em ${contexto}`);
      }
    }
  }
  for (const area of AREAS_FLUXOS) {
    for (const tema of area.temas) {
      for (const algoritmo of tema.algoritmos ?? []) conferir(algoritmo.passos, `${tema.id}: ${algoritmo.titulo}`);
      for (const quadro of tema.quadros ?? []) {
        for (const linha of quadro.linhas) assert.equal(linha.length, quadro.colunas.length, `${tema.id}: ${quadro.titulo}`);
      }
    }
  }
});

test("fluxogramas: navegação e busca por tema", () => {
  const achado = encontrarTema("cirurgia", "trauma");
  assert.equal(achado.tema.titulo, "Trauma");
  const { anterior, proximo } = vizinhos(achado.area, "trauma");
  assert.equal(anterior, null);
  assert.equal(proximo.id, "perioperatorio");
  assert.match(textoDoTema(achado.tema), /Zona de Ziedler/);
  assert.equal(encontrarTema("cirurgia", "nao-existe"), null);
});

test("fluxogramas: regras relâmpago têm chave única por área", () => {
  for (const area of AREAS_FLUXOS) {
    for (const lista of [area.raioX?.regras ?? [], area.regrasRelampago ?? []]) {
      const chaves = lista.map((regra) => `${regra.tema}-${regra.titulo ?? ""}`);
      assert.equal(new Set(chaves).size, chaves.length, `regra repetida em ${area.id}`);
    }
  }
});

test("fluxogramas: resumo da sidebar bate com os dados", async () => {
  const { RESUMO_FLUXOS } = await import("../src/lib/fluxos/resumo.ts");
  const totais = totaisFluxos();
  assert.equal(RESUMO_FLUXOS.temas, totais.temas);
  assert.equal(RESUMO_FLUXOS.regras, totais.regras);
});

test("fluxogramas: dengue segue o manual do Ministério da Saúde (6ª ed., 2024)", () => {
  const achado = encontrarTema("clinica", "dengue");
  assert.ok(achado, "tema dengue ausente");
  const { tema } = achado;
  assert.match(tema.fonte.url, /saude\.gov\.br/);
  assert.match(tema.fonte.titulo, /6ª edição/);
  const texto = textoDoTema(tema);
  for (const trecho of [
    "Notificar todo caso suspeito de dengue",
    "10 mL/kg de soro fisiológico 0,9% na 1ª hora",
    "20 mL/kg em até 20 minutos",
    "1ª fase 25 mL/kg em 6 horas",
    "2ª fase 25 mL/kg em 8 horas",
    "60 mL/kg/dia",
    "130 mL/kg/dia",
    "retornar no 5º dia da doença",
    "até 48 h após a queda da febre",
    "Não utilizar salicilatos",
    "albumina 0,5 a 1 g/kg",
  ]) {
    assert.ok(texto.includes(trecho), `dengue sem "${trecho}"`);
  }
  // Quadro 1 do MS: oito sinais de alarme.
  const fluxoC = tema.algoritmos.find((algoritmo) => algoritmo.titulo.startsWith("Grupo C"));
  assert.equal(fluxoC.passos[0].texto.split(";").length, 8);
  // Os quatro grupos da classificação de risco com as cores oficiais.
  const risco = tema.quadros.find((quadro) => quadro.titulo.startsWith("Classificação de risco"));
  assert.deepEqual(risco.linhas.map((linha) => linha[1].split(":")[0]), ["Azul", "Verde", "Amarelo", "Vermelho"]);
});

test("fluxogramas: protocolos citam a fonte e mantêm as doses-chave", () => {
  const esperado = {
    "clinica/sifilis": ["2,4 milhões UI IM dose única", "7,2 milhões UI", "18 a 24 milhões UI/dia", "intervalo entre doses > 7 dias"],
    "clinica/corrimento-uretral": ["Ceftriaxona 500 mg IM dose única + azitromicina 500 mg, 2 comprimidos VO dose única"],
    "clinica/ulceras-genitais-dip": ["doxiciclina 100 mg 12/12 h por 14 dias", "Aciclovir 200 mg, 2 comprimidos 3x/dia por 7 a 10 dias"],
    "clinica/hiv": ["dolutegravir 50 mg 12/12 h", "28 dias", "72 horas"],
    "clinica/tuberculose": ["2RHZE", "270 doses", "120 doses"],
    "clinica/sepse": ["30 mL/kg", "PAM ≥ 65 mmHg"],
    "clinica/avc": ["0,9 mg/kg", "185/110"],
    "clinica/iam": ["≤ 90 min", "≤ 30 min"],
    "clinica/diarreia": ["50 a 100 mL/kg em 4 a 6 horas", "Ringer lactato 70 mL/kg"],
    "go/pre-natal": ["dTpa", "TOTG 75 g"],
    "clinica/insonia": ["TCC-I", "mínimo de 5 h", "até 4 semanas", "25% da dose a cada 2 semanas"],
    "clinica/dor-cronica-articular": ["Artrocentese", "≥ 6 de 10 pontos", "urato < 6 mg/dL", "Glucosamina"],
  };
  for (const [chave, trechos] of Object.entries(esperado)) {
    const [area, id] = chave.split("/");
    const achado = encontrarTema(area, id);
    assert.ok(achado, `tema ${chave} ausente`);
    assert.ok(achado.tema.fonte?.url?.startsWith("https://"), `${chave} sem fonte`);
    const texto = textoDoTema(achado.tema);
    for (const trecho of trechos) assert.ok(texto.includes(trecho), `${chave} sem "${trecho}"`);
  }
});

test("plantão de porta: passo a passo, caso resolvido e ligações válidas", async () => {
  const { clinicalCalculators } = await import("../src/lib/clinical-calculators.ts");
  const calculadoras = new Set(clinicalCalculators.map((calculadora) => calculadora.id));
  const plantao = AREAS_FLUXOS.find((area) => area.id === "plantao");
  assert.ok(plantao, "área plantao ausente");
  assert.equal(plantao.temas.length, 26);
  for (const tema of plantao.temas) {
    assert.ok((tema.passoAPasso?.length ?? 0) >= 5, `${tema.id}: passo a passo curto`);
    assert.ok(tema.caso?.historia && tema.caso.raciocinio.length >= 2, `${tema.id}: caso incompleto`);
    assert.ok(tema.caso.prescricao || tema.caso.registro, `${tema.id}: caso sem prescrição nem registro`);
    for (const ref of tema.relacionados?.fluxos ?? []) assert.ok(encontrarTema(ref.area, ref.tema), `${tema.id}: fluxo ${ref.area}/${ref.tema} não existe`);
    for (const calc of tema.calculadoras ?? []) assert.ok(calculadoras.has(calc.id), `${tema.id}: calculadora ${calc.id} não existe`);
  }
  const doses = {
    "hipotensao-choque": ["64 mcg/mL", "30 mL/kg"],
    "convulsao-estado-de-mal": ["1.400 mg", "até 50 mg/min"],
    "gestante-critica": ["1 g/h", "gluconato de cálcio"],
    "deficit-focal": ["0,9 mg/kg", "4,5 h"],
    "receita-e-atestado": ["autorização expressa"],
    "comunicar-obito": ["IML", "SVO"],
    "dor-de-garganta": ["1.200.000 UI", "10 dias"],
    "disuria-itu": ["fosfomicina 3 g", "Nitrofurantoína e fosfomicina não servem para pielonefrite"],
    "ferimento-e-tetano": ["SAT 5.000 UI", "IGHAT 250 UI", "≥ 3 doses, última há < 5 anos", "soro não indicado"],
    "mordedura-e-raiva": ["dias 0, 3, 7 e 14", "SAR 40 UI/kg", "IGHAR 20 UI/kg", "7º dia", "observar 10 dias"],
  };
  for (const [id, trechos] of Object.entries(doses)) {
    const { tema } = encontrarTema("plantao", id);
    const texto = textoDoTema(tema) + " " + (tema.caso.prescricao ?? "") + " " + (tema.caso.registro ?? "");
    for (const trecho of trechos) assert.ok(texto.includes(trecho), `${id} sem "${trecho}"`);
  }
});

test("plantão de porta: prescrições revisadas não regridem", async () => {
  const { PLANTAO_CASOS } = await import("../src/lib/fluxos/plantao-casos.ts");
  const rx = (id) => PLANTAO_CASOS[id].caso.prescricao;
  // Neutropenia febril: sem dipirona (agranulocitose).
  assert.ok(!/1\) Dipirona|2\) Dipirona/.test(rx("febre-adulto")), "neutropenia febril não pode prescrever dipirona");
  assert.match(rx("febre-adulto"), /Paracetamol/);
  // Choque: sem dipirona EV na hipotensão.
  assert.ok(!/Dipirona 1 g\/2 mL/.test(rx("hipotensao-choque")), "choque séptico não deve usar dipirona EV");
  // Dengue grupo A: dose do manual do MS (1 comprimido de 500 mg até de 6/6 h).
  assert.match(rx("dor-no-corpo-febre-aguda"), /Tomar 1 comprimido até de 6\/6 horas/);
  // Plano B do MS: ondansetrona 8 mg no adulto.
  assert.match(rx("intoxicacao-alimentar"), /Ondansetrona 8 mg/);
  // Tricíclico: alvo de pH e carvão só com via aérea protegida.
  assert.match(rx("intoxicacao-exogena-porta"), /pH 7,45 a 7,55/);
  assert.match(rx("intoxicacao-exogena-porta"), /via aérea protegida/);
  // Sulfonilureia: octreotida para hipoglicemia recorrente.
  assert.match(rx("rebaixamento-consciencia"), /Octreotida/);
});

test("plantão de porta: índice leve, busca por queixa e páginas offline", async () => {
  const { GRUPOS_PLANTAO, TEMAS_PLANTAO, PAGINAS_OFFLINE_PLANTAO, temaPlantaoPorTexto } = await import("../src/lib/fluxos/plantao-indice.ts");
  const area = AREAS_FLUXOS.find((item) => item.id === "plantao");
  assert.deepEqual(
    TEMAS_PLANTAO.map((tema) => [tema.id, tema.titulo]),
    area.temas.map((tema) => [tema.id, tema.titulo]),
    "o índice precisa ter os mesmos temas, na mesma ordem, de PLANTAO"
  );
  assert.deepEqual(GRUPOS_PLANTAO.map((grupo) => grupo.temas.length), [9, 12, 5]);
  for (const tema of TEMAS_PLANTAO) {
    for (const termo of tema.termos) assert.match(termo, /^[a-z0-9 ]+$/, `${tema.id}: termo sem acento e minúsculo (${termo})`);
  }

  const casos = [
    ["Dor no peito há 2 horas", "dor-toracica"],
    ["febre alta há 3 dias", "febre-adulto"],
    ["Pressão alta e cefaleia", "crise-hipertensiva"],
    ["Hipertensão no PA", "crise-hipertensiva"],
    ["Vômitos / diarreia", "intoxicacao-alimentar"],
    ["preciso de um atestado", "receita-e-atestado"],
    ["suspeita de dengue", "dor-no-corpo-febre-aguda"],
    ["Crise convulsiva", "convulsao-estado-de-mal"],
    ["olho vermelho", "conjuntivite-porta"],
    ["Dor de garganta e febre", "dor-de-garganta"],
    ["ardência ao urinar", "disuria-itu"],
    ["corte na perna com prego", "ferimento-e-tetano"],
    ["mordida de cachorro na mão", "mordedura-e-raiva"],
  ];
  for (const [texto, id] of casos) assert.equal(temaPlantaoPorTexto(texto)?.id, id, texto);
  assert.equal(temaPlantaoPorTexto("vertigem"), null);
  assert.equal(temaPlantaoPorTexto("", "Tosse")?.id, "tosse-porta", "usa o segundo texto quando o primeiro não casa");

  const { readFile } = await import("node:fs/promises");
  const sw = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
  const padrao = new RegExp(sw.match(/const PRECACHE_PATH = \/(.+)\/;/)[1]);
  const limite = Number(sw.match(/const PRECACHE_LIMIT = (\d+);/)[1]);
  assert.ok(PAGINAS_OFFLINE_PLANTAO.length <= limite);
  for (const pagina of PAGINAS_OFFLINE_PLANTAO) assert.match(pagina, padrao, `${pagina} não passa no filtro do service worker`);
  for (const proibida of ["/pacientes", "/meu-resibook", "/api/x", "/fluxos/../pacientes"]) assert.doesNotMatch(proibida, padrao);
});
