import { atencao, avaliar, cenario, conduta, decisao, ramo, type AreaFluxos, type Tema } from "./tipos.ts";
import { PLANTAO_CASOS } from "./plantao-casos.ts";

/* Plantão de porta: o que chega ao pronto atendimento, organizado pela queixa
   (não pela doença). Conteúdo próprio do Resibook, a partir de diretrizes e
   normas citadas em `fonte`. Cada tema aponta, em `relacionados`, para o que
   já existe no app: fluxogramas completos, banco de prescrições e a busca no
   acervo pessoal (Meu Resibook) de cada usuário. */

const CFM = (ano: number, numero: number) => `https://sistemas.cfm.org.br/normas/visualizar/resolucoes/BR/${ano}/${numero}`;

/* ---------------------------------------------------------------- Graves */

const DOR_TORACICA: Tema = {
  id: "dor-toracica",
  titulo: "Dor torácica",
  fonte: {
    titulo: "Rao SV, et al. 2025 ACC/AHA Guideline for the Management of Patients With Acute Coronary Syndromes. Circulation. 2025.",
    url: "https://doi.org/10.1161/CIR.0000000000001309",
  },
  revisar: [
    "ECG em até 10 minutos da chegada, antes de qualquer outra coisa.",
    "Cinco causas que matam e precisam ser lembradas em toda dor torácica: síndrome coronariana aguda, dissecção de aorta, TEP, pneumotórax hipertensivo e tamponamento (mais ruptura de esôfago).",
    "Troponina normal na chegada não exclui infarto: repetir pelo algoritmo do laboratório (0/1 h ou 0/2 h com troponina de alta sensibilidade).",
  ],
  algoritmos: [
    {
      titulo: "Dor torácica na porta",
      passos: [
        cenario("Dor ou desconforto torácico, epigástrico, na mandíbula ou nos braços; dispneia ou síncope sem explicação"),
        conduta("Sala de emergência se instável; monitor, acesso venoso, SpO2; ECG em até 10 min; troponina; glicemia"),
        decisao(
          "ECG com supra de ST (ou equivalente)?",
          ramo("Sim", conduta("Protocolo de IAM com supra: AAS 162 a 325 mg mastigado e reperfusão (ver tema IAM)")),
          ramo(
            "Não",
            avaliar("Procurar as outras causas graves pela história e exame"),
            decisao(
              "Pistas",
              ramo("Dor súbita, rasgante, irradiada para o dorso; diferença de PA ou pulso entre os braços > 20 mmHg; mediastino alargado", conduta("Suspeita de dissecção de aorta: angio-TC; controlar FC e PA (betabloqueador EV antes do vasodilatador); NÃO anticoagular")),
              ramo("Dispneia, taquicardia, hipoxemia, perna edemaciada, pós-operatório ou imobilização", conduta("Suspeita de TEP: Wells; se baixa probabilidade, PERC ou dímero-D; se alta, angio-TC")),
              ramo("Dispneia súbita, MV abolido unilateral, hipotensão, desvio de traqueia", conduta("Pneumotórax hipertensivo: descompressão imediata, sem esperar imagem")),
              ramo("Hipotensão, turgência jugular, bulhas abafadas", conduta("Tamponamento: POCUS e pericardiocentese")),
              ramo("Sem pistas de outra causa grave", conduta("Estratificar SCA sem supra: troponina seriada e escore HEART"))
            )
          )
        ),
        atencao("Mulheres, idosos e diabéticos têm mais apresentação atípica (dispneia, náusea, fadiga). Não descartar SCA porque a dor “não é típica”"),
      ],
    },
  ],
  quadros: [
    {
      titulo: "Escore HEART (dor torácica com ECG sem supra)",
      colunas: ["Item", "0 ponto", "1 ponto", "2 pontos"],
      linhas: [
        ["História", "Pouco suspeita", "Moderadamente suspeita", "Altamente suspeita"],
        ["ECG", "Normal", "Alteração inespecífica de repolarização", "Infradesnível de ST significativo"],
        ["Idade", "< 45 anos", "45 a 64 anos", "≥ 65 anos"],
        ["Fatores de risco", "Nenhum", "1 ou 2", "≥ 3 ou doença aterosclerótica conhecida"],
        ["Troponina", "Normal", "1 a 3x o limite", "> 3x o limite"],
        ["Interpretação", "0 a 3: baixo risco (alta com seguimento)", "4 a 6: risco moderado (observar, investigar)", "7 a 10: alto risco (estratégia invasiva)"],
      ],
    },
  ],
  oQueCai: [
    "ECG em 10 minutos e troponina seriada.",
    "Dissecção de aorta: controlar FC antes de baixar a PA; anticoagular é erro grave.",
    "HEART 0 a 3 com troponinas negativas permite alta segura com seguimento.",
  ],
  pegadinhas: [
    "\"Dor que melhora com nitrato é coronariana\" (espasmo esofágico também melhora).",
    "\"Dor reproduzida à palpação exclui SCA\" (reduz a chance, não exclui).",
  ],
  relacionados: {
    fluxos: [{ area: "clinica", tema: "iam" }],
    acervo: ["coronariana", "Dissecção"],
  },
  calculadoras: [
    { id: "heart", nome: "Escore HEART", descricao: "Risco de evento cardíaco em dor torácica sem supra." },
    { id: "perc", nome: "Critérios PERC", descricao: "Afasta TEP sem dímero-D em baixa probabilidade." },
    { id: "wells-pe", nome: "Wells para TEP", descricao: "Probabilidade clínica de embolia pulmonar." },
  ],
};

const REBAIXAMENTO: Tema = {
  id: "rebaixamento-consciencia",
  titulo: "Rebaixamento do nível de consciência",
  revisar: [
    "Glicemia capilar no primeiro minuto: hipoglicemia é a causa mais rápida de corrigir.",
    "Glasgow ≤ 8 ou incapacidade de proteger a via aérea: via aérea definitiva.",
    "Em etilista ou desnutrido, tiamina antes (ou junto) da glicose.",
  ],
  algoritmos: [
    {
      titulo: "Paciente rebaixado na porta",
      passos: [
        cenario("Sonolência, confusão aguda, torpor ou coma"),
        conduta("ABCDE; O2 se SpO2 < 94%; monitor; acesso venoso; glicemia capilar; Glasgow e pupilas"),
        decisao(
          "Glicemia < 70 mg/dL?",
          ramo("Sim", conduta("Glicose 50% 40 a 50 mL EV (tiamina 100 mg EV antes se etilismo, desnutrição ou vômitos); sem acesso venoso, glucagon 1 mg IM; repetir glicemia em 15 min")),
          ramo("Não", avaliar("Seguir a investigação"))
        ),
        decisao(
          "Pistas clínicas",
          ramo("Miose puntiforme e bradipneia", conduta("Opioide: naloxona 0,4 mg EV (ou 0,04 mg em usuário crônico, titulando), repetir até respirar bem")),
          ramo("Febre, rigidez de nuca, petéquias", conduta("Meningite: colher hemocultura e iniciar ceftriaxona 2 g EV 12/12 h + dexametasona 10 mg EV 6/6 h sem esperar TC ou líquor; > 50 anos, gestante ou imunossuprimido: associar ampicilina 2 g EV 4/4 h (Listeria)")),
          ramo("Déficit focal, assimetria de pupilas, cefaleia súbita", conduta("TC de crânio sem contraste com urgência (AVC, hemorragia, lesão expansiva)")),
          ramo("Pós-crise convulsiva", conduta("Proteger via aérea, investigar causa; se não acordar em 20 a 30 min, pensar em estado de mal não convulsivo")),
          ramo("Sem pista clara", conduta("Gasometria, eletrólitos (Na, Ca), ureia, creatinina, função hepática, amônia, ECG, toxicológico, TC de crânio"))
        ),
        atencao("Glasgow ≤ 8, vômitos sem proteção de via aérea ou hipoventilação: intubação orotraqueal"),
      ],
    },
  ],
  quadros: [
    {
      titulo: "Causas: AEIOU TIPS",
      colunas: ["Letra", "Causas"],
      linhas: [
        ["A", "Álcool e outras drogas; acidose"],
        ["E", "Epilepsia (pós-ictal, estado de mal); eletrólitos (sódio, cálcio); encefalopatia (hepática, hipertensiva)"],
        ["I", "Insulina: hipo ou hiperglicemia"],
        ["O", "Opioides; oxigênio (hipóxia, CO2 alto)"],
        ["U", "Uremia"],
        ["T", "Trauma; temperatura (hipo ou hipertermia)"],
        ["I", "Infecção: meningite, encefalite, sepse"],
        ["P", "Psicogênico; porfiria"],
        ["S", "Choque (shock); AVC (stroke); lesão expansiva (space occupying)"],
      ],
    },
    {
      titulo: "Escala de coma de Glasgow",
      colunas: ["Resposta", "Pontuação"],
      linhas: [
        ["Abertura ocular", "4 espontânea; 3 ao som; 2 à pressão; 1 ausente"],
        ["Verbal", "5 orientado; 4 confuso; 3 palavras; 2 sons; 1 ausente"],
        ["Motora", "6 obedece; 5 localiza; 4 flexão normal; 3 flexão anormal; 2 extensão; 1 ausente"],
        ["Reatividade pupilar (Glasgow-P)", "Subtrair 1 ponto se uma pupila não reage e 2 se nenhuma reage"],
      ],
    },
  ],
  oQueCai: [
    "Glicemia capilar sempre primeiro.",
    "Tiamina antes da glicose no etilista (Wernicke).",
    "Suspeita de meningite: antibiótico antes da TC e do líquor.",
  ],
  pegadinhas: [
    "\"Cheiro de álcool explica o rebaixamento\" (etilista cai e bate a cabeça: hipoglicemia e hematoma subdural são comuns).",
    "\"Flumazenil de rotina no coma desconhecido\" (pode precipitar convulsão em usuário crônico ou com tricíclico).",
  ],
  relacionados: {
    fluxos: [{ area: "clinica", tema: "sepse" }],
    prescricoes: ["Convulsão"],
    acervo: ["Hipoglicemia", "Intoxicação"],
  },
  calculadoras: [
    { id: "glasgow", nome: "Escala de Glasgow", descricao: "Nível de consciência com reatividade pupilar." },
  ],
};

