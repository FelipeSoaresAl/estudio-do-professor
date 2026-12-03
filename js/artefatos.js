/* App 2 — Fábrica de Artefatos: do plano de aula aos materiais da sala. */
(function () {
  const E = window.Estudio;

  E.TIPOS = {
    slides: { nome: "Slides da aula", desc: "Apresentação para o projetor, com a fala do professor nas notas.", saidas: ["pptx", "pdf"] },
    caderno: { nome: "Caderno de atividades", desc: "Atividades para imprimir, com apoio e desafio e autoavaliação.", saidas: ["docx", "pdf"] },
    avaliacao: { nome: "Avaliação", desc: "Questões com gabarito comentado, matriz por habilidade e rubrica.", saidas: ["docx", "pdf"] },
    jogo_virtual: { nome: "Jogo virtual", desc: "Jogo interativo criado no Canvas do Gemini e publicado no Google Sites: quiz, memória, classificar, ordenar, palavra secreta, roleta, caça-palavras ou ligue os pares.", saidas: ["html"] },
    jogo_desplugado: { nome: "Jogo desplugado", desc: "Cartas, trilha, bingo, dominó, memória ou caça às pistas para imprimir e recortar; ou ilustrado no Gemini Notebook.", saidas: ["pdf", "docx"] },
    video: { nome: "Vídeo da aula", desc: "Vídeo ilustrado no Gemini Notebook e a proposta pedagógica para usá-lo: antes, durante (pausas) e depois.", saidas: ["docx", "pdf"] },
  };

  // jogos desplugados: nome, quantidade padrão e como o Gemini Notebook desenha as peças
  E.JOGOS_DESPLUGADOS = {
    cartas: { nome: "Cartas de perguntas e desafios", qtd: [18, "cartas"] },
    trilha: { nome: "Trilha (tabuleiro + cartas)", qtd: [18, "cartas"] },
    bingo: { nome: "Bingo (cartelas + fichas de chamada)", qtd: [20, "fichas de chamada"] },
    memoria: { nome: "Jogo da memória de mesa (pares)", qtd: [12, "pares"] },
    domino: { nome: "Dominó (peças que se encaixam)", qtd: [16, "peças"] },
    pistas: { nome: "Caça às pistas (missões na sala)", qtd: [8, "pistas"] },
  };
  // jogos virtuais: criados no Canvas do Gemini e publicados no Google Sites
  E.JOGOS_VIRTUAIS = {
    quiz: { nome: "Quiz (perguntas e respostas)", qtd: [10, "perguntas"], mec: (n) => `QUIZ de múltipla escolha: ${n} perguntas com 4 alternativas (só uma correta) e, depois de cada resposta, um feedback curto explicando a resposta certa.` },
    memoria: { nome: "Jogo da memória", qtd: [8, "pares"], mec: (n) => `JOGO DA MEMÓRIA: ${n} pares de cartas viradas para baixo e embaralhadas, que viram ao tocar (pergunta e resposta, palavra e significado, conta e resultado, situação e conceito); contador de jogadas.` },
    classificar: { nome: "Arrastar e classificar", qtd: [12, "cartões"], mec: (n) => `ARRASTAR E CLASSIFICAR: ${n} cartões para arrastar (ou tocar no cartão e depois na categoria) até 2 a 4 categorias ligadas à habilidade, com conferência na hora em cada cartão.` },
    ordenar: { nome: "Colocar em ordem", qtd: [5, "sequências"], mec: (n) => `COLOCAR EM ORDEM: ${n} desafios em que o estudante organiza de 4 a 6 itens na sequência certa (etapas de um processo, partes de um texto, números, fatos no tempo), arrastando ou tocando nas setas; botão "Conferir".` },
    forca: { nome: "Palavra secreta (forca)", qtd: [8, "palavras"], mec: (n) => `PALAVRA SECRETA, no estilo da forca, mas sem desenho de forca (use uma planta que cresce ou um balão que enche a cada acerto): ${n} palavras ou expressões ligadas ao tema, cada uma com uma dica; teclado na tela com letras grandes; ao conferir as letras, ignore acentos e cedilha.` },
    roleta: { nome: "Roleta de perguntas", qtd: [12, "perguntas"], mec: (n) => `ROLETA DE PERGUNTAS: uma roleta colorida que gira ao tocar e para em uma de ${n} perguntas ou desafios para a turma responder em voz alta; botão para o professor revelar a resposta e marcar o ponto da equipe; a pergunta sorteada não se repete.` },
    caca: { nome: "Caça-palavras", qtd: [8, "palavras"], mec: (n) => `CAÇA-PALAVRAS: grade de letras com ${n} palavras ligadas ao tema (na horizontal e na vertical; diagonal só nos Anos Finais), cada palavra com uma dica; o estudante toca na primeira e na última letra para marcar; lista das palavras encontradas.` },
    ligar: { nome: "Ligue os pares", qtd: [8, "pares"], mec: (n) => `LIGUE OS PARES: ${n} pares em duas colunas embaralhadas; o estudante toca em um item de cada coluna para ligar, com uma linha colorida e conferência na hora.` },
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
    jogo_desplugado_bingo: () => ({ titulo: "...", tipo: "bingo", objetivo: "...", jogadores: "turma toda: cada criança ou dupla com uma cartela", materiais: ["cartelas", "fichas de chamada", "marcadores (tampinhas ou feijões)"], regras: ["passo 1", "passo 2"], itens: [{ chamada: "o que o professor lê em voz alta", resposta: "o que está na cartela (até 3 palavras)" }], variacao_apoio: "...", variacao_desafio: "..." }),
    jogo_desplugado_memoria: () => ({ titulo: "...", tipo: "memoria_mesa", objetivo: "...", jogadores: "2 a 4 por grupo", materiais: ["cartas recortadas"], regras: ["passo 1", "passo 2"], pares: [{ a: "carta A (pergunta, palavra, conta...)", b: "carta B que combina com a A" }], variacao_apoio: "...", variacao_desafio: "..." }),
    jogo_desplugado_domino: () => ({ titulo: "...", tipo: "domino", objetivo: "...", jogadores: "3 a 4 por grupo", materiais: ["peças recortadas"], regras: ["passo 1", "passo 2"], pares: [{ pergunta: "...", resposta: "resposta curta e única" }], variacao_apoio: "...", variacao_desafio: "..." }),
    jogo_desplugado_pistas: () => ({ titulo: "...", tipo: "pistas", objetivo: "...", jogadores: "equipes de 3 a 5", materiais: ["pistas impressas", "fita adesiva"], regras: ["passo 1", "passo 2"], onde_comecar: "onde a turma recebe a primeira pista", cartas: [{ titulo: "Pista 1", texto: "desafio ligado à habilidade", resposta: "resposta esperada", onde_esconder: "onde o professor esconde ESTA pista (lugar seguro da sala ou da escola)" }], final: "o que a turma encontra no final (para todos)", variacao_apoio: "...", variacao_desafio: "..." }),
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
      jogo_desplugado: ({
        trilha: `JOGO DE TRILHA DESPLUGADO para imprimir: tabuleiro de 30 casas (você só define as casas especiais), ${n || 18} cartas de perguntas ou desafios ligados às habilidades, regras simples e variações de apoio e desafio.`,
        bingo: `BINGO DESPLUGADO para a turma: ${n || 20} fichas de chamada. Em cada ficha, "chamada" é o que o professor lê (pergunta, conta, dica ou descrição) e "resposta" é o que a criança procura na cartela (palavra, número ou expressão de até 3 palavras, todas diferentes entre si). As cartelas são montadas pelo Estúdio com as respostas. Regras simples e variações de apoio e desafio.`,
        memoria: `JOGO DA MEMÓRIA DE MESA para imprimir e recortar: ${n || 12} pares (a carta A combina com a carta B: pergunta e resposta, palavra e significado, conta e resultado, situação e conceito). Textos curtos (até 10 palavras por carta), pares sem ambiguidade (cada A combina com um único B). Regras para grupos de 2 a 4 e variações de apoio e desafio.`,
        domino: `DOMINÓ PEDAGÓGICO para imprimir e recortar: ${n || 16} pares de pergunta e resposta, em sequência. O Estúdio monta as peças: cada peça junta a resposta do par anterior com a pergunta do par seguinte, e o dominó fecha em círculo. Respostas curtas (até 5 palavras) e todas diferentes, para que cada pergunta tenha uma única peça que encaixa. Regras para grupos e variações de apoio e desafio.`,
        pistas: `CAÇA ÀS PISTAS (caça ao tesouro) desplugada, dentro da sala ou em lugares seguros da escola, sempre com o professor: ${n || 8} pistas em sequência. Cada pista traz um desafio ligado às habilidades; resolver o desafio revela onde está a próxima pista. Diga onde esconder cada pista e o que a turma encontra no final (sem prêmio que exclua alguém). Regras para equipes e variações de apoio e desafio.`,
      })[op.sub] || `JOGO DE CARTAS DESPLUGADO para imprimir e recortar: ${n || 18} cartas de perguntas ou desafios ligados às habilidades, regras simples para grupos, e variações de apoio e desafio.`,
    }[tipo];
    const chave = tipo === "jogo_virtual" ? "jogo_virtual_" + (op.sub === "memoria" ? "memoria" : "quiz") : tipo === "jogo_desplugado" ? "jogo_desplugado_" + (op.sub || "cartas") : tipo;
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
  E.fonteNotebook = function (plano, op, jogo) {
    if (typeof plano === "string") return plano.trim() + (jogo ? "\n\n" + E.textoJogoPronto(jogo) : "");
    const p = plano, L = [E.resumoPlano(p), ""];
    const sel = op && op.aula && op.aula !== "todas" ? +op.aula : 0;
    (p.aulas || []).filter((a) => !sel || (+a.numero || 0) === sel).forEach((a) => {
      L.push(`AULA ${a.numero}: ${a.titulo}`, `Objetivo: ${a.objetivo || ""}`);
      (a.momentos || []).forEach((m) => { L.push(`- ${m.nome} (${m.tempo_min} min): ${m.descricao || ""}`); if (m.trilha_a) L.push(`  Trilha A: ${m.trilha_a}`); if (m.trilha_b) L.push(`  Trilha B: ${m.trilha_b}`); });
      L.push("");
    });
    if (jogo) L.push(E.textoJogoPronto(jogo));
    return L.join("\n");
  };
  // o jogo já montado e revisado na Fábrica, em texto, para o notebook só ilustrar
  E.textoJogoPronto = function (j) {
    const tp = E.tipoDesplugado(j), L = [`JOGO PRONTO (revisado pelo professor; use exatamente estes textos, na mesma ordem): ${j.titulo || ""}`, `Tipo: ${E.JOGOS_DESPLUGADOS[tp].nome}`, `Objetivo: ${j.objetivo || ""}`, `Jogadores: ${j.jogadores || ""}`, "Como jogar:"];
    (j.regras || []).forEach((r, k) => L.push(`${k + 1}. ${r}`));
    if (tp === "bingo") { L.push("Fichas de chamada (o professor lê → resposta na cartela):"); (j.itens || []).forEach((x, k) => L.push(`Ficha ${k + 1}: ${x.chamada} → ${x.resposta}`)); E.cartelasBingo(j, 8).forEach((g, k) => L.push(`Cartela ${k + 1}: ${g.map((r) => r.join(" | ")).join(" / ")}`)); }
    else if (tp === "memoria") { L.push("Pares:"); (j.pares || []).forEach((x, k) => L.push(`Par ${k + 1}: A = ${x.a} | B = ${x.b}`)); }
    else if (tp === "domino") { L.push("Peças (metade esquerda | metade direita):"); E.pecasDomino(j).forEach((x, k) => L.push(`Peça ${k + 1}: ${x.esq} | ${x.dir}`)); }
    else { if (tp === "trilha") L.push("Casas especiais: " + (j.casas_especiais || []).map((c) => `casa ${c.casa}: ${c.acao}`).join("; ")); L.push(tp === "pistas" ? "Pistas:" : "Cartas:"); (j.cartas || []).forEach((c, k) => L.push(`${c.titulo || "Carta " + (k + 1)}: ${c.texto} (resposta: ${c.resposta || ""})`)); }
    return L.join("\n");
  };
  E.pedidoNotebookJogo = function (plano, op, temJogo) {
    const etapa = E.etapaDoPlano(plano), tp = op.sub || "cartas", n = op.quantidade || E.JOGOS_DESPLUGADOS[tp].qtd[0];
    const idade = etapa === "EI" ? "crianças da Educação Infantil" : etapa === "AF" ? "estudantes dos Anos Finais" : "crianças dos Anos Iniciais";
    const carta = (rotulo, conteudo) => `um slide por ${rotulo}: no topo, uma faixa colorida com "${rotulo[0].toUpperCase() + rotulo.slice(1)} N"; no centro, ${conteudo} em letra bem grande; ao lado, uma ilustração que ajude a entender o conteúdo (não só decoração)`;
    const pecas = {
      cartas: `Depois, ${carta("carta", "a pergunta ou o desafio")}. A resposta NÃO aparece na carta. Nos últimos slides, o gabarito para o professor (carta e resposta).`,
      trilha: `Slide 3: o tabuleiro ilustrado, um caminho em zigue-zague com 30 casas numeradas de 1 (SAÍDA) a 30 (CHEGADA) e as casas especiais marcadas com um ícone e a ação. Depois, ${carta("carta", "a pergunta ou o desafio")}. A resposta NÃO aparece na carta. Nos últimos slides, o gabarito para o professor.`,
      bingo: `Depois, ${carta("ficha", "o que o professor lê")}, com a resposta em letra pequena no rodapé (só o professor vê). Em seguida, 8 slides de cartela, cada um com uma grade 3 x 3 de respostas${temJogo ? " exatamente como nas cartelas da fonte" : ", em combinações diferentes em cada cartela"}. Por último, o gabarito.`,
      memoria: `Depois, um slide por carta, com o texto da carta (até 10 palavras) em letra bem grande no centro e uma ilustração: cada par vira 2 slides, com ilustrações que ajudam a ligar as duas cartas. Todas as cartas têm a mesma faixa com o nome do jogo, SEM número de par (para não entregar a resposta). Por último, o gabarito com os pares.`,
      domino: `Depois, um slide por peça de dominó: o slide é dividido ao meio por uma linha vertical grossa; à esquerda, a resposta; à direita, a pergunta; cada metade com uma pequena ilustração; as peças não têm número (para não entregar a ordem). ${temJogo ? "Use as peças da fonte, na mesma ordem." : "Monte as peças em sequência: cada peça junta a resposta da pergunta anterior com uma nova pergunta, e a última resposta encaixa na primeira pergunta (o dominó fecha em círculo)."} Por último, o gabarito com a ordem.`,
      pistas: `Depois, um slide por pista, desenhado como um bilhete de caça ao tesouro (lupa, mapa, envelope), com "Pista N" e o desafio em letra bem grande. Onde esconder cada pista e as respostas vão só no gabarito, no último slide.`,
    }[tp];
    const aula = op.aula && op.aula !== "todas" ? ` O jogo é para a Aula ${op.aula} do plano: use só o que essa aula trabalha.` : op.aula === "todas" ? " O jogo revisa todas as aulas do plano, do mais simples ao mais complexo." : "";
    return [
      `Crie uma apresentação de slides que será IMPRESSA E RECORTADA como as peças de um jogo desplugado para a sala de aula, a partir da fonte deste notebook.`,
      `Jogo: ${E.JOGOS_DESPLUGADOS[tp].nome}, em português do Brasil.${aula}`,
      temJogo ? `Conteúdo: use exatamente os textos do JOGO PRONTO da fonte, na mesma ordem. Não mude perguntas, respostas nem regras; o seu papel é ilustrar e diagramar.`
        : `Conteúdo: crie ${n} ${E.JOGOS_DESPLUGADOS[tp].qtd[1]} ${tp === "memoria" ? "ligados" : "ligadas"} às habilidades e ao objetivo do plano, do mais fácil ao mais difícil, com respostas certas e sem ambiguidade.`,
      `Estrutura: slide 1, a capa com o nome do jogo e uma ilustração grande; slide 2, "Como jogar", com as regras em passos curtos e numerados. ${pecas}`,
      `Diagramação para imprimir: fundo claro, borda colorida em cada slide, margem para recortar, letra grande e legível para ${idade}, no máximo 20 palavras por peça; cores diferentes ajudam a separar as peças.${op.extra ? " Pedido do professor: " + op.extra + "." : ""}`,
      E.estiloVisual(etapa, "jogo"),
      `Regras: use só o que está na fonte; não invente fatos sobre Sobral; nenhum nome, rosto real ou dado de estudante; não escreva "[CONFERIR]" nas peças.${etapa !== "AF" ? " As crianças não usam IA: o professor imprime e conduz o jogo." : ""}`,
    ].join("\n").replace(etapa === "AF" ? /ilustrações|ilustração|ilustrado|desenhado como um bilhete de caça ao tesouro \(lupa, mapa, envelope\)/g : /$^/g, (m) => ({ "ilustração": "imagem", "ilustrações": "imagens", "ilustrado": "com imagens" })[m] || "com visual de missão (envelope, mapa, código)");
  };
  // estilo das imagens do Gemini Notebook: lúdico até o 5º ano; nos Anos Finais (6º ao 9º), sóbrio e ligado ao assunto
  const SOBRAL_POSITIVO = "retratando a cidade e o Nordeste de forma positiva, diversa e atual; nada de chão rachado, seca, pobreza ou outros estereótipos";
  E.estiloVisual = function (etapa, meio) {
    if (etapa === "AF") {
      const forma = {
        slides: "fotografias realistas, infográficos, mapas, gráficos, diagramas e esquemas",
        video: "fotografias e filmagens realistas, animações de infográfico, mapas, gráficos e esquemas, com narração em tom de documentário para jovens",
        jogo: "visual de jogo de cartas moderno (estilo card game ou quiz), com fotografias realistas, ícones, esquemas e infográficos",
        canvas: "visual de aplicativo moderno de competição (estilo quiz de celular), com ícones, esquemas e infográficos desenhados em SVG ou CSS",
      }[meio];
      return `Estilo visual: para adolescentes de 11 a 14 anos, NADA INFANTILIZADO: nada de desenho de livro infantil, mascotes, personagens fofos, bichinhos falantes ou cores de jardim de infância. Use ${forma}, escolhidos de acordo com o assunto e o tema da aula (ex.: em Ciências, fotos e esquemas científicos; em História, imagens de época, mapas e documentos; em Geografia, mapas, paisagens e dados; em Matemática, gráficos e situações reais; em Língua Portuguesa, cenas e objetos ligados ao texto). Visual sóbrio e atual, paleta de cores contida, alto contraste e boa legibilidade. Cenas de Sobral-CE só quando fizerem sentido para o assunto, ${SOBRAL_POSITIVO}.`;
    }
    return {
      jogo: `Estilo visual: ilustrações coloridas, alegres e acolhedoras, no estilo de livro infantil, com cenas do cotidiano de Sobral-CE quando fizer sentido (escola, praças, bairros, feiras, festas), retratando a cidade e o Nordeste de forma positiva, diversa e atual; nada de chão rachado, seca, pobreza ou outros estereótipos; alto contraste; nada de imagens assustadoras.`,
      slides: `Estilo visual: ilustrações coloridas e acolhedoras, com cenas do cotidiano de Sobral-CE quando fizer sentido (escola, praças, bairros, feiras, festas), retratando a cidade e o Nordeste de forma positiva, diversa e atual; nada de chão rachado, seca, pobreza ou outros estereótipos; alto contraste; nada de imagens assustadoras.`,
      canvas: "Estilo visual: colorido, alegre e acolhedor, com personagens e cenários desenhados em SVG ou CSS (ou emojis), com cenas do cotidiano de Sobral-CE quando fizer sentido (escola, praças, bairros, feiras, festas), " + SOBRAL_POSITIVO + "; alto contraste; nada de imagens assustadoras.",
      video: `Estilo visual: ilustrado, colorido e acolhedor, com cenas do cotidiano de Sobral-CE quando fizer sentido (escola, praças, bairros, feiras, festas), retratando a cidade e o Nordeste de forma positiva, diversa e atual; nada de chão rachado, seca, pobreza ou outros estereótipos; narração calma e linguagem simples.`,
    }[meio];
  };
  // pedido para o Canvas do Gemini programar o jogo virtual (depois vai para o Google Sites)
  E.pedidoCanvasJogo = function (plano, op) {
    const etapa = E.etapaDoPlano(plano), J = E.JOGOS_VIRTUAIS[op.sub] || E.JOGOS_VIRTUAIS.quiz, n = op.quantidade || J.qtd[0];
    const idade = etapa === "EI" ? "crianças da Educação Infantil" : etapa === "AF" ? "estudantes dos Anos Finais (11 a 14 anos)" : "crianças dos Anos Iniciais";
    const regras = E.regrasBase(etapa).map((r) => r.replace(/ ?Marque com \[CONFERIR\][^.]*\./, "").trim()).filter(Boolean);
    const bl = E.blocoAula(plano, "jogo_virtual", op.aula);
    return [
      `Use o Canvas para criar um JOGO VIRTUAL INTERATIVO para a sala de aula, a partir do PLANO DE AULA abaixo, mantendo o mesmo objetivo e as mesmas habilidades (fio condutor). Escreva tudo em português do Brasil: o jogo e as suas mensagens na conversa.`,
      ``,
      `JOGO: ${J.mec(n)}`,
      op.extra ? `PEDIDO DO PROFESSOR: ${op.extra}` : null,
      ``,
      `PLANO DE AULA`,
      E.resumoPlano(plano),
      ``,
      ...(bl.length ? [...bl, ``] : []),
      `COMO O JOGO DEVE SER`,
      `1. Um único arquivo HTML, com o CSS e o JavaScript dentro dele. Sem bibliotecas, fontes ou imagens da internet e sem chamadas a APIs ou a IA: assim ele funciona incorporado no Google Sites e com internet fraca. Imagens só com emojis, SVG ou CSS.`,
      `2. Tela inicial com o nome do jogo, a turma e o botão "Começar", com as instruções em até 2 frases. No fim, uma tela de resultado com mensagem encorajadora e o botão "Jogar de novo".`,
      `3. Feito para projetar na sala e para tocar no celular ou tablet: letras grandes (no mínimo 22 px no projetor), botões grandes, layout que se ajusta a qualquer tela, alto contraste, funciona com toque e teclado, sem piscar.`,
      `4. Feedback na hora: acerto em verde com ✓ e erro com uma dica curta, sem humilhar; mostre a pontuação e o progresso (ex.: 3 de ${n}).`,
      `5. Modo turma: opção de jogar em equipes ("Equipe 1", "Equipe 2"...), com placar. Nunca peça nome, foto, e-mail ou qualquer dado dos estudantes, e não salve nada.`,
      `6. No fim, um botão discreto "Gabarito do professor" que mostra todos os itens com as respostas certas.`,
      `7. Sons desligados no início (botão para ligar).`,
      `8. Conteúdo ligado às habilidades acima, do mais fácil ao mais difícil, com respostas certas e sem ambiguidade (só uma resposta correta por item), em linguagem para ${idade}. Não escreva "[CONFERIR]" no jogo: se tiver dúvida sobre um fato, deixe-o de fora.`,
      `9. ${E.estiloVisual(etapa, "canvas")}`,
      ``,
      `BOAS PRÁTICAS OBRIGATÓRIAS`,
      ...regras.map((r, i) => `${i + 1}. ${r}`),
      ...(etapa !== "AF" ? [`${regras.length + 1}. O jogo não usa IA: é um arquivo simples que o professor projeta e conduz com a turma.`] : []),
      ``,
      `DEPOIS DO CANVAS: escreva na conversa, em português, uma lista numerada com cada item do jogo e a resposta certa, para o professor conferir antes de usar com a turma.`,
    ].filter((x) => x !== null).join("\n");
  };
  E.pedidoNotebookSlides = function (plano, op) {
    const etapa = E.etapaDoPlano(plano);
    const idade = etapa === "EI" ? "crianças da Educação Infantil" : etapa === "AF" ? "estudantes dos Anos Finais" : "crianças dos Anos Iniciais";
    return [
      `Crie uma apresentação de slides para o professor projetar em sala, a partir da fonte deste notebook (o plano de aula).`,
      `Formato: slides para apresentação, com ${op.quantidade || 10} slides, em português do Brasil.`,
      ...(op.aula && op.aula !== "todas" ? [`Aula: os slides são da Aula ${op.aula} do plano. Siga os momentos dessa aula na ordem (abertura, desenvolvimento, fechamento) e não antecipe conteúdos das próximas aulas. Na capa, escreva "Aula ${op.aula}".`] : op.aula === "todas" ? [`Aula: os slides acompanham todas as aulas do plano, na ordem, com um slide de abertura para cada aula.`] : []),
      `Foco: ${op.extra ? op.extra + ". " : ""}uma ideia por slide, frases curtas e letra grande, para ${idade}; um slide de abertura que desperte a curiosidade, slides com o conteúdo, um slide com uma pergunta para a turma, um slide com os passos da atividade e um slide de fechamento com o que aprendemos.`,
      E.estiloVisual(etapa, "slides"),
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
      E.estiloVisual(etapa, "video"),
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

  // peças prontas de cada jogo desplugado (usadas no PDF e na fonte do Gemini Notebook)
  E.tipoDesplugado = (j) => ({ memoria_mesa: "memoria" })[j.tipo] || (["trilha", "bingo", "domino", "pistas", "cartas"].includes(j.tipo) ? j.tipo : "cartas");
  E.pecasDomino = function (j) {
    const P = (j.pares || []).filter((x) => x && (x.pergunta || x.resposta)); const n = P.length;
    return P.map((x, k) => ({ esq: (P[(k - 1 + n) % n] || {}).resposta || "", dir: x.pergunta || "" }));
  };
  E.cartelasBingo = function (j, qtd) {
    const R = [...new Set((j.itens || []).map((x) => String(x.resposta || "").trim()).filter(Boolean))];
    const lado = R.length >= 9 ? 3 : 2, cel = lado * lado; if (R.length < cel) return [];
    let semente = 7; const rnd = () => ((semente = (semente * 9301 + 49297) % 233280) / 233280);
    const vistos = new Set(), out = [];
    for (let t = 0; out.length < (qtd || 8) && t < 400; t++) {
      const v = R.slice(); for (let a = v.length - 1; a > 0; a--) { const b = Math.floor(rnd() * (a + 1)); [v[a], v[b]] = [v[b], v[a]]; }
      const esc = v.slice(0, cel), ch = esc.slice().sort().join("|");
      if (vistos.has(ch) && t < 300) continue; vistos.add(ch);
      out.push(Array.from({ length: lado }, (_, r) => esc.slice(r * lado, r * lado + lado)));
    }
    return out;
  };
  E.desplugadoParaDoc = function (j) {
    const tp = E.tipoDesplugado(j), B = [], rod = j.titulo || "";
    B.push({ t: "meta", rows: [["Objetivo", j.objetivo || ""], ["Jogadores", j.jogadores || ""], ["Materiais", (j.materiais || []).join(", ")]].concat(j.onde_comecar ? [["Onde começa", j.onde_comecar]] : []) });
    B.push({ t: "h2", x: "Como jogar" });
    B.push({ t: "ol", items: j.regras || [] });
    if (j.variacao_apoio || j.variacao_desafio) B.push({ t: "box", cor: "verde", title: "Variações", items: [j.variacao_apoio && "Com apoio: " + j.variacao_apoio, j.variacao_desafio && "Com desafio: " + j.variacao_desafio].filter(Boolean) });
    if (tp === "trilha") {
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
    if (tp === "bingo") {
      const it = j.itens || [], cart = E.cartelasBingo(j, 8);
      B.push({ t: "pb" });
      B.push({ t: "h2", x: "Cartelas (recorte e entregue uma por criança ou dupla)" });
      if (!cart.length) B.push({ t: "p", b: true, x: "Faltam respostas diferentes para montar as cartelas (são precisas pelo menos 4). Peça ao Gemini mais fichas." });
      B.push({ t: "cards", cols: 2, altura: 190, cards: cart.map((g, k) => ({ titulo: `Cartela ${k + 1}`, grade: g, rodape: rod })) });
      B.push({ t: "pb" });
      B.push({ t: "h2", x: "Fichas de chamada (o professor sorteia e lê)" });
      B.push({ t: "cards", cols: 3, altura: 110, cards: it.map((x, k) => ({ titulo: `Ficha ${k + 1}`, texto: x.chamada || "", rodape: "Resposta: " + (x.resposta || "") })) });
      B.push({ t: "pb" });
      B.push({ t: "h2", x: "Gabarito (para o professor)" });
      B.push({ t: "table", head: ["Ficha", "O professor lê", "Na cartela"], widths: [12, 58, 30], rows: it.map((x, k) => [String(k + 1), x.chamada || "", x.resposta || ""]) });
    } else if (tp === "memoria") {
      const P = j.pares || [], cs = [];
      P.forEach((x) => { cs.push({ titulo: rod || "Jogo da memória", texto: x.a || "", cor: 0 }); cs.push({ titulo: rod || "Jogo da memória", texto: x.b || "", cor: 0 }); });
      B.push({ t: "pb" });
      B.push({ t: "h2", x: "Cartas para recortar" });
      B.push({ t: "p", i: true, x: "Todas as cartas têm a mesma faixa, para não entregar os pares. Os pares estão no gabarito." });
      B.push({ t: "cards", cols: 3, altura: 120, cards: cs });
      B.push({ t: "pb" });
      B.push({ t: "h2", x: "Gabarito (para o professor)" });
      B.push({ t: "table", head: ["Par", "Carta A", "Carta B"], widths: [12, 44, 44], rows: P.map((x, k) => [String(k + 1), x.a || "", x.b || ""]) });
    } else if (tp === "domino") {
      const pc = E.pecasDomino(j);
      B.push({ t: "pb" });
      B.push({ t: "h2", x: "Peças para recortar" });
      B.push({ t: "p", i: true, x: "Cada peça junta uma resposta (à esquerda) com a próxima pergunta (à direita). Embaralhe antes de entregar." });
      B.push({ t: "cards", cols: 2, altura: 96, cards: pc.map((x) => ({ titulo: rod || "Dominó", metades: [x.esq, x.dir], cor: 0 })) });
      B.push({ t: "pb" });
      B.push({ t: "h2", x: "Gabarito: a ordem do dominó (para o professor)" });
      B.push({ t: "table", head: ["Ordem", "Pergunta", "Resposta (encaixa na peça seguinte)"], widths: [12, 54, 34], rows: (j.pares || []).map((x, k) => [String(k + 1), x.pergunta || "", x.resposta || ""]) });
    } else {
      const C = j.cartas || [], pis = tp === "pistas";
      B.push({ t: "pb" });
      B.push({ t: "h2", x: pis ? "Pistas para recortar e esconder" : "Cartas para recortar" });
      B.push({ t: "cards", cols: pis ? 2 : 3, altura: pis ? 150 : 130, cards: C.map((c, k) => ({ titulo: c.titulo || (pis ? `Pista ${k + 1}` : `Carta ${k + 1}`), texto: c.texto || "", rodape: rod })) });
      B.push({ t: "pb" });
      B.push({ t: "h2", x: "Gabarito (para o professor)" });
      if (pis) {
        B.push({ t: "table", head: ["Pista", "Onde esconder", "Resposta esperada"], widths: [16, 40, 44], rows: C.map((c, k) => [c.titulo || `Pista ${k + 1}`, c.onde_esconder || "", c.resposta || ""]) });
        if (j.final) B.push({ t: "box", cor: "amarelo", title: "No final", x: j.final });
      } else B.push({ t: "table", head: ["Carta", "Resposta esperada"], widths: [25, 75], rows: C.map((c, k) => [c.titulo || `Carta ${k + 1}`, c.resposta || ""]) });
    }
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
