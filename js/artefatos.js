/* App 2 — Fábrica de Artefatos: do plano de aula aos materiais da sala. */
(function () {
  const E = window.Estudio;

  E.TIPOS = {
    slides: { nome: "Slides da aula", desc: "Apresentação para o projetor, com a fala do professor nas notas.", saidas: ["pptx", "pdf"] },
    caderno: { nome: "Caderno de atividades", desc: "Atividades para imprimir, com apoio e desafio e autoavaliação.", saidas: ["docx", "pdf"] },
    avaliacao: { nome: "Avaliação", desc: "Questões com gabarito comentado, matriz por habilidade e rubrica.", saidas: ["docx", "pdf"] },
    jogo_virtual: { nome: "Jogo virtual", desc: "Quiz ou jogo da memória para o projetor ou computador (arquivo HTML, funciona sem internet).", saidas: ["html"] },
    jogo_desplugado: { nome: "Jogo desplugado", desc: "Cartas ou trilha para imprimir e recortar, com regras.", saidas: ["pdf", "docx"] },
    video: { nome: "Vídeo da aula", desc: "Vídeo ilustrado no Gemini Notebook e a proposta pedagógica para usá-lo: antes, durante (pausas) e depois.", saidas: ["docx", "pdf"] },
  };

  // resumo do plano que entra no pedido
  E.resumoPlano = function (plano) {
    if (typeof plano === "string") return plano.trim().slice(0, 7000);
    const p = plano, L = [];
    L.push(`Título: ${p.titulo || ""}`, `Turma: ${p.turma || ""}`, `Componentes/campos: ${(p.componentes || p.campos_de_experiencia || []).join(", ")}`, `Tema: ${p.tema || ""}`);
    L.push("Habilidades/objetivos da BNCC (use só estes, com código e texto exatos):");
    (p.habilidades || []).forEach((h) => { const of = E.porCodigo(h.codigo); L.push(`(${h.codigo}) ${of ? of.t : h.texto}`); });
    if (/DCRC/i.test(p.referencial || "") && E.dcrcPronto()) {
      L.push("Referencial: BNCC e DCRC (Documento Curricular Referencial do Ceará). O material deve trabalhar estes objetos do DCRC:");
      L.push(E.textoDCRC((p.habilidades || []).map((h) => ({ c: (h.codigo || "").toUpperCase() }))));
    }
    if ((p.objetivos || []).length) L.push("Objetivos: " + p.objetivos.join(" | "));
    if (p.fio_condutor) L.push(`Fio condutor: ${p.fio_condutor.objetivo} → ${p.fio_condutor.o_que_o_aluno_faz} → ${p.fio_condutor.como_verifico}`);
    if (p.marca_local) L.push("Marca local: " + p.marca_local);
    (p.aulas || []).forEach((a) => L.push(`Aula ${a.numero}: ${a.titulo} — ${a.objetivo || ""}`));
    return L.join("\n");
  };
  // aulas do plano: [{n, titulo}] (JSON do Planejador ou texto com "Aula 1", "Aula 2"...)
  E.aulasDoPlano = function (plano) {
    if (!plano) return [];
    if (typeof plano !== "string") return (plano.aulas || []).map((a, i) => ({ n: +a.numero || i + 1, titulo: a.titulo || "" }));
    const vistos = new Map();
    for (const m of plano.matchAll(/\b(?:aula|encontro|experi[eê]ncia)\s*(\d{1,2})\s*[:\-–—.]?\s*([^\n]{0,70})/gi)) { const n = +m[1]; if (n > 0 && n < 30 && !vistos.has(n)) vistos.set(n, m[2].trim()); }
    return [...vistos.entries()].sort((a, b) => a[0] - b[0]).map(([n, titulo]) => ({ n, titulo }));
  };
  const detalhe = (a) => {
    const L = [`AULA ${a.numero}: ${a.titulo || ""}`, `Objetivo da aula: ${a.objetivo || ""}`];
    (a.momentos || []).forEach((m) => { L.push(`- ${m.nome} (${m.tempo_min} min): ${m.descricao || ""}`); if (m.trilha_a) L.push(`  Trilha A (com apoio): ${m.trilha_a}`); if (m.trilha_b) L.push(`  Trilha B (com desafio): ${m.trilha_b}`); });
    if ((a.recursos || []).length) L.push(`Recursos: ${a.recursos.join(", ")}`);
    if (a.verificacao) L.push(`Verificação: ${a.verificacao}`);
    if (a.tarefa_de_casa) L.push(`Tarefa de casa: ${a.tarefa_de_casa}`);
    return L.join("\n");
  };
  // bloco do pedido que amarra o artefato a uma aula (ou à sequência inteira)
  E.blocoAula = function (plano, tipo, aula) {
    const lista = E.aulasDoPlano(plano); const T = lista.length;
    if (!T || !aula) return [];
    const nome = { slides: "Os slides", caderno: "As atividades do caderno", avaliacao: "A avaliação", jogo_virtual: "O jogo", jogo_desplugado: "O jogo", video: "O vídeo e a proposta" }[tipo] || "O material";
    if (aula === "todas") {
      const L = [`SEQUÊNCIA COMPLETA (${T} aulas): o artefato serve para a sequência inteira, na ordem das aulas.`];
      if (typeof plano !== "string") (plano.aulas || []).forEach((a) => L.push("", detalhe(a)));
      L.push("", tipo === "slides" ? `${nome} acompanham as ${T} aulas, na ordem: abra cada aula com um slide divisor "Aula N — título" e faça pelo menos 4 slides por aula, seguindo os momentos de cada uma. Não misture conteúdos de aulas diferentes.`
        : tipo === "avaliacao" ? `${nome} cobre o que foi trabalhado nas ${T} aulas, com questões de todas elas, na ordem em que os conteúdos aparecem.`
        : `${nome} acompanha a progressão das ${T} aulas, do mais simples ao mais complexo, na ordem da sequência.`);
      return L;
    }
    const n = +aula, i = lista.findIndex((x) => x.n === n); if (i < 0) return [];
    const L = [`AULA PARA ESTE ARTEFATO: Aula ${n} de ${T}${lista[i].titulo ? " — " + lista[i].titulo : ""}.`];
    if (typeof plano !== "string") { const a = (plano.aulas || []).find((x) => (+x.numero || 0) === n) || plano.aulas[i]; L.push(detalhe(a)); }
    else L.push(`Use SOMENTE o que o plano acima prevê para a Aula ${n}.`);
    if (i > 0) L.push(`Antes desta, a turma já fez a Aula ${lista[i - 1].n}${lista[i - 1].titulo ? " (" + lista[i - 1].titulo + ")" : ""}.`);
    if (i < T - 1) L.push(`Depois virá a Aula ${lista[i + 1].n}${lista[i + 1].titulo ? " (" + lista[i + 1].titulo + ")" : ""}: não antecipe o conteúdo dela.`);
    L.push(tipo === "slides" ? `${nome} são DESTA aula: sigam os momentos dela na ordem e com o mesmo conteúdo (acolhida e disparador → desenvolvimento, com as Trilhas A e B → ponto de encontro e verificação). Na capa, o subtítulo traz "Aula ${n} de ${T}".${i > 0 ? " Comece retomando em 1 slide o que foi visto na aula anterior." : ""}`
      : tipo === "avaliacao" ? `${nome} verifica o que ESTA aula trabalhou (a verificação prevista acima), sem cobrar o que ainda não foi ensinado.`
      : tipo === "video" ? `${nome} servem a ESTA aula, no momento indicado em "Para quem é o vídeo".`
      : `${nome} serve ao desenvolvimento e à verificação DESTA aula, no nível dela, sem antecipar as próximas.`);
    return L;
  };
  E.etapaDoPlano = function (plano) {
    const t = typeof plano === "string" ? plano : JSON.stringify(plano);
    if (/\bEI0[1-3][A-Z]{2}\d{2}\b|infantil|creche|pré-escola/i.test(t)) return "EI";
    if (/\bEF0[6-9]|\bEF(67|69|89)|[6-9]º ano/i.test(t)) return "AF";
    return "AI";
  };

  const ESQ = {
    slides: (o) => ({
      titulo: "Título da apresentação",
      slides: [
        { tipo: "capa", titulo: "...", subtitulo: "turma e tema" },
        { tipo: "conteudo", titulo: "...", topicos: ["frase curta", "frase curta"], fala_do_professor: "o que o professor diz ou pergunta neste slide" },
        { tipo: "pergunta", titulo: "Pergunta para a turma", topicos: ["a pergunta"], fala_do_professor: "..." },
        { tipo: "atividade", titulo: "Mãos à obra", topicos: ["passo 1", "passo 2"], fala_do_professor: "..." },
        { tipo: "fechamento", titulo: "O que aprendemos", topicos: ["..."], fala_do_professor: "..." },
      ],
    }),
    caderno: () => ({
      titulo: "Caderno de atividades — ...",
      apresentacao: "1 parágrafo curto para a criança, em linguagem simples",
      atividades: [{ numero: 1, titulo: "...", habilidade: "EF35LP03", texto_de_apoio: "texto curto ou situação (opcional)", instrucao: "o que fazer, em frase simples", itens: [{ enunciado: "...", linhas: 3 }], apoio: "dica para quem precisa", desafio: "para quem quer ir além" }],
      autoavaliacao: ["Eu consigo ...", "Eu já sei ..."],
    }),
    avaliacao: () => ({
      titulo: "Avaliação — ...",
      instrucoes: "orientações para o estudante",
      questoes: [
        { numero: 1, habilidade: "EF35LP03", tipo: "multipla", texto_base: "texto ou situação (opcional)", enunciado: "...", alternativas: ["A) ...", "B) ...", "C) ...", "D) ..."], resposta_correta: "B", comentario: "por que B está certa e o que cada erro revela" },
        { numero: 2, habilidade: "EF35LP03", tipo: "aberta", enunciado: "...", linhas: 4, resposta_esperada: "...", comentario: "..." },
      ],
      matriz: [{ habilidade: "EF35LP03", questoes: [1, 2], o_que_avalia: "..." }],
      rubrica: [{ criterio: "...", nivel_1: "...", nivel_2: "...", nivel_3: "...", nivel_4: "..." }],
    }),
    jogo_virtual_quiz: () => ({ titulo: "...", tipo: "quiz", instrucoes: "como jogar, em 2 frases", perguntas: [{ pergunta: "...", alternativas: ["...", "...", "...", "..."], correta: 0, feedback: "explicação curta da resposta certa" }] }),
    jogo_virtual_memoria: () => ({ titulo: "...", tipo: "memoria", instrucoes: "...", pares: [{ a: "palavra, conta ou pergunta", b: "par correspondente" }] }),
    video: () => ({
      titulo: "Proposta pedagógica do vídeo — ...",
      publico: "para quem é o vídeo",
      objetivo: "o que o vídeo ajuda a aprender (ligado à habilidade do plano)",
      habilidade: "EF35LP03",
      duracao_sugerida_min: 4,
      roteiro_do_video: ["cena 1: ...", "cena 2: ...", "cena 3: ..."],
      antes: { pergunta_disparadora: "...", combinados: "como a turma assiste (ex.: olhos na tela, guardar a pergunta)" },
      durante: { pausas: [{ quando: "depois da cena ...", pergunta: "...", resposta_esperada: "..." }] },
      depois: { atividade: "o que as crianças fazem sem IA, logo após o vídeo", verificacao: "como sei que aprenderam" },
      apoio: "para quem tem mais dificuldade", desafio: "para quem quer ir além",
      acessibilidade: ["legendas ligadas", "rever trechos", "descrever imagens em voz alta"],
      cuidados: ["assistir inteiro antes da aula", "conferir fatos e o que aparece nas imagens", "nenhum estudante filmado ou citado"],
    }),
    jogo_desplugado_cartas: () => ({ titulo: "...", tipo: "cartas", objetivo: "...", jogadores: "2 a 4 por grupo", materiais: ["cartas recortadas"], regras: ["passo 1", "passo 2"], cartas: [{ titulo: "Carta 1", texto: "pergunta ou desafio", resposta: "resposta esperada (fica no gabarito)" }], variacao_apoio: "...", variacao_desafio: "..." }),
    jogo_desplugado_trilha: () => ({ titulo: "...", tipo: "trilha", objetivo: "...", jogadores: "2 a 4", materiais: ["tabuleiro", "dado", "pinos", "cartas"], regras: ["..."], casas_especiais: [{ casa: 5, acao: "Pegue uma carta" }, { casa: 9, acao: "Volte 2 casas" }], cartas: [{ titulo: "Carta 1", texto: "pergunta ou desafio", resposta: "..." }], variacao_apoio: "...", variacao_desafio: "..." }),
  };

  E.pedidoArtefato = function (tipo, plano, op) {
    const etapa = E.etapaDoPlano(plano);
    const n = op.quantidade;
    const espec = {
      slides: `SLIDES para o professor projetar ${op.aula === "todas" ? "ao longo da sequência de aulas" : "em uma aula"} (${n || 10} slides). Frases curtas (no máximo 6 tópicos por slide, até 12 palavras cada), uma ideia por slide, perguntas que façam a turma pensar, um slide de atividade e um de fechamento. A fala do professor vai em "fala_do_professor".`,
      caderno: `CADERNO DE ATIVIDADES para imprimir (${n || 4} atividades), em ordem crescente de dificuldade, cada uma ligada a uma habilidade do plano. Linguagem que a criança entende; "apoio" ajuda quem precisa e "desafio" puxa quem avança, sem rótulos. Termine com autoavaliação em frases "Eu consigo...".`,
      avaliacao: `AVALIAÇÃO com ${n || 8} questões contextualizadas (misture múltipla escolha e abertas), cada uma ligada a uma habilidade do plano e cobrando o verbo da habilidade. Alternativas plausíveis, sem pegadinhas; comentário explicando o acerto e o que cada erro revela; matriz por habilidade e rubrica em 4 níveis para as questões abertas.`,
      jogo_virtual: op.sub === "memoria"
        ? `JOGO DA MEMÓRIA VIRTUAL com ${n || 8} pares (a carta A combina com a carta B: palavra e imagem descrita em texto, conta e resultado, pergunta e resposta). Textos curtos (até 8 palavras por carta).`
        : `QUIZ VIRTUAL com ${n || 10} perguntas de múltipla escolha (4 alternativas, uma correta, índice começando em 0), em ordem crescente de dificuldade, com feedback curto e encorajador. O professor projeta e a turma responde junta.`,
      video: `PROPOSTA PEDAGÓGICA DE USO DE UM VÍDEO curto (cerca de ${n || 4} minutos), ${({ abertura: "para abrir a aula com a turma", revisao: "para retomar e revisar o conteúdo com a turma", familias: "para apresentar às famílias o que a turma vai aprender", professor: "para o professor estudar o tema antes da aula" })[op.sub || "abertura"]}. O vídeo será gerado pelo professor no Gemini Notebook a partir do plano; você escreve o roteiro sugerido (3 a 6 cenas) e como usar o vídeo na aula: antes, pausas com perguntas durante a exibição, atividade e verificação depois (sem IA para as crianças), apoio, desafio, acessibilidade e cuidados.`,
      jogo_desplugado: op.sub === "trilha"
        ? `JOGO DE TRILHA DESPLUGADO para imprimir: tabuleiro de 30 casas (você só define as casas especiais), ${n || 18} cartas de perguntas ou desafios ligados às habilidades, regras simples e variações de apoio e desafio.`
        : `JOGO DE CARTAS DESPLUGADO para imprimir e recortar: ${n || 18} cartas de perguntas ou desafios ligados às habilidades, regras simples para grupos, e variações de apoio e desafio.`,
    }[tipo];
    const chave = tipo === "jogo_virtual" ? "jogo_virtual_" + (op.sub || "quiz") : tipo === "jogo_desplugado" ? "jogo_desplugado_" + (op.sub || "cartas") : tipo;
    const regras = E.regrasBase(etapa);
    if (etapa === "AI" && tipo === "jogo_virtual") regras.push("O jogo virtual não usa IA: é um arquivo simples que o professor projeta e conduz com a turma.");
    return [
      `Você é um(a) especialista em materiais didáticos da rede pública de Sobral-CE. Crie o artefato abaixo a partir do PLANO DE AULA, mantendo o mesmo objetivo e as mesmas habilidades (fio condutor).`,
      ``,
      `ARTEFATO: ${espec}`,
      op.extra ? `PEDIDO DO PROFESSOR: ${op.extra}` : ``,
      ``,
      `PLANO DE AULA`,
      E.resumoPlano(plano),
      ``,
      ...(() => { const b = E.blocoAula(plano, tipo, op.aula); return b.length ? [...b, ``] : []; })(),
      `BOAS PRÁTICAS OBRIGATÓRIAS`,
      ...regras.map((r, i) => `${i + 1}. ${r}`),
      ``,
      `FORMATO DA RESPOSTA`,
      `Responda SOMENTE com um único bloco de código JSON válido, sem texto antes ou depois, nesta estrutura (troque os exemplos pelo conteúdo real e repita os itens até a quantidade pedida):`,
      "```json",
      JSON.stringify(ESQ[chave](op), null, 1),
      "```",
    ].filter((x) => x !== null).join("\n");
  };

  // ---------- slides ilustrados no Gemini Notebook (NotebookLM) ----------
  E.fonteNotebook = function (plano, op) {
    if (typeof plano === "string") return plano.trim();
    const p = plano, L = [E.resumoPlano(p), ""];
    const sel = op && op.aula && op.aula !== "todas" ? +op.aula : 0;
    (p.aulas || []).filter((a) => !sel || (+a.numero || 0) === sel).forEach((a) => {
      L.push(`AULA ${a.numero}: ${a.titulo}`, `Objetivo: ${a.objetivo || ""}`);
      (a.momentos || []).forEach((m) => { L.push(`- ${m.nome} (${m.tempo_min} min): ${m.descricao || ""}`); if (m.trilha_a) L.push(`  Trilha A: ${m.trilha_a}`); if (m.trilha_b) L.push(`  Trilha B: ${m.trilha_b}`); });
      L.push("");
    });
    return L.join("\n");
  };
  E.pedidoNotebookSlides = function (plano, op) {
    const etapa = E.etapaDoPlano(plano);
    const idade = etapa === "EI" ? "crianças da Educação Infantil" : etapa === "AF" ? "estudantes dos Anos Finais" : "crianças dos Anos Iniciais";
    return [
      `Crie uma apresentação de slides para o professor projetar em sala, a partir da fonte deste notebook (o plano de aula).`,
      `Formato: slides para apresentação, com ${op.quantidade || 10} slides, em português do Brasil.`,
      ...(op.aula && op.aula !== "todas" ? [`Aula: os slides são da Aula ${op.aula} do plano. Siga os momentos dessa aula na ordem (abertura, desenvolvimento, fechamento) e não antecipe conteúdos das próximas aulas. Na capa, escreva "Aula ${op.aula}".`] : op.aula === "todas" ? [`Aula: os slides acompanham todas as aulas do plano, na ordem, com um slide de abertura para cada aula.`] : []),
      `Foco: ${op.extra ? op.extra + ". " : ""}uma ideia por slide, frases curtas e letra grande, para ${idade}; um slide de abertura que desperte a curiosidade, slides com o conteúdo, um slide com uma pergunta para a turma, um slide com os passos da atividade e um slide de fechamento com o que aprendemos.`,
      `Estilo visual: ilustrações coloridas e acolhedoras, com cenas do cotidiano de Sobral-CE quando fizer sentido (escola, praças, bairros, feiras, festas), retratando a cidade e o Nordeste de forma positiva, diversa e atual; nada de chão rachado, seca, pobreza ou outros estereótipos; alto contraste; nada de imagens assustadoras.`,
      `Regras: use só o que está na fonte; não invente fatos sobre Sobral (se não tiver certeza, deixe de fora); nenhum nome, rosto real ou dado de estudante.${etapa !== "AF" ? " As crianças não usam IA: a apresentação é do professor." : ""}`,
    ].join("\n");
  };

  E.PUBLICO_VIDEO = { abertura: "Abertura da aula (para a turma)", revisao: "Retomada ou revisão (para a turma)", familias: "Para as famílias", professor: "Para o professor estudar" };
  E.pedidoNotebookVideo = function (plano, op) {
    const etapa = E.etapaDoPlano(plano);
    const idade = etapa === "EI" ? "crianças da Educação Infantil" : etapa === "AF" ? "estudantes dos Anos Finais" : "crianças dos Anos Iniciais";
    const pub = op.sub || "abertura";
    const foco = { abertura: `vídeo de abertura da aula, para ${idade}: apresente o tema com uma situação do cotidiano, faça 2 perguntas para a turma pensar (com uma pausa para o professor conversar) e termine convidando para a atividade`,
      revisao: `vídeo de retomada para ${idade}: relembre as ideias principais com exemplos simples, faça 2 perguntas de revisão e termine com um desafio`,
      familias: "vídeo para as famílias: conte o que as crianças vão aprender, por que isso importa e como a família pode ajudar em casa, sem jargão",
      professor: "vídeo para o professor estudar: explique o conteúdo e as dificuldades comuns das crianças, com exemplos de como ensinar" }[pub];
    return [
      `Crie um resumo em vídeo (formato Vídeo Explicativo) a partir da fonte deste notebook (o plano de aula), em português do Brasil, com cerca de ${op.quantidade || 4} minutos.`,
      `Foco: ${foco}.${op.extra ? " " + op.extra + "." : ""}${op.aula && op.aula !== "todas" ? ` O vídeo é para a Aula ${op.aula} do plano: use só o que essa aula trabalha.` : ""}`,
      `Estilo visual: ilustrado, colorido e acolhedor, com cenas do cotidiano de Sobral-CE quando fizer sentido (escola, praças, bairros, feiras, festas), retratando a cidade e o Nordeste de forma positiva, diversa e atual; nada de chão rachado, seca, pobreza ou outros estereótipos; narração calma e linguagem simples.`,
      `Regras: use só o que está na fonte; não invente fatos sobre Sobral; nenhum nome, rosto real ou dado de estudante.${etapa !== "AF" && pub !== "familias" && pub !== "professor" ? " As crianças não usam IA: o vídeo é exibido e conduzido pelo professor." : ""}`,
    ].join("\n");
  };
  // aceita "EF35LP03", "(EF35LP03) texto..." ou vários códigos: devolve código + texto oficial
  E.textoHabilidades = function (h) {
    const cods = [...new Set((String(h || "").match(/E[IF]\d{2}[A-Z]{2}\d{2}/g) || []))];
    if (!cods.length) return String(h || "");
    return cods.map((c) => { const of = E.porCodigo(c); return `(${c}) ${of ? of.t : "ATENÇÃO: código não encontrado na BNCC; confira"}`; }).join("\n");
  };
  E.videoParaDoc = function (v) {
    const B = [{ t: "meta", rows: [["Para quem", v.publico || ""], ["Objetivo", v.objetivo || ""], ["Habilidade", E.textoHabilidades(v.habilidade)], ["Duração", (v.duracao_sugerida_min || "") + " min"]] }];
    if ((v.roteiro_do_video || []).length) { B.push({ t: "h2", x: "Roteiro sugerido do vídeo" }); B.push({ t: "ol", items: v.roteiro_do_video }); }
    const an = v.antes || {}, du = v.durante || {}, de = v.depois || {};
    B.push({ t: "h2", x: "Antes do vídeo" });
    B.push({ t: "box", cor: "azul", title: "Pergunta disparadora", x: an.pergunta_disparadora || "" });
    if (an.combinados) B.push({ t: "p", x: "**Combinados:** " + an.combinados });
    if ((du.pausas || []).length) { B.push({ t: "h2", x: "Durante: pausas para conversar" }); B.push({ t: "table", head: ["Quando pausar", "Pergunta", "Resposta esperada"], widths: [26, 40, 34], rows: du.pausas.map((x) => [x.quando || "", x.pergunta || "", x.resposta_esperada || ""]) }); }
    B.push({ t: "h2", x: "Depois do vídeo" });
    if (de.atividade) B.push({ t: "p", x: "**Atividade:** " + de.atividade });
    if (de.verificacao) B.push({ t: "p", x: "**Como verifico:** " + de.verificacao });
    if (v.apoio || v.desafio) B.push({ t: "box", cor: "verde", title: "Apoio e desafio", items: [v.apoio && "Apoio: " + v.apoio, v.desafio && "Desafio: " + v.desafio].filter(Boolean) });
    if ((v.acessibilidade || []).length) { B.push({ t: "h3", x: "Acessibilidade" }); B.push({ t: "ul", items: v.acessibilidade }); }
    B.push({ t: "box", cor: "amarelo", title: "Cuidados antes de exibir", items: (v.cuidados || []).concat(["O vídeo foi gerado com IA: assista inteiro, confira fatos e imagens e declare o uso da IA."]) });
    B.push({ t: "h3", x: "Como gerar o vídeo" });
    B.push({ t: "ol", items: ["Gemini Notebook (notebook.google.com) › Novo notebook › Texto copiado › cole o plano (botão \"Copiar o plano\" da Fábrica).", "Cole no chat o pedido do vídeo (botão \"Copiar o pedido do vídeo\"), confira o cartão e toque em Gerar.", "Quando ficar pronto, no Estúdio do notebook: ⋮ › Baixar."] });
    return { titulo: v.titulo || "Proposta pedagógica do vídeo", subtitulo: "Estúdio do Professor — Fábrica de Artefatos", blocos: B };
  };

  // ---------- documentos (Word/PDF) ----------
  E.cadernoParaDoc = function (c) {
    const B = [{ t: "aluno", campos: ["Nome", "Data"] }];
    if (c.apresentacao) B.push({ t: "box", cor: "azul", x: c.apresentacao });
    (c.atividades || []).forEach((a) => {
      B.push({ t: "h2", x: `Atividade ${a.numero || ""} — ${a.titulo || ""}` });
      if (a.texto_de_apoio) B.push({ t: "box", cor: "cinza", x: a.texto_de_apoio });
      if (a.instrucao) B.push({ t: "p", x: `**${a.instrucao}**` });
      (a.itens || []).forEach((it, k) => { B.push({ t: "p", x: `${String.fromCharCode(97 + k)}) ${it.enunciado || ""}` }); B.push({ t: "lines", n: it.linhas || 2 }); });
      if (a.apoio) B.push({ t: "p", i: true, x: "**Dica:** " + a.apoio });
      if (a.desafio) B.push({ t: "p", i: true, x: "**Desafio:** " + a.desafio });
    });
    if ((c.autoavaliacao || []).length) {
      B.push({ t: "h2", x: "Como eu me saí?" });
      B.push({ t: "table", head: ["", "Sim", "Ainda não", "Com ajuda"], widths: [58, 14, 14, 14], rows: c.autoavaliacao.map((x) => [x, "", "", ""]) });
    }
    const habs = [...new Set((c.atividades || []).map((a) => a.habilidade).filter(Boolean))];
    if (habs.length) { B.push({ t: "pb" }); B.push({ t: "h2", x: "Para o professor: habilidades trabalhadas" }); B.push({ t: "ul", items: habs.map((h) => { const of = E.porCodigo(h); return `(${h}) ${of ? of.t : "(ATENÇÃO: código não encontrado na BNCC; confira)"}`; }) }); }
    return { titulo: c.titulo || "Caderno de atividades", subtitulo: "Estúdio do Professor — Fábrica de Artefatos", blocos: B };
  };

  E.avaliacaoParaDoc = function (a) {
    const B = [{ t: "aluno", campos: ["Nome", "Turma", "Data"] }];
    if (a.instrucoes) B.push({ t: "box", cor: "azul", x: a.instrucoes });
    (a.questoes || []).forEach((q) => {
      B.push({ t: "h3", x: `Questão ${q.numero || ""}` });
      if (q.texto_base) B.push({ t: "box", cor: "cinza", x: q.texto_base });
      B.push({ t: "p", x: q.enunciado || "" });
      if ((q.alternativas || []).length) B.push({ t: "ul", items: q.alternativas.map((x) => x.replace(/^\s*[•-]\s*/, "")) });
      else B.push({ t: "lines", n: q.linhas || 4 });
    });
    B.push({ t: "pb" });
    B.push({ t: "h1", x: "Para o professor: gabarito comentado" });
    B.push({ t: "table", head: ["Questão", "Habilidade", "Resposta", "Comentário"], widths: [10, 16, 24, 50], rows: (a.questoes || []).map((q) => [String(q.numero || ""), q.habilidade || "", q.resposta_correta || q.resposta_esperada || "", q.comentario || ""]) });
    if ((a.matriz || []).length) {
      B.push({ t: "h2", x: "Matriz por habilidade" });
      B.push({ t: "table", head: ["Habilidade", "Questões", "O que avalia"], widths: [45, 15, 40], rows: a.matriz.map((m) => { const of = E.porCodigo(m.habilidade); return [`**${m.habilidade}** ${of ? of.t : "(ATENÇÃO: confira o código)"}`, (m.questoes || []).join(", "), m.o_que_avalia || ""]; }) });
    }
    if ((a.rubrica || []).length) {
      B.push({ t: "h2", x: "Rubrica (questões abertas)" });
      B.push({ t: "table", head: ["Critério", "Nível 1", "Nível 2", "Nível 3", "Nível 4"], widths: [20, 20, 20, 20, 20], rows: a.rubrica.map((r) => [`**${r.criterio || ""}**`, r.nivel_1 || "", r.nivel_2 || "", r.nivel_3 || "", r.nivel_4 || ""]) });
    }
    return { titulo: a.titulo || "Avaliação", subtitulo: "Estúdio do Professor — Fábrica de Artefatos", blocos: B };
  };

  E.desplugadoParaDoc = function (j) {
    const B = [];
    B.push({ t: "meta", rows: [["Objetivo", j.objetivo || ""], ["Jogadores", j.jogadores || ""], ["Materiais", (j.materiais || []).join(", ")]] });
    B.push({ t: "h2", x: "Como jogar" });
    B.push({ t: "ol", items: j.regras || [] });
    if (j.variacao_apoio || j.variacao_desafio) B.push({ t: "box", cor: "verde", title: "Variações", items: [j.variacao_apoio && "Com apoio: " + j.variacao_apoio, j.variacao_desafio && "Com desafio: " + j.variacao_desafio].filter(Boolean) });
    if (j.tipo === "trilha") {
      B.push({ t: "pb" });
      B.push({ t: "h2", x: "Tabuleiro (30 casas)" });
      const esp = {}; (j.casas_especiais || []).forEach((c) => (esp[c.casa] = c.acao));
      const rows = [];
      for (let r = 0; r < 6; r++) {
        let lin = []; for (let k = 1; k <= 5; k++) { const n = r * 5 + k; lin.push(`**${n === 1 ? "1 SAÍDA" : n === 30 ? "30 CHEGADA" : n}**${esp[n] ? "\n" + esp[n] : ""}`); }
        if (r % 2) lin = lin.reverse();
        rows.push(lin);
      }
      B.push({ t: "table", widths: [20, 20, 20, 20, 20], rows, altura: 78 });
      B.push({ t: "p", i: true, x: "Siga em zigue-zague: da casa 1 até a 30." });
    }
    B.push({ t: "pb" });
    B.push({ t: "h2", x: "Cartas para recortar" });
    B.push({ t: "cards", cols: 3, altura: 130, cards: (j.cartas || []).map((c, k) => ({ titulo: c.titulo || `Carta ${k + 1}`, texto: c.texto || "", rodape: j.titulo || "" })) });
    B.push({ t: "pb" });
    B.push({ t: "h2", x: "Gabarito (para o professor)" });
    B.push({ t: "table", head: ["Carta", "Resposta esperada"], widths: [25, 75], rows: (j.cartas || []).map((c, k) => [c.titulo || `Carta ${k + 1}`, c.resposta || ""]) });
    return { titulo: j.titulo || "Jogo desplugado", subtitulo: "Estúdio do Professor — Fábrica de Artefatos", blocos: B };
  };

  // ---------- slides ----------
  E.slidesParaPptx = async function (s0) {
    await E.libs("pptx");
    const s = JSON.parse(JSON.stringify(s0));
    const P = new PptxGenJS(); P.layout = "LAYOUT_WIDE"; P.title = s.titulo || "Aula";
    const NAVY = "1E293B", CIANO = "0891B2", ROSA = "DB2777", AMAR = "F59E0B", CLARO = "F8FAFC";
    (s.slides || []).forEach((sl, i) => {
      const x = P.addSlide();
      if (sl.tipo === "capa") {
        x.background = { color: NAVY };
        x.addShape(P.ShapeType.rect, { x: 0, y: 6.9, w: 13.33, h: 0.6, fill: { color: CIANO } });
        x.addText(sl.titulo || s.titulo || "", { x: 0.8, y: 2.2, w: 11.7, h: 1.6, fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Calibri" });
        x.addText(sl.subtitulo || "", { x: 0.8, y: 3.9, w: 11.7, h: 0.8, fontSize: 20, color: "A5F3FC", fontFace: "Calibri" });
      } else {
        const cor = sl.tipo === "pergunta" ? ROSA : sl.tipo === "atividade" ? AMAR : sl.tipo === "fechamento" ? "16A34A" : CIANO;
        x.background = { color: CLARO };
        x.addShape(P.ShapeType.rect, { x: 0, y: 0, w: 0.25, h: 7.5, fill: { color: cor } });
        x.addText(sl.titulo || "", { x: 0.7, y: 0.45, w: 12, h: 1.0, fontSize: 32, bold: true, color: NAVY, fontFace: "Calibri" });
        const tp = (sl.topicos || []);
        if (sl.tipo === "pergunta" && tp.length === 1) x.addText(tp[0], { x: 1.2, y: 2.2, w: 11, h: 3.2, fontSize: 34, bold: true, color: ROSA, align: "center", valign: "middle", fontFace: "Calibri" });
        else x.addText(tp.map((t, k) => ({ text: sl.tipo === "atividade" ? `${k + 1}.  ${t}` : t, options: { bullet: sl.tipo === "atividade" ? false : true, breakLine: true } })), { x: 0.9, y: 1.7, w: 11.6, h: 5.2, fontSize: 24, color: NAVY, valign: "top", paraSpaceAfter: 14, fontFace: "Calibri" });
        x.addText(`${i + 1}`, { x: 12.3, y: 6.9, w: 0.8, h: 0.4, fontSize: 12, color: "94A3B8", align: "right" });
      }
      if (sl.fala_do_professor) x.addNotes(sl.fala_do_professor);
    });
    return P.write({ outputType: "blob" });
  };
  E.slidesParaPDF = async function (s0) {
    await E.libs("pdf");
    const s = JSON.parse(JSON.stringify(s0));
    const content = [];
    (s.slides || []).forEach((sl, i) => {
      const capa = sl.tipo === "capa";
      const pg = [];
      if (capa) pg.push({ text: sl.titulo || s.titulo || "", fontSize: 34, bold: true, color: "#FFFFFF", margin: [40, 150, 40, 10] }, { text: sl.subtitulo || "", fontSize: 18, color: "#A5F3FC", margin: [40, 0, 40, 0] });
      else {
        pg.push({ text: sl.titulo || "", fontSize: 28, bold: true, color: "#1E293B", margin: [40, 30, 40, 18] });
        const tp = (sl.topicos || []).map((t) => String(t));
        if (sl.tipo === "pergunta" && tp.length === 1) pg.push({ text: tp[0], fontSize: 30, bold: true, color: "#DB2777", alignment: "center", margin: [60, 70, 60, 0] });
        else pg.push({ [sl.tipo === "atividade" ? "ol" : "ul"]: tp, fontSize: 24, color: "#1E293B", margin: [56, 0, 40, 0], lineHeight: 1.3 });
      }
      content.push({ stack: pg, pageBreak: i ? "before" : undefined });
    });
    const def = { pageSize: "A4", pageOrientation: "landscape", pageMargins: [0, 0, 0, 0], content, defaultStyle: { font: "Roboto" },
      background: (p) => { const sl = (s.slides || [])[p - 1] || {}; return sl.tipo === "capa" ? { canvas: [{ type: "rect", x: 0, y: 0, w: 842, h: 595, color: "#1E293B" }] } : { canvas: [{ type: "rect", x: 0, y: 0, w: 842, h: 595, color: "#F8FAFC" }, { type: "rect", x: 0, y: 0, w: 12, h: 595, color: "#0891B2" }] }; } };
    return new Promise((ok) => pdfMake.createPdf(def).getBlob(ok));
  };
  E.slidesParaDoc = function (s) { // pré-visualização
    return { titulo: s.titulo || "Slides", subtitulo: `${(s.slides || []).length} slides`, blocos: (s.slides || []).map((sl, i) => ({ t: "box", cor: sl.tipo === "capa" ? "azul" : sl.tipo === "pergunta" ? "rosa" : sl.tipo === "atividade" ? "amarelo" : "cinza", title: `${i + 1}. ${sl.titulo || ""}`, items: (sl.topicos || []).concat(sl.fala_do_professor ? ["🗣 " + sl.fala_do_professor] : []), x: sl.subtitulo })) };
  };
})();