const ABDOME_AGUDO: Tema = {
  id: "abdome-agudo-porta",
  titulo: "Abdome agudo na porta",
  revisar: [
    "β-hCG em toda mulher em idade fértil com dor abdominal.",
    "Analgesia (inclusive opioide) não atrapalha o diagnóstico: tratar a dor.",
    "Dor desproporcional ao exame físico = isquemia mesentérica até prova em contrário.",
  ],
  algoritmos: [
    {
      titulo: "Dor abdominal aguda",
      passos: [
        cenario("Dor abdominal aguda"),
        conduta("Sinais vitais, analgesia, jejum, acesso venoso; hemograma, PCR, lipase, eletrólitos, função renal, EAS, lactato se grave; β-hCG em mulher fértil; ECG em idoso com dor epigástrica"),
        decisao(
          "Instabilidade hemodinâmica?",
          ramo("Sim", conduta("Ressuscitação e cirurgia; POCUS: líquido livre (gravidez ectópica rota, aneurisma roto, trauma)")),
          ramo(
            "Não",
            decisao(
              "Padrão",
              ramo("Inflamatório: dor que localiza, febre, leucocitose", conduta("Apendicite, colecistite, diverticulite, pancreatite: imagem (USG ou TC) e cirurgia geral")),
              ramo("Obstrutivo: cólica, distensão, vômitos, parada de fezes e gases", conduta("Sonda nasogástrica, hidratação, RX ou TC; cirurgia se estrangulamento")),
              ramo("Perfurativo: dor súbita intensa, abdome em tábua", conduta("RX de tórax em pé (pneumoperitônio) ou TC; antibiótico e cirurgia")),
              ramo("Vascular: idoso, FA, dor intensa com abdome pouco doloroso, lactato alto", conduta("Angio-TC e cirurgia vascular ou geral com urgência")),
              ramo("Hemorrágico: queda de hemoglobina, choque, mulher com atraso menstrual", conduta("Gravidez ectópica rota ou aneurisma roto: cirurgia imediata"))
            )
          )
        ),
        atencao("Idosos, diabéticos, imunossuprimidos e gestantes têm abdome agudo com poucos sinais: limiar baixo para imagem"),
      ],
    },
  ],
  quadros: [
    {
      titulo: "Não esquecer fora do abdome",
      colunas: ["Causa", "Pista"],
      linhas: [
        ["Infarto inferior", "Dor epigástrica em idoso ou diabético: ECG"],
        ["Pneumonia de base", "Febre, tosse, estertor em base"],
        ["Cetoacidose diabética", "Glicemia alta, cetonúria, respiração de Kussmaul"],
        ["Torção testicular ou ovariana", "Dor súbita com náusea; exame genital e USG com Doppler"],
        ["Pielonefrite e cólica renal", "Dor lombar, Giordano, EAS"],
      ],
    },
  ],
  oQueCai: [
    "Cinco tipos: inflamatório, obstrutivo, perfurativo, vascular e hemorrágico.",
    "β-hCG em toda mulher em idade fértil.",
    "Isquemia mesentérica: dor desproporcional ao exame.",
  ],
  pegadinhas: [
    "\"Não dar analgésico para não mascarar o abdome\" (a analgesia é recomendada e não piora o diagnóstico).",
    "\"Exame normal em idoso exclui abdome cirúrgico\" (idoso tem poucos sinais).",
  ],
  relacionados: {
    fluxos: [
      { area: "cirurgia", tema: "vias-biliares" },
      { area: "cirurgia", tema: "diverticulite" },
      { area: "clinica", tema: "pancreatite" },
    ],
    acervo: ["Abdome agudo", "Apendicite"],
  },
};

const CHOQUE: Tema = {
  id: "hipotensao-choque",
  titulo: "Hipotensão e choque",
  fonte: {
    titulo: "Evans L, et al. Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2021. Intensive Care Med. 2021.",
    url: "https://doi.org/10.1007/s00134-021-06506-y",
  },
  revisar: [
    "Choque é hipoperfusão, não só PA baixa: enchimento capilar lento, pele fria, confusão, oligúria e lactato alto contam.",
    "Índice de choque (FC/PAS) > 1 já indica gravidade, mesmo com PA “normal”.",
    "POCUS na beira do leito separa os tipos de choque em minutos.",
  ],
  algoritmos: [
    {
      titulo: "Paciente hipotenso",
      passos: [
        cenario("PAS < 90 mmHg, PAM < 65 mmHg ou sinais de hipoperfusão"),
        conduta("Sala de emergência; O2; monitor; 2 acessos calibrosos; lactato, gasometria, hemograma, eletrólitos, função renal, troponina; ECG; POCUS"),
        decisao(
          "Tipo provável (história + POCUS)",
          ramo("Hipovolêmico: perdas, sangramento, VCI colabada", conduta("Cristaloide em bolus de 500 mL reavaliando; se hemorrágico, conter o sangramento, transfusão precoce e ácido tranexâmico 1 g EV em 10 min (trauma até 3 h)")),
          ramo("Distributivo: infecção, pele quente, anafilaxia", conduta("Sepse: cristaloide 30 mL/kg, antibiótico na 1ª hora, noradrenalina para PAM ≥ 65. Anafilaxia: adrenalina 0,5 mg IM na coxa, repetir em 5 a 15 min")),
          ramo("Cardiogênico: congestão, B-linhas, função do VE ruim", conduta("Evitar volume em excesso; noradrenalina e dobutamina; ECG para IAM (angioplastia)")),
          ramo("Obstrutivo: VD dilatado, derrame pericárdico ou pneumotórax", conduta("TEP maciço: trombólise. Tamponamento: pericardiocentese. Pneumotórax hipertensivo: descompressão"))
        ),
        avaliar("Reavaliar a cada bolus: PA, FC, enchimento capilar, diurese, lactato; parar volume se congestão"),
      ],
    },
  ],
  quadros: [
    {
      titulo: "Os quatro tipos de choque",
      colunas: ["Tipo", "Exemplos", "Pele", "Tratamento-chave"],
      linhas: [
        ["Hipovolêmico", "Hemorragia, diarreia, queimadura", "Fria, pálida", "Volume ou sangue; parar a perda"],
        ["Distributivo", "Sepse, anafilaxia, neurogênico", "Quente no início", "Volume + vasopressor; adrenalina na anafilaxia"],
        ["Cardiogênico", "IAM, miocardite, arritmia", "Fria, congestão", "Inotrópico, tratar a causa"],
        ["Obstrutivo", "TEP, tamponamento, pneumotórax hipertensivo", "Fria, jugular túrgida", "Desobstruir"],
      ],
    },
  ],
  oQueCai: [
    "Noradrenalina é o vasopressor de 1ª linha; alvo PAM ≥ 65.",
    "Anafilaxia: adrenalina IM 0,5 mg (0,01 mg/kg) é a 1ª droga, não o anti-histamínico.",
    "Trauma: ácido tranexâmico até 3 h.",
  ],
  pegadinhas: [
    "\"Choque cardiogênico pede muito volume\" (piora a congestão).",
    "\"Anafilaxia: corticoide e anti-histamínico resolvem\" (adrenalina primeiro).",
  ],
  relacionados: {
    fluxos: [
      { area: "clinica", tema: "sepse" },
      { area: "cirurgia", tema: "trauma" },
    ],
    acervo: ["Aminas vasoativas", "Choque anafilático", "Sepse"],
  },
  calculadoras: [
    { id: "qsofa", nome: "qSOFA", descricao: "Alerta de gravidade na suspeita de infecção." },
    { id: "news2", nome: "NEWS2", descricao: "Escore de deterioração clínica." },
  ],
};

const CONVULSAO: Tema = {
  id: "convulsao-estado-de-mal",
  titulo: "Crise convulsiva e estado de mal",
  revisar: [
    "Crise com mais de 5 minutos, ou crises sem recuperar a consciência entre elas, é estado de mal: tratar já.",
    "Benzodiazepínico é a 1ª droga; sem acesso venoso, midazolam IM.",
    "Gestante com convulsão (a partir de 20 semanas ou no puerpério) é eclâmpsia até prova em contrário: sulfato de magnésio.",
  ],
  algoritmos: [
    {
      titulo: "Estado de mal epiléptico (adulto)",
      passos: [
        cenario("Crise convulsiva em curso"),
        conduta("0 a 5 min: proteger, lateralizar, O2, monitor, glicemia capilar (glicose + tiamina se < 70), acesso venoso"),
        conduta("5 a 20 min: diazepam 10 mg EV (pode repetir 1x) OU midazolam 10 mg IM (5 mg se 13 a 40 kg) se sem acesso"),
        decisao(
          "Crise persiste após 2 doses de benzodiazepínico?",
          ramo("Não", avaliar("Investigar a causa: eletrólitos, glicemia, álcool, drogas, infecção do SNC, TC de crânio; nível sérico se usa anticonvulsivante")),
          ramo(
            "Sim (20 a 40 min)",
            conduta("Fenitoína 20 mg/kg EV em SF 0,9%, até 50 mg/min (até 25 mg/min em idoso ou cardiopata), com monitor (hipotensão e arritmia) OU levetiracetam 60 mg/kg (máx. 4.500 mg) OU valproato 40 mg/kg (máx. 3.000 mg)"),
            decisao(
              "Persiste após a 2ª linha?",
              ramo("Sim: estado de mal refratário", conduta("Intubação e infusão contínua de midazolam ou propofol; UTI; EEG")),
              ramo("Não", avaliar("Observar, investigar a causa, manter anticonvulsivante"))
            )
          )
        ),
        atencao("Gestante (> 20 semanas) ou puérpera: sulfato de magnésio, não fenitoína (ver tema Gestante crítica)"),
      ],
    },
  ],
  quadros: [
    {
      titulo: "Primeira crise na vida: o que investigar no plantão",
      colunas: ["Item", "Quando"],
      linhas: [
        ["Glicemia, sódio, cálcio, magnésio", "Sempre"],
        ["TC de crânio", "Primeira crise, crise focal, trauma, anticoagulado, HIV, déficit persistente ou idade > 40 anos"],
        ["Punção lombar", "Febre, rigidez de nuca, imunossupressão (após TC)"],
        ["Toxicológico e β-hCG", "Conforme a história; β-hCG em mulher fértil"],
        ["Alta", "Recuperado, exame normal, causa provocada corrigida, acompanhante e seguimento com neurologia; orientar não dirigir"],
      ],
    },
  ],
  oQueCai: [
    "Estado de mal: crise > 5 min.",
    "Midazolam IM é tão bom quanto diazepam EV quando não há acesso.",
    "Fenitoína: até 50 mg/min, só em SF (precipita em soro glicosado).",
  ],
  pegadinhas: [
    "\"Colocar algo na boca para não enrolar a língua\" (não: lateralizar e proteger).",
    "\"Fenitoína para eclâmpsia\" (a droga é o sulfato de magnésio).",
  ],
  relacionados: {
    fluxos: [{ area: "pediatria", tema: "convulsoes" }],
    prescricoes: ["Convulsão"],
    acervo: ["Crise convulsiva", "Fenitoína"],
  },
};

