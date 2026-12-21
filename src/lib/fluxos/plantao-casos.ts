import type { CasoExemplo, EtapaAtendimento } from "./tipos.ts";

/* Passo a passo do atendimento e caso resolvido de cada tema do Plantão de
   porta. Doses de adulto; conferir peso, função renal, alergias e protocolo
   local. Casos fictícios, escritos para o Resibook. */

type Extra = { passoAPasso: EtapaAtendimento[]; caso: CasoExemplo };

export const PLANTAO_CASOS: Record<string, Extra> = {
  "dor-toracica": {
    passoAPasso: [
      { etapa: "Chegada", texto: "Dor torácica vai direto para ECG: até 10 minutos da chegada. Instável (hipotensão, dispneia, sudorese, confusão) vai para a sala vermelha." },
      { etapa: "Monitorizar", texto: "Monitor cardíaco, oximetria, acesso venoso, sinais vitais nos dois braços. O2 só se SpO2 < 90%." },
      { etapa: "História dirigida", texto: "Início (súbito × progressivo), tipo (aperto, rasgando, pleurítica), irradiação, duração, fatores de piora, sintomas associados (dispneia, síncope, sudorese), fatores de risco, uso de cocaína ou sildenafil." },
      { etapa: "Exame", texto: "PA nos dois braços, pulsos, ausculta (sopro novo, atrito, MV assimétrico), jugular, edema de membro inferior, dor à palpação." },
      { etapa: "Exames", texto: "ECG seriado, troponina (0 e 1 a 2 h, conforme o kit), hemograma, eletrólitos, função renal; RX de tórax; POCUS se instável; dímero-D só se baixa probabilidade de TEP." },
      { etapa: "Decidir", texto: "Supra de ST: reperfusão. Sem supra: excluir dissecção, TEP, pneumotórax e tamponamento; depois estratificar com HEART e troponina seriada." },
      { etapa: "Tratar", texto: "SCA: AAS mastigado, segundo antiagregante conforme a estratégia, anticoagulação, estatina. Nitrato se dor e sem contraindicação (PAS < 90, IAM de VD, sildenafil)." },
      { etapa: "Destino e registro", texto: "Alta só com HEART ≤ 3 e troponinas negativas, com retorno combinado. Registrar horário do ECG, das troponinas e de cada contato com hemodinâmica ou especialista." },
    ],
    caso: {
      titulo: "IAM com supra de parede inferior",
      historia: "Homem, 58 anos, hipertenso, diabético e tabagista. Dor retroesternal em aperto há 40 minutos, irradiada para o braço esquerdo, com sudorese. PA 150/90 mmHg, FC 98 bpm, SpO2 96%. ECG aos 6 minutos da chegada: supradesnível de ST em DII, DIII e aVF.",
      raciocinio: [
        "IAM com supra de ST de parede inferior: reperfusão é prioridade.",
        "Parede inferior: fazer V3R e V4R. Se houver IAM de VD, evitar nitrato e morfina (dependem de pré-carga).",
        "Hemodinâmica disponível em até 90 minutos: angioplastia primária. Se não houver em até 120 minutos, fibrinolítico em até 30 minutos.",
      ],
      prescricao: `USO ORAL

1) AAS 100 mg — 3 comprimidos
Mastigar 3 comprimidos agora (300 mg).

2) Ticagrelor 90 mg — 2 comprimidos
Tomar 2 comprimidos agora (180 mg), se angioplastia primária.

3) Atorvastatina 80 mg — 1 comprimido
Tomar 1 comprimido agora.

USO ENDOVENOSO

4) Heparina não fracionada
Conforme o protocolo da hemodinâmica.

Monitorização cardíaca contínua e oximetria.
O2 por cateter nasal apenas se SpO2 < 90%.
Jejum. Acesso venoso calibroso.`,
      registro: `14h02 — Chegada. Dor torácica típica há 40 min. ECG realizado às 14h08: supra de ST em DII, DIII e aVF (V3R/V4R sem supra).
PA 150/90 mmHg nos dois braços, FC 98 bpm, SpO2 96% em ar ambiente. Ausculta sem sopros, sem congestão.
HD: IAM com supra de ST de parede inferior, Killip I.
Conduta: AAS 300 mg e ticagrelor 180 mg VO às 14h12. Hemodinâmica acionada às 14h10 (Dr. ___), paciente encaminhado à sala às 14h35.
Paciente e esposa informados do diagnóstico e do procedimento.`,
    },
  },

  "rebaixamento-consciencia": {
    passoAPasso: [
      { etapa: "Chegada", texto: "Sala vermelha. ABCDE: via aérea pérvia? Respira? Pulso e PA? Glicemia capilar já no primeiro minuto." },
      { etapa: "Corrigir o reversível", texto: "Glicemia < 70: glicose 50% EV (tiamina antes se etilista ou desnutrido); sem acesso, glucagon 1 mg IM. Miose e bradipneia: naloxona. Hipóxia: O2." },
      { etapa: "Proteger a via aérea", texto: "Glasgow ≤ 8, vômitos sem proteção ou hipoventilação: intubação orotraqueal." },
      { etapa: "História com quem trouxe", texto: "Como foi encontrado, há quanto tempo, medicações e cartelas por perto, álcool e drogas, trauma, febre, convulsão, doenças prévias (DM, cirrose, renal, epilepsia)." },
      { etapa: "Exame", texto: "Glasgow, pupilas (tamanho, simetria, reflexo), sinais meníngeos, déficit focal, sinais de trauma, hálito, temperatura, estigmas de hepatopatia." },
      { etapa: "Exames", texto: "Gasometria, Na, K, Ca, Mg, ureia, creatinina, função hepática, amônia (se hepatopata), hemograma, ECG, toxicológico; TC de crânio sem contraste." },
      { etapa: "Tratar a causa", texto: "Meningite: ceftriaxona e dexametasona sem esperar a TC. Convulsão: protocolo de estado de mal. Distúrbio eletrolítico: corrigir com velocidade segura." },
      { etapa: "Registro", texto: "Glasgow e pupilas com horário, cada medicação feita, resposta, e quem forneceu a história." },
    ],
    caso: {
      titulo: "Hipoglicemia por sulfonilureia",
      historia: "Mulher, 72 anos, diabética, em uso de glibenclamida. Encontrada sonolenta pela filha. Glasgow 10, sem déficit focal. Glicemia capilar 38 mg/dL.",
      raciocinio: [
        "Hipoglicemia é a causa mais rápida de corrigir: glicose antes de qualquer exame.",
        "Sulfonilureia (glibenclamida) causa hipoglicemia prolongada e recorrente: não dar alta assim que acordar.",
        "Observar com glicemia capilar de 1/1 h e soro glicosado por pelo menos 24 h; suspender a glibenclamida.",
        "Hipoglicemia que volta apesar do soro glicosado: octreotida, que bloqueia a liberação de insulina estimulada pela sulfonilureia.",
      ],
      prescricao: `USO ENDOVENOSO

1) Glicose 50% — 50 mL
Fazer 50 mL EV agora. Repetir glicemia capilar em 15 minutos.

2) Soro glicosado 10% — 500 mL
Correr a 60 mL/h, ajustando pela glicemia.

CUIDADOS

Glicemia capilar de 1/1 hora (se < 70 mg/dL, repetir glicose 50% 40 mL EV e avisar o médico).
Dieta via oral assim que estiver alerta.
Suspender glibenclamida (não reintroduzir: sulfonilureia de ação longa é inapropriada no idoso).

SE HIPOGLICEMIA RECORRENTE APESAR DO SORO GLICOSADO:

3) Octreotida 0,1 mg/mL — 1 ampola
Aplicar 0,5 mL (50 mcg) SC de 12/12 horas.`,
      registro: `Paciente trazida pela filha, encontrada sonolenta há cerca de 1 h. DM2 em uso de glibenclamida 5 mg 2x/dia.
Glasgow 10 (AO 3, V 3, M 4), pupilas isocóricas e fotorreagentes, sem déficit focal, sem sinais meníngeos.
Glicemia capilar 38 mg/dL às 09h05. Glicose 50% 50 mL EV às 09h07. Às 09h20: Glasgow 15, glicemia 142 mg/dL.
HD: hipoglicemia grave por sulfonilureia.
Conduta: observação com SG 10% e glicemia de 1/1 h; suspensa glibenclamida; reavaliar esquema de DM antes da alta.`,
    },
  },

  "abdome-agudo-porta": {
    passoAPasso: [
      { etapa: "Triagem", texto: "Instável ou com dor intensa: sala de emergência. Analgesia não espera exame." },
      { etapa: "História", texto: "Onde começou e para onde foi, tipo (cólica × contínua), início (súbito × progressivo), vômitos, febre, hábito intestinal, última menstruação, cirurgias prévias, uso de AINE ou anticoagulante." },
      { etapa: "Exame", texto: "Sinais vitais; inspeção (distensão, cicatrizes, hérnias); ausculta; palpação começando longe da dor; sinais de peritonite (Blumberg, defesa); toque retal e exame ginecológico quando indicados; genitais no homem." },
      { etapa: "Exames", texto: "Hemograma, PCR, lipase, eletrólitos, ureia, creatinina, EAS; β-hCG em toda mulher fértil; lactato se grave; ECG em idoso com dor alta." },
      { etapa: "Imagem", texto: "USG (vesícula, pelve, gestante, criança) ou TC de abdome (idoso, dúvida diagnóstica); RX de tórax em pé se suspeita de perfuração." },
      { etapa: "Conduta inicial", texto: "Jejum, hidratação venosa, analgesia (dipirona e, se necessário, morfina), antiemético; sonda nasogástrica se obstrução com vômitos." },
      { etapa: "Destino", texto: "Cirurgia geral se peritonite, obstrução, perfuração ou isquemia. Alta só com dor controlada, exame benigno e retorno orientado por escrito." },
    ],
    caso: {
      titulo: "Apendicite aguda",
      historia: "Homem, 24 anos. Dor periumbilical há 18 h que migrou para a fossa ilíaca direita, com anorexia e náusea. Temperatura 37,9 °C. Dor à descompressão em fossa ilíaca direita. Leucócitos 14.000, PCR 60 mg/L.",
      raciocinio: [
        "Dor migratória + anorexia + febre + descompressão dolorosa + leucocitose: escore de Alvarado alto.",
        "Quadro clássico em homem jovem: pode ir à cirurgia sem TC; imagem se dúvida.",
        "Analgesia e antibiótico já no pronto-socorro; acionar a cirurgia geral.",
      ],
      prescricao: `JEJUM ABSOLUTO

USO ENDOVENOSO

1) Ringer lactato — 1.000 mL
Correr em 2 horas.

2) Dipirona 1 g/2 mL — 1 ampola
Fazer 1 g EV agora e de 6/6 horas.

3) Morfina 10 mg/mL — 1 ampola
Diluir 1 mL em 9 mL de SF 0,9% (1 mg/mL). Fazer 3 mL EV se dor forte, até de 4/4 horas.

4) Ondansetrona 4 mg/2 mL — 1 ampola
Fazer 4 mg EV se náusea ou vômitos, até de 8/8 horas.

5) Ceftriaxona 1 g — 2 frascos
Fazer 2 g EV agora, 1 vez ao dia.

6) Metronidazol 500 mg/100 mL — 1 bolsa
Fazer EV de 8/8 horas.`,
      registro: `Dor abdominal há 18 h, iniciada em região periumbilical, migrou para FID; anorexia e náusea. Sem alteração do hábito intestinal.
T 37,9 °C, FC 96 bpm, PA 128/78 mmHg. Abdome plano, dor à palpação de FID com Blumberg positivo, sem massa.
Leucócitos 14.000 com desvio, PCR 60 mg/L, EAS normal.
HD: apendicite aguda (Alvarado 8).
Conduta: jejum, hidratação, analgesia, antibiótico. Avaliação da cirurgia geral solicitada às 16h20 (Dr. ___).`,
    },
  },

  "hipotensao-choque": {
    passoAPasso: [
      { etapa: "Reconhecer", texto: "PAS < 90, PAM < 65, índice de choque (FC/PAS) > 1, pele fria, enchimento capilar > 3 s, confusão, oligúria ou lactato alto." },
      { etapa: "Sala vermelha", texto: "O2, monitor, 2 acessos calibrosos, coletar exames na punção (lactato, gasometria, hemograma, eletrólitos, função renal, hemoculturas se febre)." },
      { etapa: "POCUS", texto: "Coração (contratilidade, VD dilatado, derrame), VCI, pulmões (B-linhas, pneumotórax), abdome (líquido livre), aorta." },
      { etapa: "Classificar", texto: "Hipovolêmico, distributivo, cardiogênico ou obstrutivo. O tipo muda o tratamento." },
      { etapa: "Volume com critério", texto: "Bolus de 500 mL de cristaloide e reavaliar; na sepse, 30 mL/kg. Parar se congestão (B-linhas, piora da SpO2)." },
      { etapa: "Vasopressor", texto: "PAM < 65 apesar do volume: noradrenalina (pode começar em veia periférica calibrosa). Cardiogênico: associar dobutamina." },
      { etapa: "Tratar a causa", texto: "Antibiótico na 1ª hora (sepse), adrenalina IM (anafilaxia), hemostasia e transfusão (hemorragia), desobstrução (TEP, tamponamento, pneumotórax)." },
      { etapa: "Reavaliar e registrar", texto: "PA, FC, diurese e lactato a cada intervenção, com horário. Vaga de UTI." },
    ],
    caso: {
      titulo: "Choque séptico de foco urinário",
      historia: "Mulher, 66 anos, 70 kg. Febre e disúria há 3 dias, hoje confusa. PA 82/48 mmHg, FC 118 bpm, FR 26 irpm, T 38,8 °C. Lactato 4,8 mmol/L. POCUS: VCI colabada, coração hiperdinâmico.",
      raciocinio: [
        "Sepse com hipotensão e lactato ≥ 4: pacote da 1ª hora completo.",
        "30 mL/kg de cristaloide = 2.100 mL, com reavaliação a cada 500 mL.",
        "Se PAM < 65 após o volume, noradrenalina: o quadro vira choque séptico.",
      ],
      prescricao: `USO ENDOVENOSO

1) Ringer lactato — 2.000 mL
Fazer 500 mL em bolus e reavaliar; repetir até 2.100 mL (30 mL/kg) se sem congestão.

2) Ceftriaxona 1 g — 2 frascos
Fazer 2 g EV agora (após hemoculturas), 1 vez ao dia.

3) Noradrenalina 4 mg/4 mL — 4 ampolas
Diluir 4 ampolas em 234 mL de SG 5% (64 mcg/mL). Iniciar 0,1 mcg/kg/min em bomba (70 kg ≈ 6,5 mL/h) e titular para PAM ≥ 65 mmHg.

4) Paracetamol 750 mg — 1 comprimido (VO ou por sonda)
Dar 1 comprimido se T ≥ 37,8 °C, até de 6/6 horas. Evitar dipirona EV enquanto hipotensa (pode piorar a hipotensão).

CUIDADOS

Internação recente, antibiótico nos últimos 90 dias ou colonização conhecida por bactéria multirresistente: trocar a ceftriaxona por piperacilina-tazobactam ou carbapenêmico, conforme a CCIH.
Hemoculturas (2 pares) e urocultura antes do antibiótico.
Lactato de controle em 2 horas.
Sonda vesical de demora com diurese horária.`,
      registro: `10h15 — PA 82/48 mmHg, FC 118 bpm, FR 26 irpm, T 38,8 °C, confusa (Glasgow 14). Giordano positivo à direita.
Lactato 4,8 mmol/L. POCUS: VCI < 1 cm com colapso, VE hiperdinâmico, sem B-linhas.
HD: choque séptico de provável foco urinário (pielonefrite).
10h20 hemoculturas e urocultura; 10h25 ceftriaxona 2 g EV; 10h25 a 11h10 Ringer lactato 2.000 mL em bolus de 500 mL com reavaliação.
11h15 PAM 60 mmHg após volume: iniciada noradrenalina 0,1 mcg/kg/min. Vaga de UTI solicitada às 11h20.`,
    },
  },

  "convulsao-estado-de-mal": {
    passoAPasso: [
      { etapa: "Durante a crise", texto: "Lateralizar, proteger a cabeça, não colocar nada na boca, O2, aspirar secreções. Marcar o horário de início." },
      { etapa: "Glicemia", texto: "Glicemia capilar imediata. Se < 70: glicose 50% EV (tiamina antes se etilista)." },
      { etapa: "Benzodiazepínico (5 min)", texto: "Diazepam 10 mg EV, pode repetir 1 vez; sem acesso, midazolam 10 mg IM." },
      { etapa: "2ª linha (20 min)", texto: "Fenitoína 20 mg/kg EV em SF 0,9% até 50 mg/min com monitor, ou levetiracetam 60 mg/kg, ou valproato 40 mg/kg." },
      { etapa: "Refratário (40 min)", texto: "Intubação, midazolam ou propofol em infusão contínua, UTI e EEG." },
      { etapa: "Investigar", texto: "Eletrólitos, glicemia, função renal e hepática, nível de anticonvulsivante, álcool, toxicológico, β-hCG; TC de crânio; líquor se febre." },
      { etapa: "Gestante", texto: "A partir de 20 semanas ou puerpério: sulfato de magnésio (eclâmpsia)." },
      { etapa: "Registro", texto: "Horário de início e fim de cada crise, cada droga com dose e horário, nível de consciência entre as crises." },
    ],
    caso: {
      titulo: "Estado de mal por suspensão do anticonvulsivante",
      historia: "Homem, 35 anos, 70 kg, epiléptico, parou a fenitoína há 3 dias. Chega em crise tônico-clônica há 8 minutos. Glicemia capilar 102 mg/dL.",
      raciocinio: [
        "Crise > 5 min: estado de mal. Benzodiazepínico imediato.",
        "Persistiu após 2 doses de diazepam: 2ª linha. Como já usava fenitoína, ela é uma boa escolha (20 mg/kg = 1.400 mg).",
        "Fenitoína a até 50 mg/min: 1.400 mg em no mínimo 28 minutos, em SF 0,9% (precipita em soro glicosado).",
      ],
      prescricao: `USO ENDOVENOSO

1) Diazepam 10 mg/2 mL — 2 ampolas
Fazer 10 mg EV lento agora. Se a crise persistir após 5 minutos, repetir 10 mg.

2) Fenitoína 50 mg/mL — 6 ampolas (5 mL)
Diluir 28 mL (1.400 mg) em 250 mL de SF 0,9%. Correr em 30 minutos em bomba (até 50 mg/min; em idoso ou cardiopata, em 1 hora), com monitor cardíaco e PA.

CUIDADOS

Decúbito lateral, O2 por máscara, aspiração de secreções.
Glicemia capilar de 4/4 horas.
Avisar se nova crise.`,
      registro: `13h40 — Chegada em crise tônico-clônica generalizada iniciada às 13h32 (relato da esposa). Suspendeu fenitoína há 3 dias.
Glicemia capilar 102 mg/dL. 13h42 diazepam 10 mg EV; 13h47 crise persistente, diazepam 10 mg EV.
13h52 crise persistente: fenitoína 1.400 mg EV em 30 min. Crise cessou às 13h58.
14h40 Glasgow 13, sem déficit focal. Exames: Na 138, Ca 9,2, glicemia 110.
HD: estado de mal epiléptico por suspensão de anticonvulsivante.
Conduta: manter fenitoína 100 mg EV 8/8 h, observação; reorientar adesão; neurologia.`,
    },
  },

  "intoxicacao-exogena-porta": {
    passoAPasso: [
      { etapa: "Estabilizar", texto: "ABCDE, glicemia capilar, monitor, ECG (QRS e QT). Via aérea antes de qualquer descontaminação." },
      { etapa: "História", texto: "Qual substância, quanto, quando, por qual via, intencional ou acidental; frascos, cartelas, receitas. Confirmar com quem trouxe." },
      { etapa: "Toxíndrome", texto: "Pupilas, pele (seca ou sudoreica), temperatura, FC, PA, FR, ruídos hidroaéreos, bexiga, estado mental." },
      { etapa: "Antídoto", texto: "Opioide: naloxona. Colinérgico: atropina. Tricíclico com QRS largo: bicarbonato. Paracetamol: N-acetilcisteína." },
      { etapa: "Descontaminar", texto: "Carvão ativado 1 g/kg até cerca de 1 h, se via aérea protegida e substância adsorvível. Organofosforado na pele: retirar roupas e lavar." },
      { etapa: "Ligar", texto: "Disque-Intoxicação 0800 722 6001 ou o CIATox da região para orientação específica." },
      { etapa: "Notificar e encaminhar", texto: "Notificar intoxicação exógena; tentativa de suicídio é notificação imediata. Avaliação psiquiátrica antes da alta." },
    ],
    caso: {
      titulo: "Intoxicação por amitriptilina",
      historia: "Mulher, 22 anos, 60 kg. Ingeriu cerca de 20 comprimidos de amitriptilina 25 mg (500 mg) há 40 minutos, após briga familiar. Sonolenta (Glasgow 13), pupilas midriáticas, pele seca, FC 124 bpm, PA 108/68 mmHg. ECG: QRS 120 ms.",
      raciocinio: [
        "Toxíndrome anticolinérgica + QRS > 100 ms: risco de arritmia e convulsão.",
        "Bicarbonato de sódio 1 a 2 mEq/kg em bolus, repetindo até QRS < 100 ms.",
        "Menos de 1 h e via aérea protegida (Glasgow 13): carvão ativado. Se piorar o nível de consciência, intubar antes.",
        "Tentativa de suicídio: notificação imediata e psiquiatria.",
      ],
      prescricao: `USO ENDOVENOSO

1) Bicarbonato de sódio 8,4% (1 mEq/mL) — 100 mL
Fazer 100 mL EV em bolus agora (≈ 1,7 mEq/kg). Repetir se QRS > 100 ms.

2) Soro fisiológico 0,9% — 1.000 mL
Correr a 125 mL/h.

USO ORAL OU POR SONDA

3) Carvão ativado — 50 g
Diluir em 250 mL de água e administrar agora, só com via aérea protegida (não dar se o nível de consciência estiver caindo: intubar antes).

SE CONVULSÃO:

4) Diazepam 10 mg/2 mL — 1 ampola
Fazer 10 mg EV lento.

CUIDADOS

Gasometria após cada bolus de bicarbonato: alvo pH 7,45 a 7,55.
Monitor cardíaco contínuo. ECG de 1/1 hora.
Glicemia capilar de 4/4 horas.
Observação contínua (risco de autoextermínio): acompanhante, retirar objetos cortantes.`,
      registro: `Ingestão de ~500 mg de amitriptilina às 21h00 (relato da mãe, cartela vazia trazida). Intencional.
21h40 Glasgow 13, pupilas midriáticas, pele seca, mucosas secas, FC 124 bpm, PA 108/68 mmHg, ruídos hidroaéreos diminuídos.
ECG: taquicardia sinusal, QRS 120 ms, R em aVR 4 mm.
HD: intoxicação por antidepressivo tricíclico com alargamento de QRS.
Conduta: bicarbonato 8,4% 100 mL EV às 21h45 (QRS 98 ms às 22h00), carvão ativado 50 g às 21h50. Contato com Disque-Intoxicação às 21h55.
Notificação de violência autoprovocada realizada. Psiquiatria solicitada.`,
    },
  },

  "gestante-critica": {
    passoAPasso: [
      { etapa: "Posição", texto: "Decúbito lateral esquerdo ou deslocamento manual do útero para a esquerda (≥ 20 semanas)." },
      { etapa: "Avaliar", texto: "PA (repetir em 15 min), FC, FR, SpO2, nível de consciência, sangramento, idade gestacional, batimentos fetais." },
      { etapa: "Pré-eclâmpsia grave", texto: "PA ≥ 160/110 ou sintomas (cefaleia, escotomas, epigastralgia): sulfato de magnésio + anti-hipertensivo." },
      { etapa: "Exames", texto: "Hemograma (plaquetas), TGO, TGP, DHL, creatinina, ácido úrico, proteinúria; tipagem; coagulograma se sangramento." },
      { etapa: "Hemorragia pós-parto", texto: "Massagem uterina, ocitocina, ácido tranexâmico em até 3 h; acesso calibroso duplo, reserva de sangue." },
      { etapa: "Vigiar o magnésio", texto: "Reflexo patelar, FR e diurese de 1/1 h. Ter gluconato de cálcio 10% à beira do leito." },
      { etapa: "Acionar", texto: "Obstetrícia e, se necessário, UTI. A resolução da gestação é decisão obstétrica." },
    ],
    caso: {
      titulo: "Pré-eclâmpsia com sinais de gravidade",
      historia: "Gestante, 34 semanas, G1P0. Cefaleia frontal e escotomas há 2 horas. PA 170/112 mmHg (confirmada após 15 min), reflexos vivos, proteinúria em fita 2+.",
      raciocinio: [
        "PA ≥ 160/110 com sintomas neurológicos: pré-eclâmpsia com sinais de gravidade (iminência de eclâmpsia).",
        "Sulfato de magnésio para prevenir convulsão + anti-hipertensivo para PA ≥ 160/110.",
        "Alvo de PA: 140-155/90-105 mmHg (não normalizar bruscamente: risco para o feto).",
      ],
      prescricao: `USO ENDOVENOSO

1) Sulfato de magnésio 50% — 10 mL (5 g) — ataque
Diluir 8 mL (4 g) em 12 mL de água destilada e fazer EV em 20 minutos.

2) Sulfato de magnésio 50% — manutenção
Diluir 10 mL (5 g) em 490 mL de SF 0,9% (10 mg/mL). Correr a 100 mL/h (1 g/h) em bomba por 24 horas.

3) Hidralazina 20 mg/mL — 1 ampola
Diluir 1 ampola em 19 mL de água destilada (1 mg/mL). Fazer 5 mL (5 mg) EV a cada 20 minutos se PA ≥ 160/110 mmHg, até PA ≤ 155/105 (máximo 30 mg).

CUIDADOS

Decúbito lateral esquerdo.
Sonda vesical com diurese de 1/1 hora.
Reflexo patelar e FR de 1/1 hora. Suspender o magnésio e avisar se reflexo abolido, FR < 16 irpm ou diurese < 25 mL/h.
Gluconato de cálcio 10% 10 mL à beira do leito.`,
      registro: `Gestante 34 semanas (DUM confirmada por USG de 1º trimestre). Cefaleia e escotomas há 2 h.
PA 170/112 mmHg às 18h10 e 168/110 mmHg às 18h25. Reflexos patelares vivos. BCF 142 bpm. Proteinúria 2+.
HD: pré-eclâmpsia com sinais de gravidade.
Conduta: sulfato de magnésio esquema de Zuspan (ataque às 18h30), hidralazina 5 mg EV às 18h30 e 18h50 (PA 150/100 às 19h10).
Exames laboratoriais colhidos. Obstetrícia (Dra. ___) avaliou às 18h40: programar resolução.`,
    },
  },

  "deficit-focal": {
    passoAPasso: [
      { etapa: "Hora", texto: "Último momento em que foi visto bem, com horário exato. Sem isso, não há como indicar trombólise." },
      { etapa: "Glicemia", texto: "Glicemia capilar imediata (hipoglicemia imita AVC)." },
      { etapa: "Acionar", texto: "Protocolo de AVC (código AVC): TC de crânio sem contraste imediata, neurologista." },
      { etapa: "NIHSS", texto: "Escala de AVC do NIH: gravidade e base para comparar depois." },
      { etapa: "Checar contraindicações", texto: "Anticoagulantes, cirurgia ou AVC recente, sangramento, plaquetas e INR se suspeita de alteração." },
      { etapa: "PA", texto: "Para trombólise: < 185/110 antes e < 180/105 por 24 h. Sem trombólise: tratar só se ≥ 220/120." },
      { etapa: "Reperfundir", texto: "Trombólise até 4,5 h; angio-TC para trombectomia se oclusão de grande vaso (até 24 h com seleção por imagem)." },
      { etapa: "Registro", texto: "Horário de cada etapa (porta-TC, porta-agulha), NIHSS e PA antes e depois." },
    ],
    caso: {
      titulo: "AVC isquêmico na janela de trombólise",
      historia: "Homem, 67 anos, 80 kg. Visto bem às 07h30; às 08h00 a esposa notou fala embolada e fraqueza no braço direito. Chegou às 08h40. Glicemia 140 mg/dL, PA 176/98 mmHg, NIHSS 9. TC às 08h55 sem sangramento.",
      raciocinio: [
        "Dentro de 4,5 h do último momento bem (07h30): candidato a trombólise.",
        "PA < 185/110: pode trombolisar sem anti-hipertensivo prévio.",
        "Alteplase 0,9 mg/kg = 72 mg: 7,2 mg em bolus e 64,8 mg em 60 minutos.",
        "NIHSS 9 com afasia: angio-TC para pesquisar oclusão de grande vaso (trombectomia).",
      ],
      prescricao: `USO ENDOVENOSO

1) Alteplase 50 mg — 2 frascos
Dose total 72 mg (0,9 mg/kg). Fazer 7,2 mg EV em bolus em 1 minuto e 64,8 mg em bomba em 60 minutos.

CUIDADOS

PA e avaliação neurológica de 15/15 min por 2 h, de 30/30 min por 6 h e de hora em hora até completar 24 h; manter PA < 180/105 mmHg.
Piora neurológica, cefaleia intensa, vômitos ou HAS aguda durante a infusão: suspender a alteplase e fazer TC de crânio.
Não fazer antiagregante ou anticoagulante nas próximas 24 h.
Jejum até teste de deglutição.
TC de crânio de controle em 24 h.`,
      registro: `Último momento bem: 07h30 (esposa). Chegada 08h40. Glicemia 140 mg/dL. NIHSS 9 (afasia, paresia braquial D, desvio de rima).
TC de crânio às 08h55: sem sangramento, ASPECTS 10. Sem uso de anticoagulante, sem cirurgia ou AVC recentes.
PA 176/98 mmHg. Alteplase 72 mg iniciada às 09h18 (porta-agulha 38 min).
Angio-TC: oclusão de M1 esquerda. Contato com neurorradiologia às 09h25 para trombectomia.`,
    },
  },

  "crise-hipertensiva": {
    passoAPasso: [
      { etapa: "Remedir", texto: "Paciente sentado, em repouso, manguito adequado, nos dois braços." },
      { etapa: "Procurar lesão aguda", texto: "Dor torácica, dispneia, déficit focal, confusão, cefaleia intensa, alteração visual, gestação, oligúria." },
      { etapa: "Exame e exames", texto: "Ausculta, edema, fundo de olho se possível; ECG, creatinina, EAS e troponina conforme sintomas." },
      { etapa: "Pseudocrise", texto: "Dor, ansiedade, retenção urinária ou abstinência: tratar a causa e remedir." },
      { etapa: "Emergência", texto: "Lesão aguda: droga EV titulável, internação, reduzir PAM até 25% na 1ª hora." },
      { etapa: "Urgência ou HAS descontrolada", texto: "Sem lesão aguda: retomar ou ajustar via oral; não precisa normalizar no plantão." },
      { etapa: "Alta", texto: "Receita do anti-hipertensivo, retorno em 3 a 7 dias na UBS, sinais de alarme por escrito." },
    ],
    caso: {
      titulo: "PA alta sem lesão de órgão-alvo",
      historia: "Mulher, 54 anos, hipertensa, parou a losartana há 1 semana. Ansiosa, sem dor torácica, dispneia, déficit ou alteração visual. PA 200/118 mmHg, após 30 min de repouso 186/110 mmHg. ECG e EAS normais.",
      raciocinio: [
        "Sem lesão aguda de órgão-alvo: não é emergência.",
        "Causa: suspensão do anti-hipertensivo. Retomar e reavaliar em poucos dias.",
        "Não usar nifedipino sublingual nem tentar normalizar a PA no plantão.",
      ],
      prescricao: `USO ORAL

1) Losartana 50 mg — 60 comprimidos
Tomar 1 comprimido de 12/12 horas, uso contínuo.

2) Anlodipino 5 mg — 30 comprimidos
Tomar 1 comprimido pela manhã, uso contínuo.

ORIENTAÇÕES
-Não interromper os remédios sem falar com o médico.
-Medir a PA e anotar; retornar à UBS em 3 a 7 dias.
-Procurar o pronto-socorro se dor no peito, falta de ar, fraqueza ou dormência em um lado do corpo, fala enrolada, dor de cabeça muito forte ou alteração na visão.`,
      registro: `HAS, em uso irregular (suspendeu losartana há 7 dias). Assintomática, exceto ansiedade.
PA 200/118 mmHg na chegada; 186/110 mmHg após 30 min de repouso. Sem sinais de lesão aguda de órgão-alvo: sem dor torácica, dispneia, déficit focal ou alteração visual. ECG sem sobrecarga aguda, EAS sem alterações.
HD: HAS descontrolada por má adesão (sem emergência hipertensiva).
Conduta: retomada da losartana, associado anlodipino. Orientada sobre adesão e sinais de alarme. Retorno na UBS em até 7 dias.`,
    },
  },

  "rinossinusite-porta": {
    passoAPasso: [
      { etapa: "Tempo de sintomas", texto: "Menos de 10 dias e melhorando: viral. Mais de 10 dias sem melhora ou piora após melhorar: pensar bacteriana." },
      { etapa: "Alarme", texto: "Edema periorbitário, alteração visual, cefaleia intensa, rigidez de nuca, confusão: complicação." },
      { etapa: "Exame", texto: "Rinoscopia (secreção, edema), dor à palpação dos seios, orofaringe, otoscopia." },
      { etapa: "Exames", texto: "Não precisa de RX: diagnóstico é clínico. TC só se complicação." },
      { etapa: "Tratar", texto: "Lavagem nasal, corticoide nasal, analgésico; antibiótico só se critério de bacteriana." },
      { etapa: "Orientar", texto: "Retorno se febre alta, piora ou sinais de alarme; a tosse pode durar mais que a dor facial." },
    ],
    caso: {
      titulo: "Rinossinusite bacteriana por persistência",
      historia: "Homem, 30 anos. Coriza e obstrução nasal há 12 dias sem melhora, dor facial à direita e febre baixa. Sem edema periorbitário, sem alteração visual. Sem alergias.",
      raciocinio: [
        "Mais de 10 dias sem melhora: critério de rinossinusite bacteriana.",
        "Sem uso recente de antibiótico e sem comorbidades: amoxicilina.",
        "Sem sinais de complicação: tratamento ambulatorial.",
      ],
      prescricao: `USO ORAL

1) Amoxicilina 500 mg — 21 cápsulas
Tomar 1 cápsula de 8/8 horas por 7 dias.

2) Dipirona 500 mg — 20 comprimidos
Tomar 1 a 2 comprimidos de 6/6 horas se dor ou febre.

USO NASAL

3) Soro fisiológico 0,9% — 1 frasco
Lavar as narinas 3 a 4 vezes ao dia.

4) Budesonida 64 mcg/dose — 1 frasco
Aplicar 2 jatos em cada narina 1 vez ao dia por 14 dias.

ORIENTAÇÕES
-Retornar se inchaço ou vermelhidão ao redor do olho, alteração na visão, dor de cabeça muito forte, rigidez na nuca ou febre que não melhora em 72 horas.`,
      registro: `Coriza, obstrução nasal e dor facial à direita há 12 dias, sem melhora. Febre baixa.
Rinoscopia: secreção mucopurulenta em meato médio D. Sem edema periorbitário, acuidade visual preservada, sem rigidez de nuca.
HD: rinossinusite aguda bacteriana (persistência > 10 dias).
Conduta: amoxicilina 7 dias, lavagem nasal, corticoide nasal, analgesia. Orientado sinais de alarme.`,
    },
  },

  "tosse-porta": {
    passoAPasso: [
      { etapa: "Duração", texto: "Aguda (< 3 semanas), subaguda (3 a 8) ou crônica (> 8)." },
      { etapa: "Alarme", texto: "Dispneia, SpO2 < 94%, hemoptise, febre persistente, dor torácica, perda de peso." },
      { etapa: "Pistas", texto: "IECA em uso, asma, refluxo, gotejamento pós-nasal, tabagismo, contato com tuberculose, crises de tosse com guincho." },
      { etapa: "Exame", texto: "FR, SpO2, ausculta (sibilos, crepitações), orofaringe, rinoscopia." },
      { etapa: "Exames", texto: "RX de tórax se alarme ou > 3 semanas; escarro (TRM-TB ou baciloscopia) se tosse ≥ 3 semanas com expectoração." },
      { etapa: "Tratar", texto: "Viral: sintomáticos (mel em > 1 ano). Coqueluche: azitromicina e notificar. IECA: trocar por BRA." },
      { etapa: "Orientar", texto: "Tosse pós-viral pode durar até 8 semanas; retornar se falta de ar, sangue no escarro ou febre persistente." },
    ],
    caso: {
      titulo: "Tosse seca subaguda em uso de enalapril",
      historia: "Mulher, 45 anos, hipertensa em uso de enalapril 10 mg 12/12 h. Tosse seca há 4 semanas, começou após um resfriado. Sem febre, sem dispneia, sem perda de peso. SpO2 98%, ausculta normal. RX de tórax normal.",
      raciocinio: [
        "Tosse seca subaguda sem alarme: pós-infecciosa ou por IECA (ou as duas).",
        "IECA causa tosse seca em até 10 a 15% dos usuários: trocar por BRA (losartana).",
        "Tosse ≥ 3 semanas: tuberculose entra no diferencial, mas tosse seca, sem febre, perda de peso ou contato, e RX normal deixam pouco provável; colher escarro se passar a ter expectoração.",
      ],
      prescricao: `USO ORAL

1) Losartana 50 mg — 30 comprimidos
Tomar 1 comprimido 1 vez ao dia, uso contínuo.
Suspender o enalapril.

ORIENTAÇÕES
-A tosse do enalapril pode levar de 1 a 4 semanas para melhorar após a troca.
-Pode tomar 1 colher de mel até 3 vezes ao dia para aliviar a tosse.
-Retornar se febre, falta de ar, catarro com sangue, perda de peso ou se a tosse não melhorar em 4 semanas.`,
      registro: `Tosse seca há 4 semanas, iniciada após quadro gripal. Em uso de enalapril há 2 anos. Nega febre, dispneia, hemoptise, perda de peso, tabagismo ou contato com TB.
SpO2 98%, FR 16 irpm, MV presente sem ruídos adventícios. RX de tórax sem alterações.
HD: tosse subaguda pós-infecciosa e/ou por IECA.
Conduta: troca de enalapril por losartana; sintomáticos; reavaliação na UBS em 4 semanas.`,
    },
  },

  "lombalgia-porta": {
    passoAPasso: [
      { etapa: "Bandeiras vermelhas", texto: "Retenção ou incontinência, anestesia em sela, déficit motor progressivo, febre, câncer prévio, perda de peso, > 50 anos com 1º episódio, trauma importante, uso de droga EV, imunossupressão." },
      { etapa: "Exame", texto: "Força, sensibilidade e reflexos dos membros inferiores; Lasègue; palpação; anestesia em sela se queixa urinária; pulsos e abdome em idoso." },
      { etapa: "Exames", texto: "Sem bandeira vermelha: nenhum exame de imagem nas primeiras 6 semanas." },
      { etapa: "Tratar", texto: "AINE pelo menor tempo (se sem contraindicação), calor local, relaxante muscular por poucos dias se espasmo." },
      { etapa: "Orientar", texto: "Manter-se ativo dentro do possível; repouso absoluto atrasa a melhora. Atestado curto se necessário." },
      { etapa: "Retorno", texto: "Por escrito: perda de força, dormência na região genital, dificuldade para urinar ou evacuar, febre." },
    ],
    caso: {
      titulo: "Lombalgia mecânica aguda",
      historia: "Homem, 40 anos, pedreiro. Dor lombar há 1 dia após carregar peso, sem irradiação para as pernas. Sem febre, sem queixa urinária, sem perda de peso. Força, sensibilidade e reflexos normais; Lasègue negativo.",
      raciocinio: [
        "Sem bandeira vermelha: lombalgia mecânica, sem imagem.",
        "AINE por poucos dias e relaxante muscular à noite se espasmo.",
        "Orientar atividade leve, atestado curto e sinais de retorno.",
      ],
      prescricao: `USO ORAL

1) Ibuprofeno 600 mg — 15 comprimidos
Tomar 1 comprimido de 8/8 horas, após as refeições, por 5 dias.

2) Ciclobenzaprina 5 mg — 5 comprimidos
Tomar 1 comprimido à noite por até 5 dias (pode dar sono).

3) Dipirona 500 mg — 20 comprimidos
Tomar 1 a 2 comprimidos de 6/6 horas se dor.

ORIENTAÇÕES
-Compressa morna na região por 20 minutos, 3 vezes ao dia.
-Evitar ficar deitado o dia todo; caminhar dentro do que a dor permitir.
-Retornar se perder força nas pernas, dormência na região genital ou anal, dificuldade para urinar ou evacuar, ou febre.`,
      registro: `Dor lombar há 1 dia após esforço (carregar peso), sem irradiação. Nega febre, alteração urinária ou intestinal, perda de peso, câncer prévio, trauma.
Dor à palpação de musculatura paravertebral lombar. Força grau V, sensibilidade e reflexos patelar e aquileu preservados e simétricos. Lasègue negativo bilateral.
HD: lombalgia mecânica aguda, sem sinais de alarme.
Conduta: AINE por 5 dias, relaxante muscular, calor local; atestado de 2 dias; orientados sinais de alarme por escrito.`,
    },
  },

  "dor-no-corpo-febre-aguda": {
    passoAPasso: [
      { etapa: "Epidemiologia", texto: "Área com transmissão de dengue, enchente, viagem (região amazônica), contatos doentes." },
      { etapa: "Sinais de alarme", texto: "Dor abdominal intensa, vômitos persistentes, sangramento de mucosa, hipotensão postural, letargia, hepatomegalia." },
      { etapa: "Exame", texto: "PA deitado e em pé, FC, perfusão, exantema, prova do laço, hepatomegalia, panturrilhas, icterícia." },
      { etapa: "Classificar a dengue", texto: "Grupo A, B, C ou D (fluxograma do MS). Grupo B ou acima: hemograma." },
      { etapa: "Tratar", texto: "Hidratação conforme o grupo; dipirona ou paracetamol; sem AAS ou anti-inflamatório." },
      { etapa: "Notificar", texto: "Dengue, chikungunya e leptospirose são de notificação compulsória." },
      { etapa: "Orientar", texto: "Cartão de acompanhamento; retorno no dia em que a febre baixar (ou no 5º dia) e imediato se sinal de alarme." },
    ],
    caso: {
      titulo: "Dengue grupo A",
      historia: "Mulher, 28 anos, 60 kg. Febre há 2 dias, mialgia, cefaleia e dor retro-orbital. Sem sinais de alarme, sem comorbidades, não gestante. PA 118/74 mmHg sem queda ortostática. Prova do laço negativa.",
      raciocinio: [
        "Caso suspeito de dengue sem alarme, sem sangramento, sem condição especial: grupo A.",
        "Hidratação oral 60 mL/kg/dia = 3,6 L, sendo 1/3 (1,2 L) de SRO, com mais volume no início.",
        "Retorno no dia em que a febre baixar: é quando começa a fase crítica.",
      ],
      prescricao: `USO ORAL

1) Sais de reidratação oral — 4 envelopes
Diluir 1 envelope em 1 litro de água. Tomar 1,2 litro por dia (1/3 do volume total).

2) Água, sucos e chás
Completar 3,6 litros de líquidos por dia (60 mL/kg), com mais volume nas primeiras horas.

3) Dipirona 500 mg — 20 comprimidos
Tomar 1 comprimido até de 6/6 horas se dor ou febre.

ORIENTAÇÕES
-Não usar AAS, ibuprofeno, diclofenaco, nimesulida ou outros anti-inflamatórios.
-Repouso.
-Retornar no dia em que a febre baixar ou no 5º dia de doença.
-Procurar o serviço imediatamente se dor forte na barriga, vômitos que não param, sangramento de gengiva ou nariz, tontura ao levantar, muita sonolência ou irritação.`,
      registro: `Febre há 2 dias (D2), mialgia, cefaleia, dor retro-orbital. Nega sangramentos, dor abdominal, vômitos. Sem comorbidades, não gestante.
PA 118/74 mmHg deitada e 116/72 mmHg em pé, FC 92 bpm, TEC < 2 s. Sem hepatomegalia. Prova do laço negativa.
HD: dengue sem sinais de alarme, grupo A.
Conduta: hidratação oral 60 mL/kg/dia, dipirona, orientações e cartão de acompanhamento entregues. Notificação realizada. Retorno no dia da defervescência ou no D5.`,
    },
  },

  "intoxicacao-alimentar": {
    passoAPasso: [
      { etapa: "História", texto: "Início, número de evacuações e vômitos, sangue nas fezes, febre, o que comeu e quando, outras pessoas doentes." },
      { etapa: "Hidratação", texto: "Avaliar estado geral, olhos, sede, sinal da prega, pulso e enchimento capilar: plano A, B ou C." },
      { etapa: "Gravidade", texto: "Sangue nas fezes com toxemia, idoso, imunossuprimido, desidratação grave, abdome cirúrgico." },
      { etapa: "Tratar", texto: "SRO (ou EV no plano C); ondansetrona se os vômitos impedem a hidratação; zinco em criança." },
      { etapa: "Antibiótico", texto: "Só em diarreia com sangue e comprometimento do estado geral, ou cólera grave." },
      { etapa: "Notificar", texto: "Duas ou mais pessoas doentes após a mesma refeição: surto, notificar à vigilância." },
      { etapa: "Orientar", texto: "Manter a alimentação; retornar se sangue nas fezes, sede intensa, pouca urina, sonolência ou vômitos persistentes." },
    ],
    caso: {
      titulo: "Gastroenterite em surto familiar",
      historia: "Homem, 35 anos, 70 kg. Vômitos e diarreia aquosa há 6 horas, iniciados 4 horas após uma festa (salpicão com maionese). A esposa e o filho estão com o mesmo quadro. Sem sangue nas fezes, sem febre. Sedento, olhos fundos, sinal da prega desaparece lentamente.",
      raciocinio: [
        "Início poucas horas após a refeição, vários doentes: toxina pré-formada (provável S. aureus), autolimitada.",
        "Alguma desidratação: plano B na unidade (SRO 50 a 100 mL/kg em 4 a 6 h, como orientação inicial, guiado pela sede).",
        "Vômitos persistentes atrapalhando o plano B: ondansetrona, dose do MS para adulto de 8 mg.",
        "Sem sangue: sem antibiótico. Surto: notificar.",
      ],
      prescricao: `NA UNIDADE

1) Sais de reidratação oral
Oferecer em pequenos goles, conforme a sede, até desaparecerem os sinais de desidratação. Orientação inicial: 50 a 100 mL/kg (média de 75 mL/kg, cerca de 5 litros em 70 kg) em 4 a 6 horas. Reavaliar a cada hora.

2) Ondansetrona 8 mg — 1 comprimido orodispersível
Dissolver na língua agora, se os vômitos persistirem e impedirem a hidratação.

PARA CASA (APÓS HIDRATADO)

1) Sais de reidratação oral — 5 envelopes
Diluir 1 envelope em 1 litro de água. Tomar 1 copo após cada evacuação ou vômito.

2) Ondansetrona 8 mg — 6 comprimidos orodispersíveis
Dissolver 1 comprimido na língua de 8/8 horas se náusea ou vômitos.

ORIENTAÇÕES
-Manter a alimentação habitual, em pequenas porções.
-Retornar se sangue nas fezes, febre alta, muita sede, urina escassa, sonolência ou vômitos que não param.`,
      registro: `Vômitos (6 episódios) e diarreia aquosa (5 episódios) há 6 h, iniciados 4 h após refeição em festa (salpicão). Esposa e filho com o mesmo quadro. Sem sangue nas fezes, sem febre.
Sedento, olhos fundos, mucosas secas, sinal da prega desaparece lentamente, pulso cheio, TEC 2 s.
HD: doença transmitida por alimento (provável toxina pré-formada) com alguma desidratação.
Conduta: plano B na unidade, ondansetrona. Reavaliação em 4 h: hidratado, aceitando VO. Alta com plano A. Notificação de surto à vigilância epidemiológica.`,
    },
  },

  "conjuntivite-porta": {
    passoAPasso: [
      { etapa: "Alarme", texto: "Dor intensa, baixa visual, fotofobia, pupila irregular, trauma, corpo estranho, lente de contato, recém-nascido." },
      { etapa: "Exame", texto: "Acuidade visual de cada olho, pupilas, tipo de secreção, folículos ou papilas, linfonodo pré-auricular, córnea (fluoresceína se disponível)." },
      { etapa: "Classificar", texto: "Viral (aquosa, linfonodo), bacteriana (purulenta) ou alérgica (prurido, bilateral)." },
      { etapa: "Tratar", texto: "Viral: compressas frias e lágrima artificial. Bacteriana: colírio antibiótico. Alérgica: colírio anti-histamínico." },
      { etapa: "Nunca", texto: "Colírio com corticoide sem oftalmologista; colírio anestésico para casa." },
      { etapa: "Orientar", texto: "Higiene das mãos, toalhas separadas, afastamento enquanto houver secreção (viral é muito contagiosa)." },
    ],
    caso: {
      titulo: "Conjuntivite viral",
      historia: "Homem, 25 anos. Olho direito vermelho há 2 dias, hoje também o esquerdo. Secreção aquosa, sensação de areia. Linfonodo pré-auricular palpável. Acuidade visual normal, sem dor intensa, sem fotofobia. Não usa lente de contato.",
      raciocinio: [
        "Secreção aquosa, começou em um olho e passou ao outro, linfonodo pré-auricular: viral (adenovírus).",
        "Sem sinais de alarme: tratamento sintomático.",
        "Antibiótico não ajuda; corticoide sem oftalmologista é contraindicado.",
      ],
      prescricao: `USO OFTALMOLÓGICO

1) Lágrima artificial (carmelose 0,5%) — 1 frasco
Pingar 1 gota em cada olho de 4/4 horas por 7 dias.

ORIENTAÇÕES
-Compressas frias (água filtrada gelada em gaze limpa) 3 a 4 vezes ao dia.
-Lavar as mãos com frequência; não coçar os olhos; toalha e fronha separadas.
-Afastamento do trabalho por 5 a 7 dias (doença contagiosa).
-Retornar se dor forte no olho, piora da visão, sensibilidade intensa à luz ou se não melhorar em 7 a 10 dias.`,
      registro: `Hiperemia conjuntival em OD há 2 dias, em OE desde hoje. Secreção aquosa, sensação de corpo estranho. Nega dor intensa, fotofobia, baixa visual, trauma, uso de lentes.
AV preservada em AO. Pupilas isocóricas e fotorreagentes. Hiperemia conjuntival difusa com folículos, secreção serosa. Linfonodo pré-auricular D palpável.
HD: conjuntivite viral.
Conduta: lubrificante, compressas frias, medidas de higiene; atestado de 5 dias; orientados sinais de alarme.`,
    },
  },

  "febre-adulto": {
    passoAPasso: [
      { etapa: "Gravidade", texto: "Sinais vitais completos, nível de consciência, perfusão. Sepse? Usar qSOFA ou NEWS2 como alerta." },
      { etapa: "Grupo de risco", texto: "Quimioterapia nos últimos 30 dias, transplante, corticoide em dose alta, HIV com CD4 baixo, esplenectomia, idoso frágil." },
      { etapa: "Procurar o foco", texto: "Urina, pele e partes moles, dentes, garganta, ouvidos, pulmões, abdome, cateteres; viagem e endemias." },
      { etapa: "Exames", texto: "Conforme suspeita: hemograma, PCR, EAS e urocultura, RX de tórax, hemoculturas se grave; teste de malária se viagem a área endêmica." },
      { etapa: "Tratar", texto: "Sepse: pacote da 1ª hora. Neutropenia febril: cefepime em até 1 h. Foco definido: antibiótico dirigido." },
      { etapa: "Alta", texto: "Sem gravidade, foco tratável ou provável virose: antitérmico, retorno se piora ou febre > 3 dias." },
    ],
    caso: {
      titulo: "Neutropenia febril",
      historia: "Mulher, 60 anos, em quimioterapia para câncer de mama (último ciclo há 9 dias). Febre de 38,4 °C há 3 horas. PA 112/70 mmHg, FC 104 bpm, SpO2 97%. Sem foco evidente ao exame.",
      raciocinio: [
        "Quimioterapia recente + febre: neutropenia febril até prova em contrário (nadir entre 7 e 14 dias).",
        "Não esperar o hemograma: hemoculturas e antibiótico de amplo espectro em até 1 hora.",
        "Estável: calcular o MASCC com o hemograma; alto risco ou dúvida, internar.",
        "Antitérmico: paracetamol. Dipirona pode causar agranulocitose e não deve ser usada no paciente neutropênico.",
      ],
      prescricao: `USO ENDOVENOSO

1) Cefepime 2 g — 1 frasco
Fazer 2 g EV agora e de 8/8 horas (após hemoculturas).

2) Paracetamol 750 mg — 1 comprimido
Tomar 1 comprimido se T ≥ 37,8 °C, até de 6/6 horas.
Não usar dipirona (risco de agranulocitose) nem anti-inflamatórios no paciente neutropênico.

CUIDADOS

Hemoculturas: 2 pares (1 periférico e 1 do cateter, se houver).
Hemograma, função renal e hepática, eletrólitos, EAS e urocultura.
Precaução de contato reverso; evitar procedimentos retais.`,
      registro: `Paciente em QT adjuvante para CA de mama, último ciclo há 9 dias. Febre de 38,4 °C às 19h.
PA 112/70 mmHg, FC 104 bpm, FR 18 irpm, SpO2 97%. Mucosas sem lesões, cateter totalmente implantado sem sinais flogísticos, AP e abdome sem alterações.
HD: neutropenia febril presumida, sem foco.
Conduta: hemoculturas às 22h05 (periférica e do cateter); cefepime 2 g EV às 22h15 (55 min da chegada). Hemograma colhido. Oncologia comunicada às 22h20 (Dr. ___). Internação.`,
    },
  },

  "lesao-de-pele": {
    passoAPasso: [
      { etapa: "Gravidade", texto: "Dor desproporcional, bolhas hemorrágicas, necrose, crepitação, toxemia: fasceíte necrosante (cirurgia). Mucosas acometidas e descolamento: Stevens-Johnson." },
      { etapa: "Descrever a lesão", texto: "Tipo (placa, nódulo, vesícula, pápula), distribuição, tamanho, bordas, calor, dor, prurido, tempo de evolução." },
      { etapa: "Porta de entrada", texto: "Micose interdigital, feridas, picadas, úlceras, fissuras." },
      { etapa: "Marcar", texto: "Na celulite, marcar a borda com caneta e anotar horário para acompanhar a progressão." },
      { etapa: "Tratar", texto: "Celulite: antibiótico. Abscesso: drenar. Urticária: anti-histamínico (anafilaxia: adrenalina). Zóster: aciclovir. Escabiose: tratar todos os contactantes." },
      { etapa: "Orientar e reavaliar", texto: "Celulite: reavaliar em 48 a 72 h. Retorno se febre, bolhas, área arroxeada ou piora rápida." },
    ],
    caso: {
      titulo: "Celulite em diabético",
      historia: "Homem, 50 anos, diabético. Placa vermelha, quente e dolorosa na perna esquerda há 2 dias, com bordas mal definidas. Micose entre os dedos do pé esquerdo. T 37,8 °C, sem bolhas, sem necrose, dor compatível com o aspecto. Glicemia 210 mg/dL.",
      raciocinio: [
        "Celulite com porta de entrada (tinea pedis), sem sinais de infecção necrosante.",
        "Estável, sem toxemia: tratamento oral com cefalexina e reavaliação em 48 a 72 h.",
        "Tratar a micose para reduzir recorrência; orientar controle da glicemia.",
      ],
      prescricao: `USO ORAL

1) Cefalexina 500 mg — 28 cápsulas
Tomar 1 cápsula de 6/6 horas por 5 dias; manter até 7 dias se ainda houver melhora incompleta no retorno.

2) Dipirona 500 mg — 20 comprimidos
Tomar 1 a 2 comprimidos de 6/6 horas se dor ou febre.

USO TÓPICO

3) Cetoconazol creme 2% — 1 bisnaga
Aplicar entre os dedos do pé esquerdo 2 vezes ao dia por 4 semanas.

ORIENTAÇÕES
-Manter a perna elevada sempre que possível.
-Não ultrapassar a marca de caneta: se a vermelhidão passar da marca, avisar no retorno.
-Retornar em 48 a 72 horas, ou antes se febre alta, bolhas, áreas arroxeadas ou dor muito forte.`,
      registro: `Placa eritematosa, quente e dolorosa em 1/3 inferior de perna E há 2 dias, bordas mal definidas, cerca de 12 x 8 cm (borda marcada com caneta às 15h30). Descamação e fissura interdigital no 4º espaço do pé E.
T 37,8 °C, FC 88 bpm, PA 134/82 mmHg. Sem bolhas, necrose, crepitação ou flutuação. Dor proporcional ao exame. Glicemia 210 mg/dL.
HD: celulite de membro inferior com porta de entrada (tinea pedis).
Conduta: cefalexina 5 dias (até 7 se melhora incompleta no retorno), antifúngico tópico, elevação do membro; reavaliação em 48 a 72 h; orientados sinais de alarme.`,
    },
  },

  "dor-de-garganta": {
    passoAPasso: [
      { etapa: "Alarme primeiro", texto: "Trismo, voz abafada, desvio da úvula, sialorreia, estridor ou dispneia: abscesso ou epiglotite. Via aérea antes de tudo." },
      { etapa: "História", texto: "Tempo de sintomas, febre, tosse, coriza, rouquidão, contato com doente, episódios prévios, alergia a penicilina." },
      { etapa: "Exame", texto: "Orofaringe (exsudato, edema, simetria das amígdalas, úvula), linfonodos cervicais anteriores, baço (mononucleose), pele (escarlatina)." },
      { etapa: "Centor/McIsaac", texto: "Somar os critérios e ajustar pela idade. 0 a 1: viral. 2 a 3: teste rápido se houver. 4 ou mais: tratar ou testar." },
      { etapa: "Tratar", texto: "Analgésico para todos. Antibiótico só na suspeita de estreptococo: amoxicilina 10 dias ou penicilina benzatina dose única." },
      { etapa: "Orientar", texto: "Melhora esperada em 48 a 72 h com antibiótico; completar os 10 dias. Retorno se dificuldade para abrir a boca, engolir saliva ou respirar." },
    ],
    caso: {
      titulo: "Faringoamigdalite estreptocócica provável",
      historia: "Mulher, 24 anos. Dor de garganta intensa há 2 dias, febre de 38,6 °C, sem tosse e sem coriza. Amígdalas com exsudato, linfonodos cervicais anteriores dolorosos. Sem trismo, úvula centrada, voz normal. Nega alergias.",
      raciocinio: [
        "McIsaac 4 (febre, sem tosse, exsudato, adenomegalia dolorosa; idade 24 anos não soma): alta probabilidade de estreptococo.",
        "Sem teste rápido disponível: tratar empiricamente.",
        "Sem sinais de abscesso: tratamento oral, amoxicilina por 10 dias.",
      ],
      prescricao: `USO ORAL

1) Amoxicilina 500 mg — 20 cápsulas
Tomar 1 cápsula de 12/12 horas por 10 dias, mesmo que melhore antes.

2) Dipirona 500 mg — 20 comprimidos
Tomar 1 a 2 comprimidos de 6/6 horas se dor ou febre.

ORIENTAÇÕES
-Beber bastante líquido; alimentos frios e pastosos aliviam a dor.
-Retornar se dificuldade para abrir a boca, para engolir a saliva ou para respirar, voz abafada ou febre após 72 horas de antibiótico.`,
      registro: `Odinofagia há 2 dias, febre aferida 38,6 °C. Nega tosse e coriza. Nega alergias.
Orofaringe: amígdalas hiperemiadas com exsudato bilateral, simétricas, úvula centrada, sem abaulamento de palato. Linfonodos cervicais anteriores dolorosos. Sem trismo. Sem esplenomegalia palpável.
McIsaac 4.
HD: faringoamigdalite estreptocócica provável.
Conduta: amoxicilina 10 dias, analgesia; orientados sinais de abscesso e retorno.`,
    },
  },

  "disuria-itu": {
    passoAPasso: [
      { etapa: "Confirmar a queixa", texto: "Disúria, polaciúria, urgência, dor suprapúbica. Corrimento ou prurido vaginal mudam o raciocínio (vulvovaginite, IST)." },
      { etapa: "Procurar o rim", texto: "Febre, calafrio, náusea, dor lombar, Giordano: pielonefrite." },
      { etapa: "Quem é", texto: "Gestante (β-hCG se dúvida), homem, idoso, diabético, imunossuprimido, sondado, ITU de repetição, cálculo: ITU complicada." },
      { etapa: "Exames", texto: "Cistite simples em mulher: não precisa. Pielonefrite, gestante, homem ou complicada: urina tipo 1 e urocultura; função renal e hemograma se sistêmica." },
      { etapa: "Tratar", texto: "Cistite: nitrofurantoína ou fosfomicina. Pielonefrite: ciprofloxacino ou ceftriaxona. Gestante: nitrofurantoína ou cefalexina por 7 dias." },
      { etapa: "Orientar", texto: "Melhora em 48 a 72 h. Retorno se febre, dor lombar, vômitos ou piora. Gestante: urocultura de controle." },
    ],
    caso: {
      titulo: "Cistite não complicada",
      historia: "Mulher, 29 anos. Ardência para urinar e vontade de urinar toda hora há 2 dias, dor em baixo ventre. Sem febre, sem dor lombar, sem corrimento. Menstruação há 12 dias, usa anticoncepcional. Sem alergias. Giordano negativo.",
      raciocinio: [
        "Quadro típico de cistite, sem sinais de pielonefrite e sem corrimento.",
        "Mulher não gestante, sem comorbidade: cistite não complicada, sem necessidade de urocultura.",
        "Nitrofurantoína por 5 dias; fenazopiridina só para alívio, por até 2 dias.",
      ],
      prescricao: `USO ORAL

1) Nitrofurantoína 100 mg — 20 cápsulas
Tomar 1 cápsula de 6/6 horas por 5 dias, junto com alimento.

2) Fenazopiridina 200 mg — 6 comprimidos
Tomar 1 comprimido de 8/8 horas por até 2 dias, se ardência. A urina fica alaranjada.

ORIENTAÇÕES
-Beber bastante água.
-Retornar se febre, calafrios, dor nas costas, vômitos ou se não melhorar em 72 horas.`,
      registro: `Disúria, polaciúria e dor suprapúbica há 2 dias. Nega febre, dor lombar e corrimento. DUM há 12 dias, em uso de anticoncepcional oral. Nega alergias.
BEG, afebril. Abdome: dor leve à palpação suprapúbica. Giordano negativo bilateral.
HD: cistite aguda não complicada.
Conduta: nitrofurantoína 5 dias, fenazopiridina sintomática; orientados sinais de pielonefrite e retorno.`,
    },
  },

  "ferimento-e-tetano": {
    passoAPasso: [
      { etapa: "Controlar o sangramento", texto: "Compressão direta. Sangramento pulsátil ou que não para: lesão arterial." },
      { etapa: "Explorar", texto: "Profundidade, corpo estranho, tendão (testar flexão e extensão contra resistência), nervo (sensibilidade distal), articulação. RX se vidro ou metal." },
      { etapa: "Limpar", texto: "Irrigação abundante com SF 0,9%, remover sujeira e corpo estranho, desbridar tecido desvitalizado." },
      { etapa: "Tétano", texto: "Classificar o ferimento (risco mínimo ou alto) e cruzar com a história vacinal: vacina, soro ou nada." },
      { etapa: "Fechar", texto: "Ferida limpa: anestesia local e sutura. Contaminada: fechar só se ficar limpa. Mordedura: em geral não suturar." },
      { etapa: "Orientar", texto: "Curativo, sinais de infecção, data para retirar os pontos, aprazar as próximas doses da vacina." },
    ],
    caso: {
      titulo: "Laceração suja e reforço antitetânico",
      historia: "Homem, 45 anos, pedreiro. Corte de 4 cm na face anterior da perna direita com ferro de obra, sujo de terra, há 2 horas. Última dose de vacina antitetânica há 12 anos (tem 3 doses no cartão). Sem comorbidades, sem alergias. Sem déficit de sensibilidade ou de movimento.",
      raciocinio: [
        "Ferimento sujo de terra: alto risco para tétano.",
        "3 doses, última há ≥ 10 anos, sem imunodepressão: 1 reforço de dT; soro não indicado.",
        "Após limpeza exaustiva a ferida ficou limpa e sem tecido desvitalizado: sutura primária.",
      ],
      prescricao: `USO ORAL

1) Dipirona 500 mg — 20 comprimidos
Tomar 1 a 2 comprimidos de 6/6 horas se dor.

USO TÓPICO

2) Soro fisiológico 0,9% — 1 frasco
Limpar o local 1 vez ao dia, secar e cobrir com curativo limpo.

ORIENTAÇÕES
-Manter o curativo limpo e seco nas primeiras 24 horas.
-Retirar os pontos em 10 a 14 dias na unidade de saúde.
-Retornar se vermelhidão que aumenta, pus, febre, dor que piora ou abertura dos pontos.
-Vacina antitetânica (dT) aplicada hoje.`,
      registro: `Laceração de 4 cm em face anterior de perna D por ferro de obra contaminado com terra, há 2 h.
Vacinação antitetânica: 3 doses, última há 12 anos (cartão).
Exame: ferida linear, bordas regulares, sem exposição óssea ou tendínea, sem corpo estranho após exploração. Pulsos, sensibilidade e motricidade distais preservados.
Procedimento: antissepsia, anestesia local com lidocaína 2% sem vasoconstritor (5 mL), irrigação com 500 mL de SF 0,9%, desbridamento de bordas, sutura com 5 pontos simples de náilon 4-0. Curativo.
Profilaxia do tétano: ferimento de alto risco, 3 doses com última há ≥ 10 anos: 1 dose de dT. SAT não indicado.
Conduta: analgesia, curativo diário, retirada dos pontos em 10 a 14 dias; orientados sinais de infecção.`,
    },
  },

  "mordedura-e-raiva": {
    passoAPasso: [
      { etapa: "Lavar já", texto: "Água corrente e sabão por pelo menos 15 minutos; depois antisséptico (PVPI ou clorexidina) uma vez." },
      { etapa: "O animal", texto: "Espécie, se é conhecido, se está sadio, se pode ser observado por 10 dias, se foi provocado, contato com morcego." },
      { etapa: "O acidente", texto: "Leve ou grave pelo local (mão, face, cabeça, pés), profundidade, extensão e tipo (mordedura, arranhadura, lambedura de mucosa)." },
      { etapa: "Profilaxia da raiva", texto: "Cruzar animal e gravidade: observar, vacina (0, 3, 7, 14) ou soro + vacina. Infiltrar o soro na lesão." },
      { etapa: "Tétano e antibiótico", texto: "Mordedura é ferimento de alto risco para tétano. Antibiótico profilático em mordedura de mão, face, profunda, de gato ou em imunossuprimido." },
      { etapa: "Notificar e orientar", texto: "Ficha de atendimento antirrábico (SINAN), termo de observação do animal, retorno nas datas da vacina e se o animal adoecer, morrer ou sumir." },
    ],
    caso: {
      titulo: "Mordedura de cão observável na mão",
      historia: "Mulher, 40 anos. Mordida pelo cão do vizinho na mão direita há 1 hora, ao separar uma briga. O cão é conhecido, vacinado, está sadio e ficará com o dono. Duas perfurações no dorso da mão, sem lesão de tendão. Última dose antitetânica há 7 anos (esquema completo). Sem alergias.",
      raciocinio: [
        "Mão é local de acidente grave, mas o cão está sadio e pode ser observado: observar 10 dias, sem vacina por ora.",
        "Mordedura é ferimento de alto risco para tétano; última dose entre 5 e 10 anos: 1 reforço de dT, sem soro.",
        "Mordedura de mão: não suturar e fazer antibiótico profilático (amoxicilina com clavulanato).",
      ],
      prescricao: `USO ORAL

1) Amoxicilina + clavulanato 875/125 mg — 10 comprimidos
Tomar 1 comprimido de 12/12 horas por 5 dias, junto com alimento.

2) Dipirona 500 mg — 20 comprimidos
Tomar 1 a 2 comprimidos de 6/6 horas se dor.

ORIENTAÇÕES
-Lavar a ferida com água e sabão 1 vez ao dia e manter coberta.
-O cão deve ser observado por 10 dias. Se ficar doente, mudar de comportamento, morrer ou sumir, voltar imediatamente para iniciar a vacina antirrábica.
-Retornar se vermelhidão que aumenta, pus, febre, inchaço da mão ou dificuldade para mexer os dedos.
-Vacina antitetânica (dT) aplicada hoje.`,
      registro: `Mordedura por cão conhecido (do vizinho) em dorso de mão D há 1 h, ao separar briga. Animal sadio, vacinado, passível de observação domiciliar.
Exame: 2 lesões puntiformes em dorso de mão D, sem sangramento ativo, sem lesão tendínea (extensão e flexão dos dedos preservadas contra resistência), sensibilidade preservada.
Classificação: acidente grave (mão), animal observável.
Conduta: lavagem com água e sabão por 15 min e PVPI; ferida não suturada. Profilaxia antirrábica: observação do cão por 10 dias, sem vacina neste momento (termo de observação assinado). Tétano: última dose há 7 anos, ferimento de alto risco: 1 dose de dT. Antibiótico profilático: amoxicilina + clavulanato 5 dias.
Notificado no SINAN (ficha de atendimento antirrábico humano).`,
    },
  },

  "receita-e-atestado": {
    passoAPasso: [
      { etapa: "Examinar antes", texto: "Atestado só depois do atendimento: é vedado emitir documento sem ter praticado o ato que o justifique." },
      { etapa: "Tempo", texto: "Definir o tempo de afastamento necessário para a recuperação, por extenso." },
      { etapa: "CID", texto: "Perguntar se o paciente autoriza o diagnóstico ou CID. Se sim, escrever no atestado que foi por solicitação ou autorização dele." },
      { etapa: "Identificação", texto: "Nome e documento do paciente; seu nome, assinatura e CRM; data e hora." },
      { etapa: "Acompanhante", texto: "Para o acompanhante, declaração de comparecimento (horário de entrada e saída), não atestado de doença." },
      { etapa: "Receita", texto: "Escolher o tipo pela lista do medicamento: simples, antimicrobiano (2 vias), controle especial ou notificação B ou A." },
      { etapa: "Registrar", texto: "Anotar no prontuário o atestado emitido e o tempo concedido." },
    ],
    caso: {
      titulo: "Atestado com CID e declaração para acompanhante",
      historia: "Paciente atendido por lombalgia mecânica aguda pede atestado de 2 dias com o CID para entregar na empresa. A esposa, que o acompanhou, pede um documento para justificar a ausência dela no trabalho.",
      raciocinio: [
        "O paciente pode autorizar o CID: a autorização deve constar no próprio atestado.",
        "O tempo de afastamento deve ser compatível com o quadro (lombalgia mecânica: poucos dias).",
        "A esposa não foi atendida: recebe declaração de comparecimento, com horário.",
      ],
      registro: `ATESTADO MÉDICO

Atesto, para os devidos fins, que ____________________ (documento nº ________) foi atendido(a) neste serviço em __/__/____, às __h__, necessitando de afastamento de suas atividades por 02 (dois) dias, a partir desta data.

CID-10: M54.5, informado por solicitação e com autorização expressa do(a) paciente.

______________________________
Nome do médico — CRM ___/__

---

DECLARAÇÃO DE COMPARECIMENTO

Declaro, para os devidos fins, que ____________________ (documento nº ________) esteve neste serviço em __/__/____, das __h__ às __h__, como acompanhante de paciente em atendimento.

______________________________
Nome do médico — CRM ___/__`,
      rotuloRegistro: "Modelos de documento",
    },
  },

  "retorno-e-alta-segura": {
    passoAPasso: [
      { etapa: "Checar a alta", texto: "Sinais vitais normais ou estáveis, dor controlada, aceita via oral, deambula, diagnóstico e plano definidos." },
      { etapa: "Explicar", texto: "Diagnóstico em linguagem simples, o que tomar e por quanto tempo." },
      { etapa: "Sinais de alarme", texto: "Específicos da doença, por escrito. Pedir que o paciente repita o que entendeu (teach-back)." },
      { etapa: "Reavaliação", texto: "Combinar prazo e local (UBS, ambulatório, retorno ao PS)." },
      { etapa: "Recusa", texto: "Adulto capaz pode recusar: explicar riscos, oferecer alternativa, registrar. Em perigo iminente de morte, adotar as medidas para preservar a vida." },
      { etapa: "Registrar", texto: "Sinais vitais da alta, orientações dadas, quem estava presente e o plano de seguimento." },
    ],
    caso: {
      titulo: "Recusa de internação",
      historia: "Mulher, 70 anos, lúcida e orientada, com pneumonia CURB-65 de 2. Indicada internação. Recusa porque precisa cuidar do marido acamado. Sem hipotensão, SpO2 94%, sem confusão.",
      raciocinio: [
        "Paciente capaz, sem risco iminente de morte: a recusa terapêutica é um direito (Res. CFM 2.232/2019).",
        "Explicar riscos, oferecer a melhor alternativa possível (tratamento oral com reavaliação em 24 a 48 h) e deixar a porta aberta.",
        "Registrar tudo com detalhe; se possível, termo de recusa assinado e testemunha da equipe.",
      ],
      registro: `Paciente lúcida, orientada em tempo e espaço, com capacidade de decisão preservada. Diagnóstico de pneumonia adquirida na comunidade, CURB-65 = 2, com indicação de internação.
Explicados à paciente e à filha (presente) o diagnóstico, a indicação de internação e os riscos da recusa, incluindo piora da infecção, insuficiência respiratória e morte.
A paciente recusa a internação por motivos familiares (cuida do esposo acamado). Oferecida alternativa: tratamento oral, reavaliação no PS em 24 h e retorno imediato se piora.
Entregues por escrito receita e sinais de alarme (falta de ar, confusão, febre persistente, piora do estado geral). Termo de recusa assinado pela paciente e pela técnica de enfermagem ___.
SpO2 94%, PA 128/76 mmHg, FC 92 bpm na saída, às 17h40.`,
      rotuloRegistro: "Como registrar a recusa",
    },
  },

  "referenciar-e-transferir": {
    passoAPasso: [
      { etapa: "Indicar", texto: "Definir o recurso que falta (UTI, hemodinâmica, neurocirurgia, obstetrícia de alto risco)." },
      { etapa: "Estabilizar", texto: "Via aérea, ventilação, acesso, hemodinâmica e medidas urgentes antes da remoção." },
      { etapa: "Regulação", texto: "Solicitar vaga pela central de regulação, com dados objetivos." },
      { etapa: "Contato médico", texto: "Falar com o médico receptor ou diretor técnico e obter a concordância. Anotar nome e horário." },
      { etapa: "Consentimento", texto: "Termo assinado pelo paciente ou responsável (dispensável em risco de morte sem responsável localizável, registrando no prontuário)." },
      { etapa: "Relatório", texto: "Completo, legível, assinado e com CRM; acompanha o paciente e o receptor também assina." },
      { etapa: "Transporte", texto: "Paciente grave: ambulância de suporte avançado com médico." },
      { etapa: "Registrar", texto: "No prontuário de origem, todas as ocorrências da transferência." },
    ],
    caso: {
      titulo: "Transferência de IAM para angioplastia",
      historia: "Homem, 61 anos, IAM com supra de parede anterior em hospital sem hemodinâmica. Recebeu fibrinolítico às 10h20. Às 11h30, persiste supra e dor (falha da fibrinólise). Precisa de angioplastia de resgate.",
      raciocinio: [
        "Falha da fibrinólise: transferência imediata para angioplastia de resgate.",
        "Estabilizar, acionar regulação e falar diretamente com o hemodinamicista que vai receber.",
        "Ambulância de suporte avançado com médico; relatório completo acompanha o paciente.",
      ],
      registro: `RELATÓRIO DE TRANSFERÊNCIA

Paciente: ____________________, 61 anos. Documento: ________.
Origem: Hospital ________. Destino: Hospital ________ (hemodinâmica).
Médico receptor: Dr(a). ________, contato às 11h40, de acordo com a transferência. Regulação: protocolo nº ________.

Motivo: IAM com supra de ST de parede anterior (início da dor 08h50), falha de fibrinólise. Indicação de angioplastia de resgate.

Tratamento realizado: AAS 300 mg (09h35), clopidogrel 300 mg (09h35), enoxaparina 30 mg EV + 1 mg/kg SC (09h40), tenecteplase 40 mg (10h20). Às 11h30: dor persistente e redução do supra < 50%.

Estado na saída (12h05): PA 118/76 mmHg, FC 96 bpm, SpO2 96% com O2 2 L/min, Glasgow 15, Killip I. Acesso venoso em MSE.
ECGs e exames em anexo. Transporte em USA com médico.

Termo de consentimento assinado pela esposa.

______________________________
Médico transferente — CRM ___/__

Recebido por: ______________________ CRM ___/__ Data/hora: ________`,
      rotuloRegistro: "Modelo de relatório de transferência",
    },
  },

  "documentar-prontuario": {
    passoAPasso: [
      { etapa: "Identificar", texto: "Nome completo, data de nascimento, nome da mãe; horário de chegada e de atendimento." },
      { etapa: "Subjetivo", texto: "Queixa e duração, história, antecedentes, medicações, alergias." },
      { etapa: "Objetivo", texto: "Sinais vitais com horário, exame físico dirigido, inclusive achados negativos importantes." },
      { etapa: "Avaliação", texto: "Hipótese diagnóstica (e diferenciais afastados)." },
      { etapa: "Plano", texto: "Exames, prescrição, orientações, encaminhamentos e quem foi comunicado (nome e horário)." },
      { etapa: "Reavaliações", texto: "Cada uma com horário e resposta ao tratamento." },
      { etapa: "Desfecho", texto: "Alta (com sinais vitais e orientações), internação, transferência ou óbito. Assinatura e CRM." },
    ],
    caso: {
      titulo: "Evolução de plantão bem documentada",
      historia: "Paciente com cólica renal atendido no plantão noturno, medicado, reavaliado e liberado.",
      raciocinio: [
        "Achados negativos importantes também protegem: afastar sinais de infecção e de obstrução complicada.",
        "Horários mostram a agilidade do atendimento.",
        "Sinais vitais e orientações na alta mostram que o paciente saiu estável e informado.",
      ],
      registro: `23h10 — Chegada. 23h18 — Atendimento.
S: Homem, 38 anos. Dor lombar E em cólica há 3 h, irradiada para o flanco e região inguinal, com náusea. Sem febre, sem disúria. Episódio semelhante há 2 anos. Nega alergias, sem medicações contínuas.
O: PA 142/88 mmHg, FC 98 bpm, T 36,6 °C, SpO2 98%. Inquieto por dor. Giordano positivo à E. Abdome sem sinais de peritonite.
EAS: hematúria, sem leucocitúria ou nitrito. Creatinina 0,9 mg/dL.
A: cólica renal E, sem sinais de infecção ou insuficiência renal.
P: dipirona 1 g EV + cetoprofeno 100 mg EV + ondansetrona 4 mg EV às 23h25.
00h15 — Reavaliação: dor 1/10, sem náusea, aceitando VO. PA 128/80 mmHg, FC 80 bpm.
Alta às 00h30 com analgésico, AINE por 5 dias, tansulosina, USG ambulatorial. Orientado por escrito a retornar se febre, dor que não melhora, vômitos ou pouca urina. Paciente refere ter entendido.
Dr(a). ________ — CRM ___/__`,
      rotuloRegistro: "Modelo de evolução (SOAP)",
    },
  },

  "comunicar-obito": {
    passoAPasso: [
      { etapa: "Preparar", texto: "Confirmar nome do paciente e quem é o familiar; rever o caso; chamar alguém da equipe (enfermagem, psicologia, serviço social)." },
      { etapa: "Local", texto: "Sala reservada, todos sentados, celular no silencioso." },
      { etapa: "Perceber", texto: "Perguntar o que a família já sabe do que aconteceu." },
      { etapa: "Anunciar", texto: "Avisar que a notícia é difícil e dizer de forma direta: “ele morreu”. Evitar “partiu”, “não resistiu” sem dizer a palavra." },
      { etapa: "Acolher", texto: "Silêncio, tempo, água, lenço. Responder perguntas sem jargão." },
      { etapa: "Próximos passos", texto: "Declaração de óbito (ou IML/SVO), liberação do corpo, possibilidade de ver o corpo, documentos." },
      { etapa: "Declaração de óbito", texto: "Morte natural com assistência: plantonista ou médico assistente. Violenta ou suspeita: IML. Natural sem assistência: SVO." },
    ],
    caso: {
      titulo: "Comunicar óbito após parada cardiorrespiratória",
      historia: "Homem, 74 anos, chegou em parada cardiorrespiratória após mal súbito em casa. Reanimação por 30 minutos sem retorno da circulação. A filha aguarda na recepção. Cardiopata conhecido, sem sinais de violência.",
      raciocinio: [
        "Morte natural com doença conhecida, assistida no serviço: o plantonista pode emitir a declaração de óbito.",
        "Se houvesse qualquer suspeita de causa externa (queda, trauma, intoxicação), a declaração seria do IML.",
        "Comunicar com SPIKES, em local reservado e com outro profissional.",
      ],
      registro: `Exemplo de fala:

“Boa tarde, sou o Dr. ___, médico que atendeu seu pai. Você pode me contar o que sabe do que aconteceu em casa?”
(ouvir)
“Infelizmente, eu tenho uma notícia muito difícil. Seu pai chegou aqui com o coração parado. Nós fizemos todas as manobras de reanimação por 30 minutos, mas o coração não voltou a bater. Seu pai morreu.”
(silêncio, acolher, dar tempo)
“Ele não sentiu dor durante o atendimento. Você quer vê-lo? Posso te explicar o que vem agora: eu vou fazer a declaração de óbito, e a assistente social vai te ajudar com os próximos passos.”

Registro no prontuário:
Paciente admitido às 15h10 em PCR (assistolia). RCP por 30 min (adrenalina 1 mg a cada 4 min, 7 doses), sem RCE. Óbito constatado às 15h42. Sem sinais de violência; cardiopatia isquêmica conhecida.
Comunicação à filha às 15h55, em sala reservada, com a enfermeira ___. Declaração de óbito emitida.`,
      rotuloRegistro: "Exemplo de fala e de registro",
    },
  },
};
