/* Estúdio do Professor — funções comuns (BNCC, pedido, JSON, downloads). */
(function () {
  const E = (window.Estudio = window.Estudio || {});

  // ---------- BNCC ----------
  E.ETAPAS = {
    EI: "Educação Infantil",
    AI: "Ensino Fundamental — Anos Iniciais (1º ao 5º ano)",
    AF: "Ensino Fundamental — Anos Finais (6º ao 9º ano)",
  };
  E.FAIXAS_EI = [
    "Bebês (0 a 1 ano e 6 meses)",
    "Crianças bem pequenas (1 ano e 7 meses a 3 anos e 11 meses)",
    "Crianças pequenas (4 e 5 anos)",
  ];
  E.semAcento = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  // DCRC (Documento Curricular Referencial do Ceará): carregado só quando o professor liga a opção
  E.dcrcPronto = () => !!window.DCRC;
  E.dcrc = (c) => (window.DCRC && window.DCRC.objetos[c]) || null;
  const todas = (comDcrc) => (comDcrc && window.DCRC ? BNCC.concat(window.DCRC.habilidades_ce) : BNCC);
  E.componentes = function (etapa) {
    const set = new Set(BNCC.filter((h) => h.e === etapa).map((h) => h.comp));
    return [...set].sort((a, b) => a.localeCompare(b, "pt"));
  };

  // filtro: etapa, ano (número) ou faixa (texto), componente ('' = todos), busca livre
  E.filtrar = function ({ etapa, ano, faixa, comp, busca, dcrc }) {
    const q = E.semAcento(busca).split(/\s+/).filter(Boolean);
    return todas(dcrc).filter((h) => {
      if (h.e !== etapa) return false;
      if (etapa === "EI") { if (faixa && h.f !== faixa) return false; }
      else if (ano && !h.a.includes(+ano)) return false;
      if (comp && h.comp !== comp) return false;
      if (q.length) {
        const d = dcrc && E.dcrc(h.c);
        const alvo = E.semAcento(h.c + " " + h.t + " " + h.comp + (d ? " " + (d.o || "") + " " + (d.x || "") : ""));
        return q.every((w) => alvo.includes(w));
      }
      return true;
    });
  };
  E.porCodigo = (c) => { const k = (c || "").toUpperCase().replace(/[()\s]/g, ""); return todas(true).find((h) => h.c === k); };
  // texto do DCRC para o pedido: objeto de conhecimento e objetos específicos de cada habilidade
  E.textoDCRC = function (habs) {
    return habs.map((h) => { const d = E.dcrc(h.c); if (!d) return `(${h.c}) sem quadro próprio no DCRC: siga o texto da habilidade.`;
      return d.p ? `(${h.c}) Práticas pedagógicas sugeridas pelo DCRC: ${d.p}` : `(${h.c})${d.pl ? " Prática de linguagem: " + d.pl + "." : ""} Objeto de conhecimento: ${d.o || "—"}. Objetos específicos (DCRC): ${d.x || "—"}`; }).join("\n");
  };

  // ---------- Boas práticas do curso (entram em todo pedido) ----------
  E.regrasBase = function (etapa) {
    const r = [
      "Escreva em português do Brasil, com linguagem simples e direta.",
      "Use SOMENTE as habilidades/objetivos da BNCC listados neste pedido, com o código e o texto exatamente como estão. Não invente códigos.",
      "Nunca use nem peça nomes, fotos, laudos, notas ou qualquer dado pessoal de estudantes. Descreva a turma de forma geral.",
      "Traga o contexto de Sobral-CE só quando fizer sentido para a habilidade e para a turma (bairros, praças, feiras, festas, cultura, ciência, economia e saberes das famílias), mostrando a cidade e o Nordeste de forma positiva, diversa e atual. Não faça da seca ou do semiárido o tema se o professor não pediu, e nada de estereótipos de pobreza, fome, atraso ou sofrimento. Marque com [CONFERIR] todo fato, data, número, lei ou fonte que precise ser verificado pelo professor.",
      "Tudo precisa caber no tempo previsto e usar recursos de uma escola pública: lousa, caderno, cópias impressas e materiais simples.",
      "Pense na equidade: apoio para quem ainda tem dificuldade de leitura e desafio para quem avança, sem rotular nenhuma criança (nada de 'turma fraca' ou 'alunos fracos').",
    ];
    if (etapa === "AI")
      r.push("Turma dos Anos Iniciais: as crianças NÃO usam IA generativa, nem com supervisão (Parecer CNE/CP nº 15/2026, art. 22). A IA fica com o professor; tudo o que as crianças fazem acontece sem IA.");
    if (etapa === "EI")
      r.push("Educação Infantil: a criança não usa IA (Parecer CNE/CP nº 15/2026, art. 21). Pense em experiências, interações e brincadeiras, com observação e registro pelo professor. Nada de notas, provas ou níveis para as crianças.");
    if (etapa === "AF")
      r.push("Anos Finais: se houver uso de IA pelos estudantes, só com mediação do professor e com objetivo pedagógico claro (Parecer CNE/CP nº 15/2026, art. 23).");
    return r;
  };

  E.listaHabilidades = (habs) => habs.map((h) => `(${h.c}) ${h.t}`).join("\n");

  // ---------- JSON colado pelo professor ----------
  E.lerJSON = function (texto) {
    if (!texto || !texto.trim()) throw new Error("Cole aqui a resposta do Gemini.");
    let s = texto.trim();
    const bloco = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (bloco) s = bloco[1];
    const i = s.indexOf("{"), j = s.lastIndexOf("}");
    if (i < 0 || j < 0) throw new Error("Não encontrei o bloco de dados (JSON) na resposta. Peça ao Gemini: \"Reenvie só o JSON completo, num bloco de código.\"");
    s = s.slice(i, j + 1);
    const limpar = (x) => x.replace(/[“”]/g, '"').replace(/,\s*([}\]])/g, "$1");
    try { return JSON.parse(s); } catch (e1) {
      try { return JSON.parse(limpar(s)); } catch (e2) {
        throw new Error("A resposta parece incompleta ou com erro de formatação. Peça ao Gemini: \"Reenvie só o JSON completo, num bloco de código, sem cortar.\"");
      }
    }
  };

  // confere códigos citados contra a BNCC oficial e contra a lista pedida
  E.conferirCodigos = function (obj, pedidos) {
    const txt = JSON.stringify(obj);
    const achados = [...new Set((txt.match(/(?:CE)?E[IF]\d{2}[A-Z]{2}\d{2}(?:CE)?/g) || []))];
    const inexistentes = achados.filter((c) => !E.porCodigo(c));
    const foraDaLista = pedidos && pedidos.length ? achados.filter((c) => E.porCodigo(c) && !pedidos.includes(c)) : [];
    return { achados, inexistentes, foraDaLista };
  };

  // ---------- utilitários de tela ----------
  E.$ = (sel, el) => (el || document).querySelector(sel);
  E.$$ = (sel, el) => [...(el || document).querySelectorAll(sel)];
  E.esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // copia com 3 tentativas: API moderna → execCommand → seleção manual (o professor toca em "Copiar" do sistema)
  E.copiar = async function (texto, botao, alvoManual) {
    let ok = false;
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(texto); ok = true; } } catch (e) {}
    if (!ok) {
      const ta = document.createElement("textarea");
      ta.value = texto; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
      document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, texto.length);
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      ta.remove();
    }
    if (ok) {
      if (botao) { const o = botao.dataset.rot || botao.textContent; botao.dataset.rot = o; botao.textContent = "Copiado ✓"; setTimeout(() => (botao.textContent = o), 2200); }
      E.toast("Pedido copiado! Agora abra o Gemini, cole e envie.");
    } else if (alvoManual) {
      const det = alvoManual.closest("details"); if (det) det.open = true;
      const r = document.createRange(); r.selectNodeContents(alvoManual);
      const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      alvoManual.scrollIntoView({ behavior: "smooth", block: "center" });
      E.toast("Seu navegador não deixou copiar sozinho. O texto já está selecionado: toque em \"Copiar\" no menu que aparece.", 6000);
    }
    return ok;
  };

  // bibliotecas pesadas (Word, PDF, PowerPoint) só são baixadas quando precisam: a página abre rápido no celular
  const LIBS = { docx: ["lib/docx.umd.js"], pdf: ["lib/pdfmake.min.js", "lib/vfs_fonts.js"], pptx: ["lib/pptxgen.bundle.js"], dcrc: ["js/dcrc-data.js?v=18"] };
  const libsProntas = {};
  const script = (src) => new Promise((ok, erro) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); erro(new Error("a conexão falhou ao baixar uma parte do Estúdio. Confira a internet e toque de novo.")); }; document.head.appendChild(s); });
  const libsOk = {};
  const carregar = (n) => libsProntas[n] || (libsProntas[n] = LIBS[n].reduce((p, src) => p.then(() => script(src)), Promise.resolve()).then(() => { libsOk[n] = true; }).catch((e) => { delete libsProntas[n]; throw e; }));
  E.libs = (...nomes) => {
    if (nomes.some((n) => !libsOk[n] && n !== "dcrc")) E.toast("Preparando o arquivo… Na primeira vez pode levar alguns segundos.", 8000);
    return Promise.all(nomes.map(carregar));
  };
  E.preCarregar = (...nomes) => { const f = () => Promise.all(nomes.map(carregar)).catch(() => {}); if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 5000 }); else setTimeout(f, 1500); };
  E.toast = function (msg, ms) {
    let t = document.getElementById("toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("on");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), ms || 3500);
  };

  E.baixar = function (blob, nome) {
    if (window.saveAs) return window.saveAs(blob, nome);
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  E.nomeArquivo = (t, ext) => (E.semAcento(t || "documento").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "documento") + "." + ext;

  E.aviso = function (el, tipo, html) {
    el.className = "aviso " + tipo; el.innerHTML = html; el.hidden = false;
  };

  // guarda e recupera o último plano (para mandar à Fábrica de Artefatos)
  E.guardar = (k, v) => { try { localStorage.setItem("estudio:" + k, JSON.stringify(v)); } catch (e) {} };
  E.recuperar = (k) => { try { return JSON.parse(localStorage.getItem("estudio:" + k)); } catch (e) { return null; } };

  // ---------- componente de seleção de habilidades ----------
  // monta, dentro de 'raiz', os campos etapa/ano/componente/busca e a lista com checkboxes
  E.TURMAS = [
    ["Educação Infantil", [["EI:0", "Bebês (0 a 1 ano e 6 meses)"], ["EI:1", "Crianças bem pequenas (1a7m a 3a11m)"], ["EI:2", "Crianças pequenas (4 e 5 anos)"]]],
    ["Ensino Fundamental — Anos Iniciais", [1, 2, 3, 4, 5].map((a) => ["AI:" + a, a + "º ano"])],
    ["Ensino Fundamental — Anos Finais", [6, 7, 8, 9].map((a) => ["AF:" + a, a + "º ano"])],
  ];
  // monta, dentro de 'raiz', turma / componente / busca e a lista com checkboxes
  E.seletorBNCC = function (raiz, aoMudar) {
    raiz.innerHTML = `
      <div class="grade2">
        <label>Turma <span class="obrig" aria-hidden="true">*</span>
          <select data-k="turma" aria-required="true">${E.TURMAS.map(([g, ops]) => `<optgroup label="${g}">${ops.map(([v, n]) => `<option value="${v}"${v === "AI:1" ? " selected" : ""}>${n}</option>`).join("")}</optgroup>`).join("")}</select></label>
        <label><span data-rot-comp>Componente</span>
          <select data-k="comp"></select></label>
      </div>
      <label>Buscar por palavra ou código
        <input data-k="busca" type="search" placeholder="ex.: leitura, fração, EF03MA01" autocomplete="off"></label>
      <label class="opcao-dcrc"><input type="checkbox" data-k="dcrc"> <span><b>Mostrar também o DCRC (Ceará)</b><br><span class="mini">Objetos de conhecimento e objetos específicos do Documento Curricular Referencial do Ceará em cada habilidade, e as habilidades próprias do Ceará.</span></span></label>
      <p class="rotulo-lista">Habilidades da BNCC <span class="obrig" aria-hidden="true">*</span> <span class="mini" data-cont aria-live="polite"></span></p>
      <div class="lista-habs" data-lista></div>
      <div class="escolhidas" data-escolhidas aria-live="polite"></div>`;
    const st = { sel: new Map(), pronto: false };
    const g = (k) => E.$(`[data-k="${k}"]`, raiz);
    const comDcrc = () => g("dcrc").checked && E.dcrcPronto();
    const blocoDcrc = (h) => {
      const d = comDcrc() && E.dcrc(h.c); if (!d) return "";
      const corta = (t) => (t.length > 230 ? t.slice(0, 227) + "…" : t);
      return `<span class="dcrc"><b>DCRC</b> ${d.p ? "Práticas sugeridas: " + E.esc(corta(d.p)) : `${d.o ? "<i>Objeto:</i> " + E.esc(d.o) + ". " : ""}${d.x ? "<i>Específicos:</i> " + E.esc(corta(d.x)) : ""}`}</span>`;
    };
    async function ligarDcrc() {
      if (!g("dcrc").checked) { lista(); st.pronto && aoMudar && aoMudar(api); return; }
      E.$("[data-cont]", raiz).textContent = "Carregando o DCRC…";
      try { await E.libs("dcrc"); } catch (e) { g("dcrc").checked = false; E.toast("Não consegui carregar o DCRC. Confira a internet e tente de novo.", 5000); }
      lista(); st.pronto && aoMudar && aoMudar(api);
    }
    const partes = () => { const [et, n] = g("turma").value.split(":"); return { etapa: et, n: +n }; };
    function componentes() {
      const { etapa } = partes(), atual = g("comp").value;
      E.$("[data-rot-comp]", raiz).textContent = etapa === "EI" ? "Campo de experiência" : "Componente";
      const lista = E.componentes(etapa);
      g("comp").innerHTML = `<option value="">Todos</option>` + lista.map((c) => `<option>${c}</option>`).join("");
      if (lista.includes(atual)) g("comp").value = atual;
    }
    function filtro() {
      const { etapa, n } = partes();
      return { etapa, ano: etapa === "EI" ? "" : n, faixa: etapa === "EI" ? E.FAIXAS_EI[n] : "", comp: g("comp").value, busca: g("busca").value, dcrc: comDcrc() };
    }
    function lista() {
      const r = E.filtrar(filtro());
      E.$("[data-cont]", raiz).textContent = r.length ? `${r.length} encontrada(s). Marque de 1 a 4.` : "Nenhuma encontrada. Tente outra palavra ou escolha \"Todos\".";
      E.$("[data-lista]", raiz).innerHTML = r.slice(0, 120).map((h) => `
        <label class="hab"><input type="checkbox" value="${h.c}" ${st.sel.has(h.c) ? "checked" : ""}>
          <span><b>${h.c}</b> <small>${E.esc(h.comp)}</small>${h.ce ? ' <span class="selo-ce">só no DCRC</span>' : ""}<br>${E.esc(h.t)}${blocoDcrc(h)}</span></label>`).join("") +
        (r.length > 120 ? `<p class="mini" style="padding:8px 12px">Mostrando 120. Use a busca para achar mais rápido.</p>` : "");
    }
    function escolhidas() {
      const v = [...st.sel.values()];
      E.$("[data-escolhidas]", raiz).innerHTML = v.length
        ? `<b>Escolhidas (${v.length}):</b> ` + v.map((h) => `<span class="chip">${h.c} <button type="button" data-tira="${h.c}" aria-label="remover ${h.c}">×</button></span>`).join(" ")
        : `<span class="mini">Nenhuma habilidade escolhida ainda.</span>`;
      st.pronto && aoMudar && aoMudar(api);
    }
    raiz.addEventListener("change", (ev) => {
      const t = ev.target;
      if (t.dataset.k === "dcrc") { ligarDcrc(); return; }
      if (t.matches('input[type="checkbox"]')) {
        if (t.checked) st.sel.set(t.value, E.porCodigo(t.value)); else st.sel.delete(t.value);
        escolhidas(); return;
      }
      if (t.dataset.k === "busca") return; // a busca já filtra no input; redesenhar no change (ao sair do campo) engolia o 1º toque na lista
      if (t.dataset.k === "turma") componentes();
      lista();
      st.pronto && aoMudar && aoMudar(api);
    });
    raiz.addEventListener("input", (ev) => { if (ev.target.dataset.k === "busca") lista(); });
    raiz.addEventListener("click", (ev) => {
      const c = ev.target.dataset && ev.target.dataset.tira;
      if (c) { st.sel.delete(c); lista(); escolhidas(); }
    });
    const api = {
      etapa: () => partes().etapa,
      ano: () => (partes().etapa === "EI" ? "" : String(partes().n)),
      faixa: () => (partes().etapa === "EI" ? E.FAIXAS_EI[partes().n] : ""),
      turmaValor: () => g("turma").value,
      escolhidas: () => [...st.sel.values()],
      dcrc: () => comDcrc(),
      definir: (o) => {
        let v = o.turma;
        if (!v && o.etapa) v = o.etapa === "EI" ? "EI:" + Math.max(0, E.FAIXAS_EI.indexOf(o.faixa)) : o.etapa + ":" + (o.ano || (o.etapa === "AF" ? 6 : 1));
        if (v && g("turma").querySelector(`option[value="${v}"]`)) { g("turma").value = v; componentes(); }
        const fim = () => { (o.habs || []).forEach((c) => { const h = E.porCodigo(c); if (h) st.sel.set(h.c, h); }); lista(); escolhidas(); };
        if (o.dcrc) { g("dcrc").checked = true; E.libs("dcrc").catch(() => { g("dcrc").checked = false; }).then(fim); } else fim();
      },
      turmaTexto: () => { const { etapa, n } = partes(); return etapa === "EI" ? "Educação Infantil — " + E.FAIXAS_EI[n] : `${n}º ano do Ensino Fundamental`; },
    };
    componentes(); lista(); escolhidas();
    st.pronto = true;
    return api;
  };
})();