const INTOXICACAO: Tema = {
  id: "intoxicacao-exogena-porta",
  titulo: "Intoxicação exógena",
  revisar: [
    "Reconhecer a síndrome (toxíndrome) orienta o antídoto antes de saber a substância.",
    "Carvão ativado só até cerca de 1 hora, com via aérea protegida e substância que adsorve.",
    "Disque-Intoxicação (Anvisa): 0800 722 6001. Notificar intoxicação exógena; tentativa de suicídio é notificação imediata.",
  ],
  algoritmos: [
    {
      titulo: "Intoxicação na porta",
      passos: [
        cenario("Ingestão, inalação ou exposição suspeita; rebaixamento ou comportamento sem explicação"),
        conduta("ABCDE, glicemia capilar, ECG (QRS e QT), monitor; o quê, quanto, quando, por qual via; frascos e cartelas"),
        decisao(
          "Toxíndrome",
          ramo("Opioide: miose, bradipneia, sonolência", conduta("Naloxona 0,4 mg EV, repetir a cada 2 a 3 min até ventilar (titular em usuário crônico)")),
          ramo("Colinérgica (organofosforado): miose, sialorreia, broncorreia, bradicardia, fasciculações", conduta("Atropina 1 a 2 mg EV, dobrando a cada 5 min até secar as secreções; descontaminar a pele; pralidoxima")),
          ramo("Anticolinérgica (tricíclico, anti-histamínico): midríase, pele seca e quente, retenção urinária, delirium", conduta("Tricíclico com QRS > 100 ms ou arritmia: bicarbonato de sódio 1 a 2 mEq/kg EV")),
          ramo("Simpatomimética (cocaína, anfetamina): agitação, midríase, sudorese, taquicardia, hipertermia", conduta("Benzodiazepínico; resfriar; evitar betabloqueador isolado")),
          ramo("Sedativo-hipnótico (benzodiazepínico): sonolência com sinais vitais pouco alterados", conduta("Suporte; flumazenil não é rotina (convulsão em usuário crônico ou com tricíclico)"))
        ),
        decisao(
          "Ingestão há menos de 1 hora, substância adsorvível e via aérea protegida?",
          ramo("Sim", conduta("Carvão ativado 1 g/kg VO ou por sonda (máx. 50 g)")),
          ramo("Não", avaliar("Não usar carvão: álcoois, ferro, lítio, cáusticos e hidrocarbonetos não adsorvem ou pioram"))
        ),
        conduta("Paracetamol: dosar nível a partir de 4 h da ingestão e tratar com N-acetilcisteína conforme nomograma"),
        atencao("Toda intoxicação intencional: avaliação psiquiátrica antes da alta e notificação"),
      ],
    },
  ],
  quadros: [
    {
      titulo: "Antídotos de uso no plantão",
      colunas: ["Agente", "Antídoto"],
      linhas: [
        ["Opioides", "Naloxona"],
        ["Organofosforados e carbamatos", "Atropina (+ pralidoxima no organofosforado)"],
        ["Paracetamol", "N-acetilcisteína"],
        ["Tricíclicos (QRS largo)", "Bicarbonato de sódio"],
        ["Benzodiazepínicos", "Flumazenil (uso restrito)"],
        ["Betabloqueador e bloqueador de cálcio", "Glucagon, cálcio, insulina em alta dose (com especialista)"],
        ["Metanol e etilenoglicol", "Etanol ou fomepizol; hemodiálise"],
        ["Monóxido de carbono", "O2 100% (câmara hiperbárica se grave)"],
      ],
    },
  ],
  oQueCai: [
    "Colinérgica: atropina até secar secreções (não até a FC normalizar).",
    "Tricíclico com QRS > 100 ms: bicarbonato.",
    "Carvão ativado: até 1 h, 1 g/kg.",
  ],
  pegadinhas: [
    "\"Induzir vômito\" (contraindicado).",
    "\"Carvão ativado para soda cáustica ou querosene\" (não adsorve e aumenta o risco).",
  ],
  relacionados: {
    acervo: ["Intoxicação", "Organofosforados", "Abstinência alcoólica"],
  },
};

const GESTANTE_CRITICA: Tema = {
  id: "gestante-critica",
  titulo: "Gestante crítica",
  revisar: [
    "Após 20 semanas: decúbito lateral esquerdo (ou deslocar o útero para a esquerda) para não comprimir a cava.",
    "PA ≥ 160/110 mmHg na gestante é emergência: tratar em até 30 a 60 minutos.",
    "Hemorragia pós-parto: ácido tranexâmico 1 g EV junto com a ocitocina, nas primeiras 3 horas.",
  ],
  algoritmos: [
    {
      titulo: "Gestante ou puérpera grave",
      passos: [
        cenario("Gestante (≥ 20 semanas) ou puérpera com convulsão, PA muito alta, sangramento ou choque"),
        conduta("ABCDE com deslocamento uterino à esquerda; O2; 2 acessos; acionar obstetrícia"),
        decisao(
          "Cenário",
          ramo(
            "Convulsão ou pré-eclâmpsia grave (cefaleia, escotomas, epigastralgia)",
            conduta("Sulfato de magnésio, esquema de Zuspan: 4 g EV em 15 a 20 min e depois 1 g/h por 24 h (ou Pritchard: 4 g EV + 10 g IM, e 5 g IM de 4/4 h)"),
            atencao("Toxicidade do magnésio: reflexo patelar abolido, FR < 16 ou diurese < 25 mL/h. Antídoto: gluconato de cálcio 10% 10 mL EV lento")
          ),
          ramo(
            "PA ≥ 160/110 mmHg",
            conduta("Hidralazina 5 mg EV a cada 20 min OU nifedipino 10 mg VO a cada 20 a 30 min, até PA entre 140-155/90-105 mmHg"),
            atencao("Não usar IECA nem nitroprussiato de rotina na gestação")
          ),
          ramo(
            "Hemorragia pós-parto (> 500 mL ou instabilidade)",
            conduta("Massagem uterina; ocitocina 5 UI EV lento + 20 UI em 500 mL de SF; ácido tranexâmico 1 g EV em 10 min"),
            conduta("Sem resposta: metilergometrina 0,2 mg IM (não se hipertensa) ou misoprostol 800 mcg retal; balão de tamponamento; cirurgia")
          ),
          ramo("Parada cardiorrespiratória", conduta("RCP com deslocamento uterino; se > 20 semanas e sem retorno em 4 a 5 min, cesárea perimortem"))
        ),
      ],
    },
  ],
  quadros: [
    {
      titulo: "Não confundir na gestante",
      colunas: ["Situação", "Lembrar"],
      linhas: [
        ["Sangramento no 1º trimestre", "Abortamento × gravidez ectópica: β-hCG e USG; Rh negativo recebe imunoglobulina anti-D"],
        ["Sangramento no 3º trimestre", "Placenta prévia (indolor) × descolamento (dor, útero tenso): não fazer toque antes do USG"],
        ["Dor epigástrica no 3º trimestre", "Pode ser HELLP: plaquetas, TGO, DHL"],
        ["Febre com dengue", "Gestante é grupo B no mínimo: hemograma obrigatório"],
      ],
    },
  ],
  oQueCai: [
    "Zuspan: 4 g EV + 1 g/h. Pritchard: 4 g EV + 10 g IM.",
    "Antídoto do magnésio: gluconato de cálcio.",
    "Ácido tranexâmico na HPP: 1 g em 10 min, até 3 h.",
  ],
  pegadinhas: [
    "\"Benzodiazepínico resolve a eclâmpsia\" (a droga que previne recorrência é o magnésio).",
    "\"Metilergometrina em pré-eclâmpsia\" (contraindicada).",
  ],
  relacionados: {
    fluxos: [
      { area: "go", tema: "sindromes-hipertensivas" },
      { area: "go", tema: "hemorragia-segunda-metade" },
      { area: "go", tema: "pre-natal" },
    ],
    acervo: ["Gestantes"],
  },
};

const DEFICIT_FOCAL: Tema = {
  id: "deficit-focal",
  titulo: "Déficit neurológico focal",
  fonte: {
    titulo: "Powers WJ, et al. Guidelines for the Early Management of Patients With Acute Ischemic Stroke: 2019 Update. Stroke. 2019.",
    url: "https://doi.org/10.1161/STR.0000000000000211",
  },
  revisar: [
    "Hora de início = último momento em que foi visto bem. Anotar já na triagem.",
    "Glicemia capilar antes de chamar de AVC: hipoglicemia imita AVC.",
    "Acionar o protocolo de AVC na chegada: cada minuto conta para trombólise e trombectomia.",
  ],
  algoritmos: [
    {
      titulo: "Déficit focal súbito",
      passos: [
        cenario("Fraqueza ou dormência de um lado, desvio de rima, fala alterada, perda visual, ataxia súbita"),
        conduta("Glicemia capilar; hora do último momento bem; NIHSS; TC de crânio sem contraste com urgência; acionar o protocolo"),
        decisao(
          "Glicemia < 60 mg/dL?",
          ramo("Sim", conduta("Corrigir e reavaliar: se o déficit some, não era AVC")),
          ramo(
            "Não",
            decisao(
              "TC",
              ramo("Hemorragia", conduta("AVC hemorrágico: reverter anticoagulação, PAS alvo em torno de 140 mmHg, neurocirurgia")),
              ramo("Sem hemorragia", conduta("AVC isquêmico: trombólise até 4,5 h se sem contraindicação; trombectomia se oclusão de grande vaso (ver tema AVC)"))
            )
          )
        ),
        atencao("Déficit que regrediu (AIT) também é urgência: risco alto de AVC nos dias seguintes; investigar e iniciar prevenção"),
      ],
    },
  ],
  quadros: [
    {
      titulo: "Imitadores de AVC",
      colunas: ["Imitador", "Pista"],
      linhas: [
        ["Hipoglicemia", "Glicemia capilar"],
        ["Paralisia de Todd", "Crise convulsiva antes do déficit"],
        ["Enxaqueca com aura", "Sintomas que “marcham” em minutos, cefaleia depois, história prévia"],
        ["Paralisia de Bell", "Paralisia facial que inclui a testa, sem outros déficits"],
        ["Transtorno funcional", "Exame inconsistente; diagnóstico de exclusão"],
      ],
    },
  ],
  oQueCai: [
    "Glicemia antes de tudo.",
    "Trombólise até 4,5 h do último momento bem.",
    "Paralisia facial que poupa a testa é central (pensar AVC).",
  ],
  pegadinhas: [
    "\"Acordou com o déficit: a hora é quando acordou\" (é a última vez que foi visto bem).",
  ],
  relacionados: {
    fluxos: [{ area: "clinica", tema: "avc" }],
    prescricoes: ["Paralisia de Bell"],
    acervo: ["Trombólise", "Paralisia de Bell"],
  },
};

