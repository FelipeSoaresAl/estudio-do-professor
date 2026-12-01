/* App 1 — Planejador BNCC: monta o pedido, lê a resposta e gera Word e PDF. */
(function () {
  const E = window.Estudio;

  // ---------- o pedido (prompt) ----------
  E.pedidoPlano = function (f) {
    const ei = f.etapa === "EI";
    const habs = E.listaHabilidades(f.habilidades);
    const esquema = Object.assign({}, ei ? ESQUEMA_EI : ESQUEMA_EF, f.dcrc ? { referencial: "BNCC e DCRC" } : {});
    return [
      `Você é um(a) planejador(a) pedagógico(a) experiente da rede pública municipal de Sobral-CE. Monte um ${ei ? "PLANO DE EXPERIÊNCIAS" : "PLANO DE ENSINO com SEQUÊNCIA DE AULAS"} completo para o(a) professor(a), seguindo as regras abaixo.`,
      ``,
      `DADOS DO PLANO`,
      `- Turma: ${f.turma}${f.comps ? " | Componente(s): " + f.comps : ""}`,
      f.tema ? `- Tema: ${f.tema}` : `- Tema: o professor não definiu. Escolha você um tema concreto e significativo para a turma, ligado à necessidade e à marca local; preencha "tema" com ele, "tema_sugerido_pela_ia" com true e "outros_temas" com 2 alternativas diferentes.`,
      `- Número de ${ei ? "encontros/experiências" : "aulas"}: ${f.nAulas}, de ${f.duracao} minutos cada`,
      `- A turma, de forma geral (sem dados pessoais): ${f.perfil || "não informado"}`,
      `- Necessidade ou interesse que move o plano: ${f.necessidade || "não informado"}`,
      `- Marca local (lugar, prática ou saber de Sobral que entra na aula): ${f.marca || "sugira, marcando [CONFERIR]"}`,
      `- Recursos disponíveis: ${f.recursos || "lousa, caderno, cópias impressas e materiais simples"}`,
      ``,
      ei ? `OBJETIVOS DE APRENDIZAGEM E DESENVOLVIMENTO DA BNCC (use só estes, com código e texto exatos):` : `HABILIDADES DA BNCC (use só estas, com código e texto exatos):`,
      habs,
      ``,
      ...(f.dcrc ? [
        `REFERENCIAL DO CEARÁ: DCRC (Documento Curricular Referencial do Ceará)`,
        ei ? `A rede trabalha com o DCRC. Use as práticas pedagógicas sugeridas pelo DCRC para cada objetivo como base das experiências:` : `A rede trabalha com o DCRC. Os conteúdos de cada aula devem desenvolver o objeto de conhecimento e os objetos específicos do DCRC de cada habilidade. Diga, em cada aula, qual objeto específico ela trabalha:`,
        E.textoDCRC(f.habilidades),
        `Preencha "referencial" com "BNCC e DCRC".`,
        ``,
      ] : []),
      `BOAS PRÁTICAS OBRIGATÓRIAS`,
      ...E.regrasBase(f.etapa).map((r, i) => `${i + 1}. ${r}`),
      ei
        ? `${E.regrasBase(f.etapa).length + 1}. Fio condutor: objetivo → o que as crianças vivem (com o corpo, a fala, a brincadeira) → o que o professor observa e registra. Cada experiência tem: roda de conversa e convite; brincadeira ou investigação em cantos, com apoio para quem precisa e desafio para quem quer mais; roda final com registro.`
        : `${E.regrasBase(f.etapa).length + 1}. Alinhamento construtivo (fio condutor): o verbo da habilidade é o que o aluno faz na atividade e o que a verificação cobra. Cada aula tem 3 momentos: (1) acolhida e disparador, 10 a 15 min; (2) desenvolvimento ativo com Trilha A (com apoio) e Trilha B (com desafio), sem rótulos; (3) ponto de encontro com síntese e verificação, 10 a 15 min. Os tempos somam a duração da aula.`,
      `${E.regrasBase(f.etapa).length + 2}. ${ei ? "Avaliação por observação: pauta com 3 a 5 itens observáveis e o que vai para o portfólio. Sem notas." : "Avaliação formativa: critérios claros, rubrica em 4 níveis ligada à habilidade e uma ideia de feedback que faz avançar."}`,
      `${E.regrasBase(f.etapa).length + 3}. Em "uso_da_ia", diga com honestidade o que a IA ajudou a fazer e o que fica com o professor (decisões, revisão, mediação).`,
      ``,
      `FORMATO DA RESPOSTA`,
      `Responda SOMENTE com um único bloco de código JSON válido, sem nenhum texto antes ou depois, seguindo exatamente esta estrutura (troque os textos de exemplo pelo conteúdo real; repita os itens de "aulas" até completar ${f.nAulas}):`,
      "```json",
      JSON.stringify(esquema, null, 1),
      "```",
    ].join("\n");
  };

  const ESQUEMA_EF = {
    titulo: "Título curto e atraente do plano",
    turma: "3º ano do Ensino Fundamental",
    componentes: ["Língua Portuguesa"],
    tema: "...",
    tema_sugerido_pela_ia: false,
    outros_temas: [],
    duracao_aula_min: 50,
    justificativa: "2 a 3 frases: por que este plano, ligado à necessidade da turma",
    habilidades: [{ codigo: "EF35LP03", texto: "texto exato da BNCC" }],
    objetivos: ["Verbo observável + conteúdo + condição (ex.: Identificar a ideia central de um causo do bairro, recontando-o em uma frase)"],
    fio_condutor: { objetivo: "...", o_que_o_aluno_faz: "...", como_verifico: "..." },
    marca_local: "... [CONFERIR] quando houver fato, data ou número",
    aulas: [{
      numero: 1, titulo: "...", objetivo: "...",
      momentos: [
        { nome: "Acolhida e disparador", tempo_min: 10, descricao: "o que o professor faz e o que os alunos fazem" },
        { nome: "Desenvolvimento ativo", tempo_min: 30, descricao: "...", trilha_a: "com apoio: ...", trilha_b: "com desafio: ..." },
        { nome: "Ponto de encontro", tempo_min: 10, descricao: "síntese e verificação" },
      ],
      recursos: ["lousa", "cópias"], verificacao: "como sei que aprenderam nesta aula", tarefa_de_casa: "opcional, sem depender de internet",
    }],
    avaliacao: {
      formativa: "como acompanhar ao longo das aulas",
      instrumento_final: "...",
      rubrica: [{ criterio: "...", nivel_1: "ainda não...", nivel_2: "...", nivel_3: "...", nivel_4: "..." }],
      feedback: "exemplo de devolutiva que faz avançar",
    },
    inclusao: "adaptações e apoios (DUA), sem rótulos",
    familias: "como envolver as famílias (opcional)",
    uso_da_ia: "o que a IA ajudou e o que fica com o professor",
    conferir: ["lista de tudo o que foi marcado [CONFERIR]"],
  };
  const ESQUEMA_EI = {
    titulo: "Título curto do plano de experiências",
    turma: "Crianças pequenas (4 e 5 anos)",
    campos_de_experiencia: ["O eu, o outro e o nós"],
    tema: "...",
    tema_sugerido_pela_ia: false,
    outros_temas: [],
    duracao_aula_min: 40,
    justificativa: "2 a 3 frases",
    habilidades: [{ codigo: "EI03EO01", texto: "texto exato da BNCC" }],
    objetivos: ["o que as crianças vão viver e desenvolver"],
    fio_condutor: { objetivo: "...", o_que_o_aluno_faz: "o que as crianças vivem", como_verifico: "o que observo e registro" },
    marca_local: "brincadeira, cantiga, lugar ou saber das famílias daqui [CONFERIR]",
    aulas: [{
      numero: 1, titulo: "...", objetivo: "...",
      momentos: [
        { nome: "Roda de conversa e convite", tempo_min: 10, descricao: "..." },
        { nome: "Brincadeira ou investigação em cantos", tempo_min: 20, descricao: "...", trilha_a: "apoio para quem precisa: ...", trilha_b: "desafio para quem quer mais: ..." },
        { nome: "Roda final e registro", tempo_min: 10, descricao: "..." },
      ],
      recursos: ["materiais não estruturados"], verificacao: "o que observo nesta experiência", tarefa_de_casa: "",
    }],
    avaliacao: {
      formativa: "pauta de observação ao longo das experiências",
      instrumento_final: "registro e portfólio",
      rubrica: [{ criterio: "item observável", nivel_1: "ainda não observado", nivel_2: "com apoio", nivel_3: "às vezes, sozinho(a)", nivel_4: "com autonomia" }],
      feedback: "como contar às famílias o que a criança viveu",
    },
    inclusao: "...", familias: "...", uso_da_ia: "...", conferir: ["..."],
  };

  // ---------- do JSON ao documento ----------
  E.planoParaDoc = function (p, autor) {
    const ei = /infantil|beb|crian/i.test(p.turma || "") || (p.habilidades || []).some((h) => /^EI/.test(h.codigo || ""));
    const B = [];
    const comps = (p.componentes || p.campos_de_experiencia || []).join(", ");
    B.push({ t: "meta", rows: [
      ["Turma", p.turma || ""],
      ...(/DCRC/i.test(p.referencial || "") ? [["Referencial", "BNCC e DCRC (Documento Curricular Referencial do Ceará)"]] : []),
      [ei ? "Campos de experiência" : "Componente(s)", comps],
      ["Tema", p.tema || ""],
      [ei ? "Experiências" : "Aulas", `${(p.aulas || []).length} × ${p.duracao_aula_min || "?"} min`],
      ["Professor(a)", autor || "________________________________"],
    ] });
    if (p.tema_sugerido_pela_ia) B.push({ t: "box", cor: "amarelo", title: "Tema sugerido pela IA: confira se combina com a sua turma", items: [`Tema escolhido: ${p.tema || ""}`].concat((p.outros_temas || []).filter(Boolean).map((t) => "Outra ideia: " + t)).concat(["Prefere outro? Escreva o tema no Planejador e gere o plano de novo."]) });
    if (p.justificativa) { B.push({ t: "h1", x: "1. Justificativa" }); B.push({ t: "p", x: p.justificativa }); }
    B.push({ t: "h1", x: ei ? "2. Objetivos de aprendizagem e desenvolvimento (BNCC)" : /DCRC/i.test(p.referencial || "") ? "2. Habilidades (BNCC e DCRC)" : "2. Habilidades da BNCC" });
    B.push({ t: "table", head: ["Código", ei ? "Objetivo (texto oficial)" : "Habilidade (texto oficial)"], widths: [18, 82], rows: (p.habilidades || []).map((h) => {
      const of = E.porCodigo(h.codigo);
      return [`**${(h.codigo || "").toUpperCase()}**`, of ? of.t + (of.ce ? "  (habilidade própria do DCRC)" : "") : (h.texto || "") + "  (ATENÇÃO: código não encontrado na BNCC; confira)"];
    }) });
    const dc = /DCRC/i.test(p.referencial || "") && E.dcrcPronto() ? (p.habilidades || []).map((h) => [(h.codigo || "").toUpperCase(), E.dcrc((h.codigo || "").toUpperCase())]).filter((x) => x[1]) : [];
    if (dc.length) {
      B.push({ t: "h2", x: ei ? "Práticas pedagógicas sugeridas pelo DCRC (Ceará)" : "Objetos de conhecimento do DCRC (Ceará)" });
      B.push(ei
        ? { t: "table", head: ["Código", "Práticas pedagógicas sugeridas (DCRC)"], widths: [18, 82], rows: dc.map(([c, d]) => [`**${c}**`, d.p || ""]) }
        : { t: "table", head: ["Código", "Objeto de conhecimento", "Objetos específicos (DCRC)"], widths: [16, 30, 54], rows: dc.map(([c, d]) => [`**${c}**`, d.o || "", d.x || ""]) });
    }
    if ((p.objetivos || []).length) { B.push({ t: "h2", x: "Objetivos do plano" }); B.push({ t: "ul", items: p.objetivos }); }
    if (p.fio_condutor) {
      B.push({ t: "h1", x: "3. Fio condutor" });
      B.push({ t: "table", head: ["Objetivo", ei ? "O que as crianças vivem" : "O que o aluno faz", ei ? "O que observo e registro" : "Como verifico"], widths: [33, 34, 33], rows: [[p.fio_condutor.objetivo || "", p.fio_condutor.o_que_o_aluno_faz || "", p.fio_condutor.como_verifico || ""]] });
    }
    if (p.marca_local) B.push({ t: "box", cor: "verde", title: "Marca de Sobral", x: p.marca_local });
    B.push({ t: "h1", x: ei ? "4. Sequência de experiências" : "4. Sequência de aulas" });
    (p.aulas || []).forEach((a) => {
      B.push({ t: "h2", x: `${ei ? "Experiência" : "Aula"} ${a.numero || ""} — ${a.titulo || ""}` });
      if (a.objetivo) B.push({ t: "p", x: `**Objetivo:** ${a.objetivo}` });
      B.push({ t: "table", head: ["Momento", "Tempo", "O que acontece"], widths: [22, 10, 68], rows: (a.momentos || []).map((m) => {
        const tr = [m.descricao || ""];
        if (m.trilha_a) tr.push("**Trilha A (com apoio):** " + m.trilha_a.replace(/^com apoio:\s*/i, ""));
        if (m.trilha_b) tr.push("**Trilha B (com desafio):** " + m.trilha_b.replace(/^com desafio:\s*/i, ""));
        return [`**${m.nome || ""}**`, (m.tempo_min || "") + " min", tr.join("\n")];
      }) });
      const extra = [];
      if ((a.recursos || []).length) extra.push(["Recursos", a.recursos.join(", ")]);
      if (a.verificacao) extra.push([ei ? "O que observar" : "Verificação", a.verificacao]);
      if (a.tarefa_de_casa) extra.push(["Para casa", a.tarefa_de_casa]);
      if (extra.length) B.push({ t: "meta", rows: extra });
    });
    const av = p.avaliacao || {};
    B.push({ t: "h1", x: ei ? "5. Observação e registro" : "5. Avaliação" });
    if (av.formativa) B.push({ t: "p", x: `**${ei ? "Acompanhamento" : "Formativa"}:** ${av.formativa}` });
    if (av.instrumento_final) B.push({ t: "p", x: `**${ei ? "Registro" : "Instrumento"}:** ${av.instrumento_final}` });
    if ((av.rubrica || []).length) {
      B.push({ t: "h2", x: ei ? "Pauta de observação" : "Rubrica" });
      B.push({ t: "table", head: ["Critério", "Nível 1", "Nível 2", "Nível 3", "Nível 4"], widths: [20, 20, 20, 20, 20], rows: av.rubrica.map((r) => [`**${r.criterio || ""}**`, r.nivel_1 || "", r.nivel_2 || "", r.nivel_3 || "", r.nivel_4 || ""]) });
    }
    if (av.feedback) B.push({ t: "box", cor: "azul", title: ei ? "Para contar às famílias" : "Feedback que faz avançar", x: av.feedback });
    if (p.inclusao) { B.push({ t: "h1", x: "6. Inclusão e equidade" }); B.push({ t: "p", x: p.inclusao }); }
    if (p.familias) { B.push({ t: "h2", x: "Famílias" }); B.push({ t: "p", x: p.familias }); }
    B.push({ t: "h1", x: "7. Uso da IA e curadoria do professor" });
    B.push({ t: "p", x: p.uso_da_ia || "" });
    const conf = (p.conferir || []).filter((x) => x && x !== "...");
    if (conf.length) B.push({ t: "box", cor: "amarelo", title: "Para conferir antes de usar [CONFERIR]", items: conf });
    B.push({ t: "box", cor: "cinza", title: "Revisão do professor", x: "Li, corrigi e aprovei este plano. O que mudei em relação à versão da IA: ____________________________________________" });
    return { titulo: p.titulo || "Plano de ensino", subtitulo: `${p.turma || ""}${comps ? " • " + comps : ""} • Estúdio do Professor — Planejador BNCC`, blocos: B };
  };
})();