const CRISE_HIPERTENSIVA: Tema = {
  id: "crise-hipertensiva",
  titulo: "Crise hipertensiva",
  fonte: {
    titulo: "Diretriz Brasileira de Hipertensão Arterial – 2025 (SBC, SBH e SBN). Arquivos Brasileiros de Cardiologia.",
    url: "https://abccardiol.org",
  },
  revisar: [
    "O que separa urgência de emergência é a lesão aguda de órgão-alvo, não o número da PA.",
    "Muita PA alta no plantão é pseudocrise (dor, ansiedade, falta de remédio): tratar a causa.",
    "Nifedipino sublingual não se usa: queda brusca e imprevisível da PA.",
  ],
  algoritmos: [
    {
      titulo: "PA muito alta na porta",
      passos: [
        cenario("PA ≥ 180/120 mmHg"),
        avaliar("Repetir a medida após repouso; procurar lesão aguda: dor torácica, dispneia, déficit focal, confusão, cefaleia intensa, alteração visual, gestação, oligúria"),
        decisao(
          "Lesão aguda de órgão-alvo?",
          ramo(
            "Sim: emergência hipertensiva",
            conduta("Monitor, droga EV titulável, internação; reduzir a PAM até 25% na 1ª hora"),
            decisao(
              "Situação",
              ramo("Edema agudo de pulmão", conduta("Nitroglicerina EV + furosemida + VNI")),
              ramo("Síndrome coronariana", conduta("Nitroglicerina EV")),
              ramo("Dissecção de aorta", conduta("Betabloqueador EV primeiro, depois nitroprussiato; PAS < 120 mmHg e FC < 60 em 20 min")),
              ramo("AVC", conduta("Seguir alvos do protocolo de AVC (não baixar agressivamente)")),
              ramo("Gestante", conduta("Hidralazina ou nifedipino oral e sulfato de magnésio (tema Gestante crítica)"))
            )
          ),
          ramo(
            "Não",
            decisao(
              "Causa aparente?",
              ramo("Dor, ansiedade, retenção urinária, abstinência", conduta("Pseudocrise: tratar a causa e remedir")),
              ramo("Sem causa, sem lesão aguda", conduta("Urgência ou HAS mal controlada: retomar ou ajustar anti-hipertensivo oral, reavaliar em poucos dias; não precisa normalizar no plantão"))
            )
          )
        ),
      ],
    },
  ],
  oQueCai: [
    "Emergência = lesão aguda de órgão-alvo.",
    "Reduzir a PAM até 25% na 1ª hora (exceto dissecção e AVC).",
    "Dissecção: betabloqueador antes do vasodilatador.",
  ],
  pegadinhas: [
    "\"PA 220/130 sem sintomas exige droga EV\" (não: é tratamento oral e seguimento).",
    "\"Captopril sublingual\" (sem vantagem sobre a via oral).",
  ],
  relacionados: {
    fluxos: [{ area: "clinica", tema: "hipertensao" }],
    prescricoes: ["Urgência hipertensiva"],
    acervo: ["hipertensiva"],
  },
};

/* --------------------------------------------------------------- Comuns */

const SINUSITE: Tema = {
  id: "rinossinusite-porta",
  titulo: "Sinusite (rinossinusite aguda)",
  revisar: [
    "A maioria é viral e melhora em até 10 dias: tratar sintomas.",
    "Antibiótico só se: sintomas > 10 dias sem melhora, piora depois de melhorar (dupla piora) ou quadro grave (febre ≥ 39 °C com secreção purulenta por 3 a 4 dias).",
  ],
  algoritmos: [
    {
      titulo: "Rinossinusite no plantão",
      passos: [
        cenario("Obstrução nasal, secreção, dor ou pressão facial, hiposmia"),
        decisao(
          "Sinais de complicação? (edema ou eritema periorbitário, alteração visual, diplopia, cefaleia intensa, rigidez de nuca, confusão)",
          ramo("Sim", conduta("TC de seios da face e órbitas com contraste; antibiótico EV; otorrino ou oftalmo com urgência")),
          ramo(
            "Não",
            decisao(
              "Critério de bacteriana?",
              ramo("Não", conduta("Lavagem nasal com SF 0,9%, corticoide nasal, analgésico; retorno se piorar ou passar de 10 dias")),
              ramo("Sim", conduta("Amoxicilina por 5 a 7 dias (amoxicilina + clavulanato se uso recente de antibiótico, comorbidade ou falha); alergia: doxiciclina"))
            )
          )
        ),
      ],
    },
  ],
  oQueCai: ["Viral até 10 dias.", "Dupla piora sugere bacteriana.", "Edema periorbitário: complicação, TC e internação."],
  pegadinhas: ["\"Secreção amarelada ou esverdeada indica bactéria\" (a cor não diferencia viral de bacteriana)."],
  relacionados: { prescricoes: ["Rinossinusite"], acervo: ["Rinossinusite"] },
};

const TOSSE: Tema = {
  id: "tosse-porta",
  titulo: "Tosse",
  revisar: [
    "Classificar pela duração: aguda (< 3 semanas), subaguda (3 a 8) ou crônica (> 8).",
    "Tosse há 3 semanas ou mais: pesquisar tuberculose (TRM-TB ou baciloscopia).",
  ],
  algoritmos: [
    {
      titulo: "Tosse no plantão",
      passos: [
        cenario("Tosse seca ou produtiva"),
        decisao(
          "Sinais de alarme? (dispneia, SpO2 < 94%, hemoptise, febre alta persistente, dor torácica, perda de peso)",
          ramo("Sim", conduta("RX de tórax e investigar pneumonia, TEP, insuficiência cardíaca, tuberculose, neoplasia")),
          ramo(
            "Não",
            decisao(
              "Duração",
              ramo("< 3 semanas", conduta("Provável viral: hidratação, mel (não em < 1 ano), lavagem nasal; antibiótico não ajuda")),
              ramo("3 a 8 semanas", conduta("Pós-infecciosa na maioria; tosse em crises com guincho ou vômito: coqueluche (azitromicina 500 mg no 1º dia e 250 mg do 2º ao 5º)")),
              ramo("> 8 semanas", conduta("Rever IECA, asma, refluxo e gotejamento pós-nasal; RX de tórax; tuberculose"))
            )
          )
        ),
      ],
    },
  ],
  oQueCai: ["Tosse ≥ 3 semanas: investigar tuberculose.", "IECA causa tosse seca (trocar por BRA).", "Coqueluche: azitromicina e notificar."],
  pegadinhas: ["\"Xarope com codeína para criança\" (contraindicado em < 12 anos)."],
  relacionados: {
    fluxos: [
      { area: "clinica", tema: "tuberculose" },
      { area: "clinica", tema: "asma" },
    ],
    prescricoes: ["Tosse", "Coqueluche"],
    acervo: ["Sintomáticos"],
  },
};

const LOMBALGIA: Tema = {
  id: "lombalgia-porta",
  titulo: "Lombalgia",
  revisar: [
    "Sem sinais de alarme, não pedir imagem nas primeiras 6 semanas.",
    "Manter-se ativo é tratamento: repouso no leito atrasa a melhora.",
    "Retenção urinária ou anestesia em sela: síndrome da cauda equina, emergência cirúrgica.",
  ],
  algoritmos: [
    {
      titulo: "Dor lombar aguda",
      passos: [
        cenario("Dor lombar com ou sem irradiação"),
        decisao(
          "Sinais de alarme?",
          ramo("Retenção ou incontinência, anestesia em sela, déficit motor progressivo", conduta("Cauda equina: RM de urgência e neurocirurgia")),
          ramo("Febre, uso de droga EV, imunossupressão", conduta("Pensar em infecção (espondilodiscite, abscesso): exames e RM")),
          ramo("Câncer prévio, perda de peso, > 50 anos com 1º episódio, dor noturna", conduta("Pensar em neoplasia ou fratura: imagem")),
          ramo("Nenhum", conduta("Lombalgia mecânica: AINE pelo menor tempo, calor local, relaxante muscular curto se espasmo; orientar atividade e retorno"))
        ),
        atencao("Dor lombar com hipotensão ou massa pulsátil em idoso: aneurisma de aorta roto"),
      ],
    },
  ],
  oQueCai: ["Sem bandeira vermelha: sem imagem.", "Cauda equina: retenção urinária e anestesia em sela."],
  pegadinhas: ["\"Repouso absoluto acelera a melhora\" (atrasa)."],
  relacionados: {
    fluxos: [{ area: "clinica", tema: "dor-cronica-articular" }],
    prescricoes: ["Lombalgia", "Dor ciática"],
    acervo: ["Lombalgia"],
  },
};

const DOR_NO_CORPO: Tema = {
  id: "dor-no-corpo-febre-aguda",
  titulo: "Dor no corpo e febre aguda",
  revisar: [
    "Em área de transmissão, febre com mialgia é dengue até prova em contrário: classificar o grupo (A a D) e fazer prova do laço.",
    "Não usar AAS nem anti-inflamatório até afastar dengue.",
  ],
  algoritmos: [
    {
      titulo: "Síndrome febril aguda com mialgia",
      passos: [
        cenario("Febre há menos de 7 dias com dor no corpo, cefaleia, prostração"),
        decisao(
          "Pistas",
          ramo("Dor retro-orbital, exantema, prova do laço positiva", conduta("Dengue: estadiar grupo A a D e hidratar (tema Dengue)")),
          ramo("Artralgia intensa e edema articular", conduta("Chikungunya: analgesia, sem AINE até excluir dengue")),
          ramo("Tosse, coriza, dor de garganta", conduta("Síndrome gripal: oseltamivir 75 mg 12/12 h por 5 dias se fator de risco ou síndrome respiratória aguda grave; testar COVID conforme protocolo")),
          ramo("Enchente ou contato com rato, dor na panturrilha, icterícia, sufusão conjuntival", conduta("Leptospirose: doxiciclina 100 mg 12/12 h por 7 dias; formas graves internam (penicilina cristalina ou ceftriaxona)")),
          ramo("Viagem à região amazônica ou área endêmica", conduta("Malária: gota espessa ou teste rápido no mesmo dia"))
        ),
        atencao("Sinais de alarme (dor abdominal intensa, vômitos persistentes, sangramento de mucosa, hipotensão, letargia): seguir o fluxo de gravidade da dengue"),
      ],
    },
  ],
  oQueCai: ["Dengue: estadiar e hidratar.", "Leptospirose: dor em panturrilha e icterícia após enchente.", "Evitar AINE e AAS na suspeita de dengue."],
  pegadinhas: ["\"Plaquetas normais excluem dengue\" (no início podem estar normais)."],
  relacionados: {
    fluxos: [{ area: "clinica", tema: "dengue" }],
    prescricoes: ["Chikungunya", "COVID"],
    acervo: ["Dengue", "Leptospirose"],
  },
  calculadoras: [
    { id: "dengue-classificacao", nome: "Classificação da dengue", descricao: "Grupo A a D pelo fluxograma do MS." },
    { id: "prova-do-laco", nome: "Prova do laço", descricao: "PA média e contagem de petéquias." },
  ],
};

const INTOXICACAO_ALIMENTAR: Tema = {
  id: "intoxicacao-alimentar",
  titulo: "Intoxicação alimentar e gastroenterite",
  fonte: {
    titulo: "Ministério da Saúde. Manejo do paciente com diarreia (cartaz).",
    url: "https://portaldeboaspraticas.iff.fiocruz.br/wp-content/uploads/2026/07/manejo-do-paciente-com-diarreia-avaliacao-do-estado-do-paciente.pdf",
  },
  revisar: [
    "O tratamento depende do estado de hidratação (planos A, B e C), não do agente.",
    "Antibiótico só em diarreia com sangue e comprometimento do estado geral, ou cólera grave.",
    "Duas ou mais pessoas doentes após a mesma refeição: surto de doença transmitida por alimento, notificar.",
  ],
  algoritmos: [
    {
      titulo: "Vômitos e diarreia agudos",
      passos: [
        cenario("Vômitos e/ou diarreia de início agudo"),
        avaliar("Estado de hidratação: estado geral, olhos, sede, sinal da prega, pulso, enchimento capilar"),
        decisao(
          "Hidratação",
          ramo("Sem desidratação", conduta("Plano A: SRO após cada evacuação, alimentação mantida; zinco em criança")),
          ramo("Alguma desidratação", conduta("Plano B: SRO 50 a 100 mL/kg em 4 a 6 h na unidade, conforme a sede; ondansetrona (adulto 8 mg) se vômitos persistentes")),
          ramo("Desidratação grave", conduta("Plano C: SF 0,9% EV (≥ 5 anos: 30 mL/kg em 30 min + Ringer 70 mL/kg em 2 h 30)"))
        ),
        decisao(
          "Sangue nas fezes com comprometimento do estado geral?",
          ramo("Sim", conduta("Adulto: ciprofloxacino 500 mg 12/12 h por 3 dias; criança até 30 kg: azitromicina; reavaliar em 48 h")),
          ramo("Não", avaliar("Sem antibiótico; orientar sinais de alarme e retorno"))
        ),
      ],
    },
  ],
  oQueCai: ["Plano B: 50 a 100 mL/kg em 4 a 6 h.", "Antibiótico só em disenteria com estado geral comprometido.", "Surto alimentar: notificar."],
  pegadinhas: ["\"Antidiarreico (loperamida) na diarreia com sangue\" (contraindicado)."],
  relacionados: {
    fluxos: [{ area: "clinica", tema: "diarreia" }],
    prescricoes: ["Gastroenterite"],
    acervo: ["Diarreia", "Náuseas e vômitos"],
  },
};

const CONJUNTIVITE: Tema = {
  id: "conjuntivite-porta",
  titulo: "Conjuntivite e olho vermelho",
  revisar: [
    "Olho vermelho com dor intensa, baixa visual, fotofobia ou pupila alterada não é conjuntivite: encaminhar ao oftalmologista.",
    "Não prescrever colírio com corticoide sem avaliação oftalmológica.",
  ],
  algoritmos: [
    {
      titulo: "Olho vermelho no plantão",
      passos: [
        cenario("Olho vermelho"),
        decisao(
          "Sinais de alarme? (dor intensa, baixa visual, fotofobia, pupila irregular ou fixa, trauma, corpo estranho, usuário de lente de contato, recém-nascido)",
          ramo("Sim", conduta("Avaliação oftalmológica no mesmo dia (ceratite, uveíte, glaucoma agudo, lesão penetrante)")),
          ramo(
            "Não",
            decisao(
              "Tipo de conjuntivite",
              ramo("Viral: secreção aquosa, começa em um olho e passa ao outro, linfonodo pré-auricular", conduta("Compressas frias, lágrima artificial, higiene; muito contagiosa (afastar 7 dias)")),
              ramo("Bacteriana: secreção purulenta, pálpebras coladas ao acordar", conduta("Colírio antibiótico (tobramicina ou quinolona) 4x/dia por 5 a 7 dias")),
              ramo("Alérgica: prurido, bilateral, história de atopia", conduta("Compressas frias e colírio anti-histamínico"))
            )
          )
        ),
      ],
    },
  ],
  oQueCai: ["Prurido = alérgica.", "Lente de contato + olho vermelho doloroso = ceratite (encaminhar).", "Corticoide tópico só com oftalmologista."],
  pegadinhas: ["\"Toda conjuntivite precisa de colírio antibiótico\" (viral não)."],
  relacionados: { prescricoes: ["Conjuntivite"], acervo: ["Conjuntivite"] },
};

const FEBRE: Tema = {
  id: "febre-adulto",
  titulo: "Febre no adulto",
  revisar: [
    "Procurar primeiro quem não pode esperar: sepse, neutropenia febril e meningite.",
    "Quimioterapia nos últimos 30 dias + febre = neutropenia febril até prova em contrário: antibiótico em até 1 hora.",
  ],
  algoritmos: [
    {
      titulo: "Febre sem foco evidente",
      passos: [
        cenario("Temperatura ≥ 37,8 °C"),
        decisao(
          "Grupo de risco ou gravidade?",
          ramo("Hipotensão, taquipneia, confusão, lactato alto", conduta("Sepse: pacote da 1ª hora (tema Sepse)")),
          ramo("Quimioterapia recente ou neutrófilos < 500", conduta("Neutropenia febril: hemoculturas e cefepime 2 g EV 8/8 h em até 1 h; antitérmico com paracetamol (sem dipirona)")),
          ramo("Cefaleia, rigidez de nuca, petéquias", conduta("Meningite: ceftriaxona 2 g EV + dexametasona, sem esperar exames; ampicilina se > 50 anos ou imunossuprimido")),
          ramo(
            "Nenhum",
            conduta("Procurar foco: urina (EAS), pele e partes moles, dentes, garganta, pulmão; viagem e endemias (dengue, malária)"),
            conduta("Antitérmico (dipirona ou paracetamol); retorno se piora ou febre > 3 dias")
          )
        ),
      ],
    },
  ],
  oQueCai: ["Neutropenia febril: antibiótico em até 1 h.", "Febre em viajante da região amazônica: malária."],
  pegadinhas: ["\"Esperar o hemograma para tratar neutropenia febril\" (colher e iniciar)."],
  relacionados: {
    fluxos: [
      { area: "clinica", tema: "sepse" },
      { area: "clinica", tema: "dengue" },
    ],
    acervo: ["Neutropenia febril", "Sepse"],
  },
  calculadoras: [
    { id: "qsofa", nome: "qSOFA", descricao: "Alerta de gravidade na suspeita de infecção." },
    { id: "news2", nome: "NEWS2", descricao: "Escore de deterioração clínica." },
  ],
};

const LESAO_PELE: Tema = {
  id: "lesao-de-pele",
  titulo: "Lesão de pele",
  revisar: [
    "Dor desproporcional ao aspecto da pele, bolhas hemorrágicas ou crepitação: fasceíte necrosante, cirurgia de urgência.",
    "Lesão de pele com acometimento de mucosas e descolamento após medicamento: Stevens-Johnson, suspender o fármaco e internar.",
  ],
  algoritmos: [
    {
      titulo: "Lesão de pele no plantão",
      passos: [
        cenario("Lesão de pele aguda"),
        decisao(
          "Padrão",
          ramo("Placa vermelha, quente e dolorosa", conduta("Celulite ou erisipela: cefalexina; marcar a borda; reavaliar em 48 a 72 h")),
          ramo("Nódulo flutuante e doloroso", conduta("Abscesso: drenagem; antibiótico só se celulite extensa, febre ou imunossupressão")),
          ramo("Placas que somem em < 24 h, com prurido", conduta("Urticária: anti-histamínico; se dispneia, hipotensão ou edema de glote, é anafilaxia: adrenalina IM")),
          ramo("Vesículas em faixa, dor em queimação", conduta("Herpes zóster: aciclovir 800 mg 5x/dia por 7 dias (até 72 h); zóster oftálmico: oftalmologista")),
          ramo("Prurido noturno, lesões entre os dedos, contactantes com prurido", conduta("Escabiose: permetrina 5% ou ivermectina 200 mcg/kg repetida em 7 a 14 dias; tratar contactantes"))
        ),
        atencao("Febre com toxemia, crepitação, necrose ou dor desproporcional: internar e avaliar cirurgia"),
      ],
    },
  ],
  oQueCai: ["Fasceíte: dor desproporcional.", "Zóster: aciclovir até 72 h.", "Escabiose: tratar todos os contactantes."],
  pegadinhas: ["\"Abscesso se trata só com antibiótico\" (o tratamento é drenar)."],
  relacionados: {
    prescricoes: ["Celulite", "Erisipela", "Urticária", "Herpes zóster", "Escabiose", "Abcesso"],
    acervo: ["Celulite", "Urticária", "Escabiose"],
  },
};

const DOR_DE_GARGANTA: Tema = {
  id: "dor-de-garganta",
  titulo: "Dor de garganta (faringoamigdalite)",
  fonte: {
    titulo: "Shulman ST, et al. Clinical Practice Guideline for the Diagnosis and Management of Group A Streptococcal Pharyngitis: 2012 Update by the Infectious Diseases Society of America. Clin Infect Dis. 2012;55(10):e86-102.",
    url: "https://doi.org/10.1093/cid/cis629",
  },
  revisar: [
    "A maioria é viral: tosse, coriza, rouquidão, conjuntivite e aftas falam a favor de vírus.",
    "Centor/McIsaac: febre > 38 °C, ausência de tosse, adenomegalia cervical anterior dolorosa, exsudato ou edema de amígdalas; +1 ponto de 3 a 14 anos e −1 a partir de 45 anos.",
    "Antibiótico é para o estreptococo do grupo A (prevenir febre reumática e abscesso): amoxicilina ou penicilina por 10 dias, ou penicilina benzatina em dose única.",
  ],
  algoritmos: [
    {
      titulo: "Dor de garganta no plantão",
      passos: [
        cenario("Dor de garganta, dor para engolir, com ou sem febre"),
        decisao(
          "Sinal de alarme? (trismo, voz abafada, desvio da úvula, sialorreia, estridor, dispneia, dor cervical com rigidez, aspecto toxêmico)",
          ramo("Sim", conduta("Pensar abscesso periamigdaliano ou retrofaríngeo e epiglotite: priorizar via aérea, otorrino, antibiótico EV; em criança com estridor, não examinar a orofaringe à força")),
          ramo(
            "Não",
            avaliar("Calcular Centor/McIsaac"),
            decisao(
              "Pontuação",
              ramo("0 a 1", conduta("Provável viral: analgésico e hidratação; sem antibiótico e sem teste")),
              ramo("2 a 3", conduta("Teste rápido para estreptococo, se disponível: positivo trata, negativo não trata (adulto). Sem teste, decidir pela clínica e combinar retorno")),
              ramo("4 ou mais", conduta("Alta probabilidade: testar se possível ou tratar: amoxicilina por 10 dias ou penicilina benzatina dose única"))
            )
          )
        ),
      ],
    },
  ],
  quadros: [
    {
      titulo: "Antibiótico na faringite estreptocócica (IDSA 2012)",
      colunas: ["Situação", "Opção", "Duração"],
      linhas: [
        ["Primeira escolha", "Amoxicilina 50 mg/kg 1x/dia (máx. 1 g) ou 25 mg/kg 12/12 h (máx. 500 mg por dose); adulto: 500 mg 12/12 h", "10 dias"],
        ["Adesão duvidosa ou vômitos", "Penicilina G benzatina IM: 600.000 UI se < 27 kg; 1.200.000 UI se ≥ 27 kg", "Dose única"],
        ["Alergia sem anafilaxia", "Cefalexina 20 mg/kg/dose 12/12 h (máx. 500 mg por dose)", "10 dias"],
        ["Alergia com anafilaxia", "Azitromicina 12 mg/kg 1x/dia (máx. 500 mg) ou clindamicina 7 mg/kg/dose 8/8 h (máx. 300 mg por dose)", "5 dias (azitromicina); 10 dias (clindamicina)"],
      ],
    },
  ],
  oQueCai: [
    "Amoxicilina na mononucleose causa exantema.",
    "Tratar o estreptococo até 9 dias após o início dos sintomas ainda previne febre reumática.",
    "Amoxicilina com clavulanato não é primeira escolha: o estreptococo do grupo A não produz betalactamase.",
  ],
  pegadinhas: [
    "\"Exsudato é sinal de bactéria\" (adenovírus e Epstein-Barr também dão exsudato).",
    "\"Ciprofloxacino para amigdalite\" (não cobre bem o estreptococo).",
  ],
  calculadoras: [{ id: "centor-mcisaac", nome: "Centor/McIsaac", descricao: "Probabilidade de faringite estreptocócica." }],
  relacionados: {
    fluxos: [{ area: "pediatria", tema: "febre-reumatica" }],
    prescricoes: ["Amigdalite"],
    acervo: ["Amigdalite"],
  },
};

const DISURIA_ITU: Tema = {
  id: "disuria-itu",
  titulo: "Disúria e infecção urinária",
  fonte: {
    titulo: "Gupta K, et al. International Clinical Practice Guidelines for the Treatment of Acute Uncomplicated Cystitis and Pyelonephritis in Women: 2010 Update by the IDSA and ESCMID. Clin Infect Dis. 2011;52(5):e103-20.",
    url: "https://doi.org/10.1093/cid/ciq257",
    nota: "Gestante: protocolo FEBRASGO de ITU na gestação (2018), adotado no protocolo da Prefeitura de São Paulo.",
  },
  revisar: [
    "Cistite em mulher não gestante, sem febre e sem corrimento: diagnóstico clínico; urocultura não é obrigatória.",
    "Febre, calafrio, dor lombar ou Giordano positivo: pielonefrite. Nitrofurantoína e fosfomicina não servem para pielonefrite.",
    "Gestante: sempre urocultura, tratar por 7 dias e repetir a urocultura 7 dias após o fim; evitar quinolona, e SMX-TMP no 1º trimestre e no fim da gestação.",
  ],
  algoritmos: [
    {
      titulo: "Disúria no plantão",
      passos: [
        cenario("Disúria, polaciúria, urgência, dor suprapúbica"),
        avaliar("Corrimento ou prurido vaginal: pensar vulvovaginite ou IST e examinar. β-hCG se possível gestação"),
        decisao(
          "Quem é e como está?",
          ramo("Mulher não gestante, sem febre e sem dor lombar", conduta("Cistite não complicada: nitrofurantoína 100 mg 6/6 h por 5 a 7 dias ou fosfomicina 3 g dose única; quinolona não é primeira escolha")),
          ramo(
            "Febre, calafrio, dor lombar ou Giordano +",
            decisao(
              "Gravidade? (sepse, vômitos que impedem via oral, gestante, obstrução, imunossupressão)",
              ramo("Sim", conduta("Internar: urocultura e hemoculturas; ceftriaxona 1 a 2 g EV 1x/dia; USG se suspeita de obstrução ou sem melhora em 48 a 72 h")),
              ramo("Não", conduta("Pielonefrite ambulatorial: urocultura; ciprofloxacino 500 mg 12/12 h por 7 dias (se resistência local > 10%, dose inicial de ceftriaxona 1 g); reavaliar em 48 a 72 h"))
            )
          ),
          ramo("Gestante", conduta("Urocultura sempre. Cistite: nitrofurantoína 100 mg 6/6 h ou cefalexina 500 mg 6/6 h por 7 dias. Pielonefrite: internar e ceftriaxona EV")),
          ramo("Homem", conduta("ITU complicada: urocultura; tratar 7 dias se afebril; febre, dor perineal ou próstata dolorosa ao toque: prostatite, tratamento mais longo"))
        ),
      ],
    },
  ],
  oQueCai: [
    "Bacteriúria assintomática só se trata na gestante e antes de procedimento urológico.",
    "Nitrofurantoína não atinge rim nem próstata.",
    "Pielonefrite sem melhora em 48 a 72 h: imagem para obstrução ou abscesso.",
  ],
  pegadinhas: [
    "\"Nitrito negativo exclui ITU\" (Enterococcus e Staphylococcus saprophyticus não produzem nitrito).",
    "\"Tratar urina turva ou com cheiro forte em idoso sem sintomas\" (é bacteriúria assintomática).",
  ],
  relacionados: {
    fluxos: [{ area: "go", tema: "vulvovaginites" }],
    prescricoes: ["ITU simples", "Pielonefrite", "ITU em homem"],
    acervo: ["ITU"],
  },
};

const FERIMENTO_TETANO: Tema = {
  id: "ferimento-e-tetano",
  titulo: "Ferimento, sutura e tétano",
  fonte: {
    titulo: "Ministério da Saúde. Guia de Vigilância em Saúde, volume 1, 6ª ed. (2024): tétano acidental, condutas profiláticas de acordo com o tipo de ferimento e a situação vacinal.",
    url: "https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/vigilancia/guia-de-vigilancia-em-saude-volume-1-6a-edicao/view",
    nota: "SAT 5.000 UI IM ou IGHAT 250 UI IM, em local diferente da vacina.",
  },
  revisar: [
    "Risco mínimo: ferimento superficial, limpo, sem corpo estranho ou tecido desvitalizado. Alto risco: profundo ou sujo, com corpo estranho ou tecido desvitalizado, queimadura, puntiforme, por arma branca ou de fogo, mordedura, politrauma, fratura exposta.",
    "Soro (SAT 5.000 UI IM ou IGHAT 250 UI IM) só entra em alto risco com vacinação incerta ou < 3 doses, ou em imunodeprimido, desnutrido grave ou idoso. IGHAT no lugar do SAT em imunodeprimido ou se reação prévia a soro heterólogo.",
    "Vacina: dT a partir dos 7 anos; dTpa na gestante. Antibiótico não substitui limpeza, desbridamento e imunização.",
  ],
  algoritmos: [
    {
      titulo: "Profilaxia do tétano (Ministério da Saúde)",
      passos: [
        cenario("Ferimento: lavar com SF 0,9%, remover corpo estranho e desbridar tecido desvitalizado"),
        decisao(
          "História vacinal contra tétano",
          ramo("Incerta ou < 3 doses", conduta("Vacinar (dT) e aprazar as doses para completar o esquema; SAT ou IGHAT se ferimento de alto risco")),
          ramo("≥ 3 doses, última há < 5 anos", conduta("Nem vacina nem soro, qualquer ferimento")),
          ramo("≥ 3 doses, última há 5 a 10 anos", conduta("Risco mínimo: nada. Alto risco: 1 reforço de dT; soro só se imunodeprimido, desnutrido grave ou idoso")),
          ramo("≥ 3 doses, última há ≥ 10 anos", conduta("1 reforço de dT. Alto risco: soro se imunodeprimido, desnutrido grave, idoso ou se os cuidados com a ferida não forem adequados"))
        ),
      ],
    },
    {
      titulo: "Fechar ou não fechar",
      passos: [
        cenario("Laceração: hemostasia, exploração (tendão, nervo, corpo estranho) e teste de sensibilidade e força distal"),
        decisao(
          "Tipo de ferida",
          ramo("Limpa e recente", conduta("Irrigar com SF, anestesia local (lidocaína 1 a 2%, até 4,5 mg/kg sem vasoconstritor) e sutura primária")),
          ramo("Contaminada ou sinais de infecção", conduta("Limpeza exaustiva e desbridamento; fechar só se ficar limpa, senão deixar aberta e reavaliar em 48 a 72 h")),
          ramo("Mordedura", conduta("Em geral não suturar (mão nunca); face pode ser aproximada com pontos isolados; ver tema Mordedura e raiva")),
          ramo("Lesão de tendão, nervo, vaso ou articulação", conduta("Encaminhar para cirurgia (ortopedia, plástica ou vascular)"))
        ),
      ],
    },
  ],
  quadros: [
    {
      titulo: "Retirada de pontos (referência)",
      colunas: ["Local", "Dias"],
      linhas: [
        ["Face", "3 a 5"],
        ["Couro cabeludo", "7 a 10"],
        ["Tronco e membros", "10 a 14"],
        ["Sobre articulação ou área de tensão", "14 ou mais"],
      ],
    },
  ],
  oQueCai: [
    "Última dose há menos de 5 anos: nada, mesmo em ferimento de alto risco.",
    "Ferimento grave antecipa o reforço para 5 anos da última dose.",
    "Vacina e soro no mesmo dia, em locais diferentes.",
  ],
  pegadinhas: [
    "\"Ferimento sujo em vacinado há 12 anos precisa de soro\" (só reforço, salvo imunodeprimido, desnutrido grave, idoso ou cuidado inadequado com a ferida).",
    "\"Ferrugem é o que transmite tétano\" (o risco é a contaminação e o tecido desvitalizado, não a ferrugem).",
  ],
  relacionados: {
    fluxos: [{ area: "plantao", tema: "mordedura-e-raiva" }],
    prescricoes: ["Suturas"],
    acervo: ["Sutura"],
  },
};

const MORDEDURA_RAIVA: Tema = {
  id: "mordedura-e-raiva",
  titulo: "Mordedura e profilaxia da raiva",
  fonte: {
    titulo: "Prefeitura de São Paulo (SMS/COVISA). Raiva humana: protocolo de atendimento em casos de acidentes com animais potencialmente transmissores de raiva, atualizado em novembro de 2022, conforme as normas do Ministério da Saúde.",
    url: "https://www.prefeitura.sp.gov.br/cidade/secretarias/upload/saude/protocolo_atendimento_raiva_humana_11_2022.pdf",
    nota: "Todo atendimento antirrábico é notificado no SINAN (ficha de atendimento antirrábico humano).",
  },
  revisar: [
    "Lavar imediatamente com água corrente e sabão por pelo menos 15 minutos; depois antisséptico (PVPI, clorexidina ou álcool iodado) uma única vez.",
    "Cão ou gato sadio que pode ser observado: observar 10 dias, sem vacina, mesmo em acidente grave. Morcego e silvestres (sagui, macaco, raposa, gambá, quati), mesmo domiciliados: sempre soro + vacina.",
    "Rato, camundongo, hamster, porquinho-da-índia e coelho não transmitem raiva: sem profilaxia.",
  ],
  algoritmos: [
    {
      titulo: "Acidente com animal",
      passos: [
        cenario("Mordedura, arranhadura ou lambedura por mamífero"),
        conduta("Lavar com água e sabão por 15 min; avaliar o tétano (tema Ferimento e tétano); notificar no SINAN"),
        avaliar("Classificar o acidente em leve ou grave (quadro abaixo)"),
        decisao(
          "Animal agressor",
          ramo("Cão ou gato sadio e observável", conduta("Observar o animal por 10 dias, sem profilaxia. Se adoecer, morrer ou sumir: iniciar conforme a gravidade")),
          ramo(
            "Cão ou gato desaparecido, morto ou com sinais de raiva",
            decisao(
              "Acidente",
              ramo("Leve", conduta("Vacina: 4 doses (dias 0, 3, 7 e 14)")),
              ramo("Grave", conduta("Soro + vacina 4 doses"))
            )
          ),
          ramo("Morcego ou silvestre, mesmo domiciliado", conduta("Sempre soro + vacina 4 doses, qualquer gravidade")),
          ramo("Herbívoro de produção (boi, cavalo, cabra, porco)", conduta("Leve: vacina 4 doses. Grave: soro + vacina 4 doses")),
          ramo("Roedor urbano ou coelho", conduta("Sem profilaxia antirrábica"))
        ),
      ],
    },
  ],
  quadros: [
    {
      titulo: "Acidente leve x grave",
      colunas: ["Critério", "Leve", "Grave"],
      linhas: [
        ["Local", "Tronco e membros (exceto mãos, polpas digitais e planta dos pés)", "Cabeça, face, pescoço, mãos, polpas digitais, planta dos pés"],
        ["Profundidade", "Superficial, sem sangramento", "Profundo (com sangramento) ou puntiforme"],
        ["Extensão", "Único e pouco extenso", "Múltiplo ou extenso"],
        ["Lambedura", "Pele com lesão superficial", "Mucosa, ou pele com lesão grave (pele íntegra não é risco)"],
      ],
    },
    {
      titulo: "Vacina e soro",
      colunas: ["Item", "Como fazer"],
      linhas: [
        ["Vacina IM", "0,5 ou 1 mL (conforme o fabricante) nos dias 0, 3, 7 e 14; deltoide (vasto lateral em < 2 anos); nunca no glúteo"],
        ["Vacina intradérmica", "0,1 mL em 2 sítios (0,2 mL) nos dias 0, 3, 7 e 14; não usar em imunodeprimido ou em uso de cloroquina"],
        ["Soro", "SAR 40 UI/kg ou IGHAR 20 UI/kg; infiltrar todo (ou o máximo) na lesão e o restante IM; até o 7º dia após a 1ª dose da vacina; observar 2 h após o SAR"],
        ["Reexposição", "Esquema completo há ≤ 90 dias: nada. Há > 90 dias: 2 doses (dias 0 e 3), sem soro. Imunodeprimido: sempre soro + vacina"],
        ["Faltoso", "Não reiniciar: aplicar no dia em que comparecer e manter os intervalos"],
      ],
    },
  ],
  oQueCai: [
    "Morcego: sempre soro + vacina.",
    "Cão ou gato observável: observar 10 dias, mesmo em acidente grave.",
    "Soro só até o 7º dia após a 1ª dose da vacina.",
  ],
  pegadinhas: [
    "\"Animal vacinado dispensa a profilaxia\" (o histórico vacinal do animal não basta).",
    "\"Suturar a mordedura como qualquer corte\" (em geral não suturar; se necessário, pontos isolados, e o soro infiltrado 30 a 60 min antes).",
  ],
  relacionados: {
    fluxos: [{ area: "plantao", tema: "ferimento-e-tetano" }],
    prescricoes: ["Profilaxia raiva"],
    acervo: ["Raiva"],
  },
};

/* ------------------------------------------------------- Segurança legal */

const RECEITA_ATESTADO: Tema = {
  id: "receita-e-atestado",
  titulo: "Receita e atestado",
  fonte: {
    titulo: "Resolução CFM nº 1.658/2002 (atestado médico, alterada pela 1.851/2008); Código de Ética Médica; Portaria SVS/MS nº 344/1998 (controle especial).",
    url: CFM(2002, 1658),
  },
  revisar: [
    "Atestado só com o diagnóstico (ou CID) se o paciente autorizar expressamente; a concordância deve constar no atestado.",
    "Atestado precisa de: tempo de dispensa, dados legíveis, assinatura e CRM; registrar no prontuário o que foi examinado.",
    "É vedado emitir documento médico sem ter praticado o ato que o justifique.",
  ],
  quadros: [
    {
      titulo: "Atestado médico (Res. CFM 1.658/2002)",
      colunas: ["Item", "Regra"],
      linhas: [
        ["Tempo de afastamento", "Especificar o tempo de dispensa necessário à recuperação"],
        ["Diagnóstico ou CID", "Só quando expressamente autorizado pelo paciente (ou por justa causa ou dever legal); a concordância vai escrita no atestado"],
        ["Identificação", "Dados legíveis; assinatura e carimbo ou número do CRM; dados de identidade do paciente"],
        ["Prontuário", "Registrar os exames e o tratamento que justificaram o atestado"],
        ["Para perícia", "Se pedido para perícia: diagnóstico, exames, conduta, prognóstico e tempo provável de repouso"],
        ["Acompanhante", "Para quem acompanha, usar declaração de comparecimento, não atestado de doença"],
      ],
    },
    {
      titulo: "Tipos de receita",
      colunas: ["Medicamento", "Documento", "Validade"],
      linhas: [
        ["Comum", "Receita simples: nome do paciente, medicamento, posologia, data, assinatura e CRM, letra legível", "Conforme o tratamento"],
        ["Antimicrobiano", "Receita em 2 vias (uma fica retida na farmácia)", "10 dias"],
        ["Controle especial (lista C1: antidepressivos, anticonvulsivantes, antipsicóticos)", "Receita de controle especial em 2 vias", "30 dias"],
        ["Psicotrópicos (lista B: benzodiazepínicos)", "Notificação de receita B (azul)", "30 dias"],
        ["Entorpecentes (lista A: morfina, metadona, oxicodona)", "Notificação de receita A (amarela)", "30 dias"],
      ],
    },
  ],
  oQueCai: [
    "CID no atestado só com autorização expressa do paciente.",
    "Antimicrobiano: 2 vias, validade de 10 dias.",
    "Benzodiazepínico: notificação B (azul).",
  ],
  pegadinhas: [
    "\"Colocar o CID por padrão no atestado\" (precisa de autorização do paciente).",
    "\"Atestado para o acompanhante\" (é declaração de comparecimento).",
  ],
  relacionados: { prescricoes: ["Contraindicado"] },
};

const RETORNO_ALTA: Tema = {
  id: "retorno-e-alta-segura",
  titulo: "Alta segura e orientação de retorno",
  fonte: {
    titulo: "Resolução CFM nº 2.077/2014 (serviços de urgência e emergência) e nº 2.232/2019 (recusa terapêutica).",
    url: CFM(2014, 2077),
  },
  revisar: [
    "Orientação de retorno é parte da prescrição: sinais de alarme específicos da doença, por escrito.",
    "O paciente pode ficar no máximo 24 horas no pronto-socorro: depois disso, alta, internação ou transferência.",
    "Adulto capaz pode recusar tratamento; em iminente perigo de morte, o médico adota as medidas para preservar a vida.",
  ],
  algoritmos: [
    {
      titulo: "Antes de dar alta",
      passos: [
        cenario("Paciente com conduta definida no pronto atendimento"),
        avaliar("Sinais vitais de alta registrados; dor controlada; aceita via oral; deambula; diagnóstico e plano claros"),
        decisao(
          "Condição para seguir em casa?",
          ramo(
            "Sim",
            conduta("Explicar o diagnóstico, a receita e os sinais de alarme; pedir que o paciente repita (teach-back); entregar por escrito"),
            conduta("Combinar reavaliação (prazo e local) e registrar tudo no prontuário")
          ),
          ramo("Não", conduta("Observação (até 24 h), internação ou transferência"))
        ),
        decisao(
          "Paciente recusa a conduta ou pede alta?",
          ramo("Adulto capaz, sem risco iminente", conduta("Respeitar, informar riscos e consequências, oferecer alternativa, registrar a recusa e as orientações; deixar a porta aberta para retorno")),
          ramo("Risco iminente de morte, menor ou incapaz em risco relevante", conduta("Adotar as medidas necessárias para preservar a vida; registrar a justificativa"))
        ),
      ],
    },
  ],
  quadros: [
    {
      titulo: "Exemplos de sinais de retorno",
      colunas: ["Situação", "Retornar se"],
      linhas: [
        ["Dengue grupo A", "Dor abdominal intensa, vômitos persistentes, sangramento, tontura, sonolência; e no dia em que a febre passar"],
        ["Dor abdominal inespecífica", "Dor que localiza ou piora, febre, vômitos que não param, distensão"],
        ["Trauma craniano leve", "Vômitos repetidos, sonolência, confusão, cefaleia que piora, convulsão"],
        ["Celulite", "Febre, bolhas, área arroxeada, piora apesar do antibiótico em 48 h"],
      ],
    },
  ],
  oQueCai: ["Permanência máxima no PS: 24 h.", "Recusa terapêutica: direito do adulto capaz, exceto em perigo iminente de morte."],
  pegadinhas: ["\"Orientação verbal basta\" (sem registro, para efeitos legais, não foi feita)."],
};

const REFERENCIAR: Tema = {
  id: "referenciar-e-transferir",
  titulo: "Referenciar e transferir",
  fonte: {
    titulo: "Resolução CFM nº 1.672/2003 (transporte inter-hospitalar).",
    url: CFM(2003, 1672),
  },
  revisar: [
    "Estabilizar antes de transferir e combinar com o médico que vai receber: só remover com a concordância dele.",
    "A responsabilidade é do médico que transfere até o paciente ser recebido pelo médico receptor.",
    "Paciente grave vai em ambulância de suporte avançado, com médico.",
  ],
  algoritmos: [
    {
      titulo: "Transferência inter-hospitalar",
      passos: [
        cenario("Paciente que precisa de recurso que o serviço não tem"),
        conduta("Estabilizar: via aérea, ventilação, hemodinâmica e medidas urgentes específicas"),
        conduta("Solicitar a vaga pela regulação e falar com o médico receptor ou diretor técnico do destino; registrar nome e horário"),
        conduta("Relatório completo, legível, assinado e com CRM, que acompanha o paciente (o receptor também assina)"),
        conduta("Consentimento escrito do paciente ou responsável (dispensável em risco de morte sem responsável localizável, documentando no prontuário)"),
        decisao(
          "Paciente grave ou de risco?",
          ramo("Sim", conduta("Ambulância de suporte avançado com médico, enfermagem e motorista")),
          ramo("Não", conduta("Transporte compatível com o quadro"))
        ),
        atencao("Registrar no prontuário de origem todas as ocorrências da transferência"),
      ],
    },
  ],
  oQueCai: [
    "Contato prévio e concordância do médico receptor.",
    "Responsabilidade do médico transferente até o recebimento.",
    "Relatório assinado acompanha o paciente.",
  ],
  pegadinhas: ["\"Mandar o paciente com encaminhamento para procurar outro hospital\" (paciente grave não pode ser transferido sem vaga e contato prévio)."],
};

const DOCUMENTAR: Tema = {
  id: "documentar-prontuario",
  titulo: "Documentar para se proteger",
  fonte: {
    titulo: "Resolução CFM nº 1.638/2002 (prontuário médico).",
    url: CFM(2002, 1638),
  },
  revisar: [
    "O que não está escrito, para efeitos legais, não foi feito.",
    "Toda evolução com data e hora, assinatura e CRM; letra legível no papel.",
    "Na emergência sem história possível, registrar relato completo de tudo o que foi feito.",
  ],
  quadros: [
    {
      titulo: "O que o prontuário precisa ter (Res. CFM 1.638/2002)",
      colunas: ["Item", "Conteúdo"],
      linhas: [
        ["Identificação", "Nome completo, data de nascimento, sexo, nome da mãe, naturalidade, endereço"],
        ["Atendimento", "Anamnese, exame físico, exames solicitados e resultados, hipóteses, diagnóstico e tratamento"],
        ["Evolução", "Diária, com data e hora, procedimentos realizados e quem os fez"],
        ["Identificação do médico", "Letra legível, assinatura e CRM (assinatura eletrônica no prontuário digital)"],
        ["Emergência", "Sem história possível: relato completo dos procedimentos realizados"],
      ],
    },
    {
      titulo: "O que mais protege no plantão",
      colunas: ["Registrar", "Por quê"],
      linhas: [
        ["Horários (chegada, avaliação, medicação, reavaliação)", "Mostram a agilidade do atendimento"],
        ["Sinais vitais na alta", "Mostram que o paciente saiu estável"],
        ["Orientações e sinais de retorno", "Mostram que o paciente foi informado"],
        ["Recusas e alta a pedido", "Com riscos explicados e alternativas oferecidas"],
        ["Com quem falou", "Especialista, regulação, médico receptor, familiar (nome e horário)"],
      ],
    },
  ],
  oQueCai: ["Data, hora, assinatura e CRM em toda evolução.", "Prontuário guardado por no mínimo 20 anos."],
  pegadinhas: ["\"Corrigir apagando o que foi escrito\" (não: riscar com um traço e registrar a correção com data)."],
};

const COMUNICAR_OBITO: Tema = {
  id: "comunicar-obito",
  titulo: "Comunicar óbito e declaração de óbito",
  fonte: {
    titulo: "Resolução CFM nº 1.779/2005 (declaração de óbito); protocolo SPIKES para más notícias.",
    url: CFM(2005, 1779),
  },
  revisar: [
    "Usar as palavras “morreu” ou “faleceu”: eufemismos confundem a família.",
    "Morte violenta ou suspeita (trauma, envenenamento, suicídio, acidente): a declaração de óbito é do IML, não do plantonista.",
    "Morte natural sem assistência médica: SVO, onde houver.",
  ],
  algoritmos: [
    {
      titulo: "Comunicar a família (SPIKES)",
      passos: [
        cenario("Óbito no plantão"),
        conduta("S — Setting: local reservado, sentado, celular no silencioso, de preferência com outro profissional"),
        conduta("P — Percepção: perguntar o que a família já sabe"),
        conduta("I — Convite: avisar que trará uma notícia difícil"),
        conduta("K — Conhecimento: dizer de forma simples e direta que a pessoa morreu"),
        conduta("E — Emoções: acolher, dar tempo, silêncio, oferecer água e apoio"),
        conduta("S — Síntese: explicar os próximos passos (declaração de óbito, liberação do corpo, IML ou SVO se for o caso)"),
      ],
    },
    {
      titulo: "Quem emite a declaração de óbito",
      passos: [
        cenario("Constatado o óbito"),
        decisao(
          "Causa",
          ramo("Morte violenta ou não natural (inclusive suspeita)", conduta("Declaração de óbito obrigatoriamente pelo IML; registrar e comunicar")),
          ramo("Morte natural com assistência médica", conduta("Médico que assistia o paciente, o substituto ou o plantonista")),
          ramo("Morte natural sem assistência médica", conduta("SVO onde existir; sem SVO, médico do serviço público ou, na falta, qualquer médico da localidade"))
        ),
      ],
    },
  ],
  oQueCai: ["Morte violenta: IML.", "Natural sem assistência: SVO.", "SPIKES para comunicar."],
  pegadinhas: ["\"Plantonista emite DO de vítima de trauma porque acompanhou o atendimento\" (morte violenta é sempre do IML)."],
  relacionados: { fluxos: [{ area: "preventiva", tema: "declaracao-obito" }] },
};

export const PLANTAO: AreaFluxos = {
  id: "plantao",
  nome: "Plantão de porta",
  temas: [
    DOR_TORACICA,
    REBAIXAMENTO,
    ABDOME_AGUDO,
    CHOQUE,
    CONVULSAO,
    INTOXICACAO,
    GESTANTE_CRITICA,
    DEFICIT_FOCAL,
    CRISE_HIPERTENSIVA,
    SINUSITE,
    TOSSE,
    LOMBALGIA,
    DOR_NO_CORPO,
    INTOXICACAO_ALIMENTAR,
    CONJUNTIVITE,
    FEBRE,
    LESAO_PELE,
    DOR_DE_GARGANTA,
    DISURIA_ITU,
    FERIMENTO_TETANO,
    MORDEDURA_RAIVA,
    RECEITA_ATESTADO,
    RETORNO_ALTA,
    REFERENCIAR,
    DOCUMENTAR,
    COMUNICAR_OBITO,
  ].map((tema) => ({ ...tema, ...PLANTAO_CASOS[tema.id] })),
  regrasRelampago: [
    { tema: "Dor torácica", texto: "ECG em 10 minutos. Pensar nas 5 que matam: SCA, dissecção, TEP, pneumotórax hipertensivo e tamponamento." },
    { tema: "Rebaixamento", texto: "Glicemia capilar primeiro; tiamina antes da glicose no etilista; Glasgow ≤ 8 = via aérea definitiva." },
    { tema: "Abdome agudo", texto: "β-hCG em toda mulher fértil; analgesia não mascara; dor desproporcional ao exame = isquemia mesentérica." },
    { tema: "Choque", texto: "Noradrenalina alvo PAM ≥ 65. Anafilaxia: adrenalina 0,5 mg IM primeiro." },
    { tema: "Convulsão", texto: "Crise > 5 min = estado de mal. Diazepam 10 mg EV ou midazolam 10 mg IM; depois fenitoína 20 mg/kg (até 50 mg/min)." },
    { tema: "Intoxicação", texto: "Disque-Intoxicação 0800 722 6001. Carvão ativado 1 g/kg até 1 h. Colinérgico: atropina até secar secreções." },
    { tema: "Gestante crítica", texto: "Zuspan: 4 g EV + 1 g/h. Antídoto: gluconato de cálcio. HPP: ácido tranexâmico 1 g até 3 h." },
    { tema: "Crise hipertensiva", texto: "Emergência = lesão aguda de órgão-alvo. Sem lesão: via oral e seguimento. Nifedipino SL nunca." },
    { tema: "Febre", texto: "Quimioterapia recente + febre = neutropenia febril: cefepime em até 1 h." },
    { tema: "Garganta", texto: "Centor/McIsaac 0 a 1: viral, sem antibiótico. Estreptococo: amoxicilina 10 dias ou penicilina benzatina 1.200.000 UI (≥ 27 kg)." },
    { tema: "ITU", texto: "Cistite: nitrofurantoína ou fosfomicina 3 g. Febre ou dor lombar = pielonefrite: nitrofurantoína não serve." },
    { tema: "Tétano", texto: "Última dose há < 5 anos: nada. Alto risco com esquema incerto ou < 3 doses: vacina + SAT 5.000 UI ou IGHAT 250 UI." },
    { tema: "Raiva", texto: "Cão ou gato observável: observar 10 dias. Morcego: sempre soro + vacina (dias 0, 3, 7 e 14)." },
    { tema: "Atestado", texto: "CID só com autorização expressa do paciente, escrita no atestado (Res. CFM 1.658/2002)." },
    { tema: "Pronto-socorro", texto: "Permanência máxima de 24 h no PS (Res. CFM 2.077/2014); classificação de risco obrigatória." },
    { tema: "Transferência", texto: "Estabilizar, falar com o médico receptor e mandar relatório assinado; a responsabilidade é de quem transfere até o recebimento (Res. CFM 1.672/2003)." },
    { tema: "Óbito", texto: "Morte violenta ou suspeita: DO pelo IML. Natural sem assistência: SVO (Res. CFM 1.779/2005)." },
  ],
};
