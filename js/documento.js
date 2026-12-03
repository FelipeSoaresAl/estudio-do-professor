/* Estúdio do Professor — um documento, duas saídas (Word e PDF).
   Cada artefato monta uma lista de blocos e estas funções desenham os blocos:
   {t:'h1'|'h2'|'h3', x} {t:'p', x, b, i} {t:'ul'|'ol', items} {t:'meta', rows:[[k,v]]}
   {t:'table', head, rows, widths} {t:'box', title, x | items, cor} {t:'lines', n} {t:'pb'}
   {t:'cards', cards:[{titulo, texto, rodape, cor, grade:[[..]], metades:[esq, dir]}], cols} */
(function () {
  const E = (window.Estudio = window.Estudio || {});
  const COR = { navy: "1E293B", ciano: "0E7490", rosa: "BE185D", verde: "15803D", amarelo: "FEF3C7", cinza: "64748B", claro: "F1F5F9", azulclaro: "E0F2FE", verdeclaro: "DCFCE7", rosaclaro: "FCE7F3" };
  const FUNDO = { amarelo: "FEF3C7", azul: "E0F2FE", verde: "DCFCE7", rosa: "FCE7F3", cinza: "F1F5F9" };
  E.COR = COR;
  // cores das faixas das cartas (uma por carta, em rodízio; "cor" numérica fixa a cor de um par)
  const FAIXAS = ["0E7490", "BE185D", "15803D", "B45309", "6D28D9", "1D4ED8"];
  E.corCarta = (x, k) => FAIXAS[(typeof x.cor === "number" ? x.cor : k) % FAIXAS.length];

  // ---------------- WORD (.docx) ----------------
  E.paraWord = async function (doc) {
    await E.libs("docx");
    const D = window.docx;
    const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType, BorderStyle, PageBreak, Footer, PageNumber, TableLayoutType } = D;
    const LARG = 9900; const cols = (ws) => ({ columnWidths: ws.map((w) => Math.round(LARG * w / 100)), layout: TableLayoutType.FIXED });
    const run = (x, o = {}) => new TextRun({ text: String(x == null ? "" : x), font: "Calibri", size: o.size || 22, bold: o.b, italics: o.i, color: o.cor });
    // permite **negrito** simples dentro do texto
    const runs = (x, o = {}) => String(x == null ? "" : x).split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((p) => p.startsWith("**") ? run(p.slice(2, -2), { ...o, b: true }) : run(p, o));
    const par = (x, o = {}) => new Paragraph({ children: runs(x, o), spacing: { after: o.after == null ? 120 : o.after }, alignment: o.centro ? AlignmentType.CENTER : undefined });
    const cell = (x, o = {}) => new TableCell({
      children: (Array.isArray(x) ? x : String(x == null ? "" : x).split("\n")).map((t) => par(t, { size: o.size || 20, b: o.b, after: 40 })),
      shading: o.fundo ? { type: ShadingType.CLEAR, color: "auto", fill: o.fundo } : undefined,
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
      width: o.w ? { size: o.w, type: WidthType.PERCENTAGE } : undefined,
    });
    const out = [];
    out.push(new Paragraph({ children: [run(doc.titulo, { size: 36, b: true, cor: COR.navy })], spacing: { after: 80 } }));
    if (doc.subtitulo) out.push(new Paragraph({ children: [run(doc.subtitulo, { size: 22, cor: COR.ciano })], spacing: { after: 240 } }));
    for (const b of doc.blocos) {
      if (b.t === "h1") out.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [run(b.x, { size: 30, b: true, cor: COR.navy })], spacing: { before: 280, after: 120 } }));
      else if (b.t === "h2") out.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [run(b.x, { size: 26, b: true, cor: COR.ciano })], spacing: { before: 220, after: 100 } }));
      else if (b.t === "h3") out.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: [run(b.x, { size: 23, b: true, cor: COR.navy })], spacing: { before: 160, after: 80 } }));
      else if (b.t === "p") out.push(par(b.x, { b: b.b, i: b.i }));
      else if (b.t === "ul" || b.t === "ol") (b.items || []).forEach((it, k) => out.push(new Paragraph({ children: runs((b.t === "ol" ? k + 1 + ". " : "• ") + it), indent: { left: 360, hanging: 260 }, spacing: { after: 60 } })));
      else if (b.t === "meta") out.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, ...cols([28, 72]), rows: b.rows.map(([k, v]) => new TableRow({ children: [cell(k, { b: true, fundo: FUNDO.cinza, w: 28 }), cell(v, { w: 72 })] })) }));
      else if (b.t === "table") {
        const n = (b.head || b.rows[0] || []).length;
        const ws = b.widths || Array(n).fill(Math.floor(100 / n));
        const rows = [];
        if (b.head) rows.push(new TableRow({ tableHeader: true, children: b.head.map((h, k) => cell(h, { b: true, fundo: COR.navy === "" ? undefined : "CFFAFE", w: ws[k] })) }));
        b.rows.forEach((r) => rows.push(new TableRow({ children: r.map((c, k) => cell(c, { w: ws[k] })) })));
        out.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, ...cols(ws), rows }));
        out.push(par("", { after: 60 }));
      } else if (b.t === "box") {
        const linhas = [];
        if (b.title) linhas.push(par(b.title, { b: true, after: 60 }));
        if (b.x) linhas.push(par(b.x, { after: 40 }));
        (b.items || []).forEach((it) => linhas.push(par("• " + it, { after: 40 })));
        out.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [new TableRow({ children: [new TableCell({ children: linhas, shading: { type: ShadingType.CLEAR, color: "auto", fill: FUNDO[b.cor] || FUNDO.azul }, margins: { top: 120, bottom: 120, left: 160, right: 160 } })] })] }));
        out.push(par("", { after: 60 }));
      } else if (b.t === "lines") for (let k = 0; k < (b.n || 3); k++) out.push(new Paragraph({ children: [run(" ")], border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "94A3B8" } }, spacing: { after: 200 } }));
      else if (b.t === "aluno") {
        (b.campos || ["Nome"]).forEach((c) => out.push(new Paragraph({ children: [run(c + ":", { size: 28, b: true, cor: COR.navy })], border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: "64748B" } }, spacing: { before: 120, after: 280 } })));
      }
      else if (b.t === "pb") out.push(new Paragraph({ children: [new PageBreak()] }));
      else if (b.t === "cards") {
        const cols = b.cols || 2, rows = [];
        for (let k = 0; k < b.cards.length; k += cols) rows.push(new TableRow({ children: b.cards.slice(k, k + cols).concat(Array(Math.max(0, cols - b.cards.slice(k, k + cols).length)).fill(null)).map((c, q) => c ? new TableCell({ children: [par(c.titulo || "", { b: true, size: 22, after: 60, cor: E.corCarta(c, k + q), centro: true }), ...(c.grade ? c.grade.map((r) => par(r.join("   •   "), { size: 22, after: 60, centro: true, b: true })) : [par(c.metades ? `${c.metades[0] || ""}   ┃   ${c.metades[1] || ""}` : (c.texto || ""), { size: 24, after: 60, centro: true })]), ...(c.rodape ? [par(c.rodape, { i: true, size: 18, centro: true })] : [])], margins: { top: 200, bottom: 200, left: 160, right: 160 }, width: { size: Math.floor(100 / cols), type: WidthType.PERCENTAGE } }) : new TableCell({ children: [par("")] })) }));
        out.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows }));
      }
    }
    const rodape = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [run(doc.rodape || "Estúdio do Professor • feito com apoio de IA e revisado pelo professor", { size: 16, cor: COR.cinza }), run("   •   p. ", { size: 16, cor: COR.cinza }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: COR.cinza })] })] });
    const d = new Document({ creator: "Estúdio do Professor", title: doc.titulo, sections: [{ properties: { page: { margin: { top: 1000, bottom: 1000, left: 1000, right: 1000 } } }, footers: { default: rodape }, children: out }] });
    return Packer.toBlob(d);
  };

  // ---------------- PDF (pdfmake) ----------------
  const hex = (c) => "#" + c;
  E.paraPDFDef = function (doc) {
    const c = [];
    const rich = (x) => String(x == null ? "" : x).split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((p) => p.startsWith("**") ? { text: p.slice(2, -2), bold: true } : { text: p });
    c.push({ text: doc.titulo, style: "titulo" });
    if (doc.subtitulo) c.push({ text: doc.subtitulo, style: "subtitulo" });
    for (const b of doc.blocos) {
      if (b.t === "h1") c.push({ text: b.x, style: "h1" });
      else if (b.t === "h2") c.push({ text: b.x, style: "h2" });
      else if (b.t === "h3") c.push({ text: b.x, style: "h3" });
      else if (b.t === "p") c.push({ text: rich(b.x), bold: b.b, italics: b.i, margin: [0, 0, 0, 6] });
      else if (b.t === "ul") c.push({ ul: (b.items || []).map(rich), margin: [0, 0, 0, 8] });
      else if (b.t === "ol") c.push({ ol: (b.items || []).map(rich), margin: [0, 0, 0, 8] });
      else if (b.t === "meta") c.push({ table: { widths: ["28%", "*"], body: b.rows.map(([k, v]) => [{ text: k, bold: true, fillColor: hex(FUNDO.cinza) }, { text: rich(v) }]) }, layout: "lightHorizontalLines", margin: [0, 0, 0, 10] });
      else if (b.t === "table") {
        const n = (b.head || b.rows[0] || []).length;
        const ws = (b.widths || Array(n).fill(Math.floor(100 / n))).map((w) => w + "%");
        const body = [];
        if (b.head) body.push(b.head.map((h) => ({ text: h, bold: true, fillColor: "#CFFAFE" })));
        b.rows.forEach((r) => body.push(r.map((x) => ({ text: rich(x) }))));
        c.push({ table: { headerRows: b.head ? 1 : 0, keepWithHeaderRows: b.head ? 1 : 0, widths: ws, body, dontBreakRows: true, heights: b.altura || undefined }, layout: { hLineColor: "#CBD5E1", vLineColor: "#CBD5E1", paddingTop: () => 4, paddingBottom: () => 4 }, fontSize: 9.5, margin: [0, 2, 0, 10] });
      } else if (b.t === "box") {
        const st = [];
        if (b.title) st.push({ text: b.title, bold: true, margin: [0, 0, 0, 4] });
        if (b.x) st.push({ text: rich(b.x) });
        if (b.items && b.items.length) st.push({ ul: b.items.map(rich) });
        c.push({ table: { widths: ["*"], body: [[{ stack: st, fillColor: hex(FUNDO[b.cor] || FUNDO.azul), margin: [6, 6, 6, 6] }]] }, layout: "noBorders", margin: [0, 2, 0, 10], unbreakable: true });
      } else if (b.t === "lines") for (let k = 0; k < (b.n || 3); k++) c.push({ canvas: [{ type: "line", x1: 0, y1: 16, x2: 515, y2: 16, lineWidth: 0.6, lineColor: "#94A3B8" }] });
      else if (b.t === "aluno") {
        const cs = b.campos || ["Nome"];
        c.push({ table: { widths: cs.map((x) => (/Nome/.test(x) ? "*" : 120)), body: [cs.map((x) => ({ stack: [{ text: x + ":", bold: true, fontSize: 13, color: hex(COR.navy) }, { text: " ", fontSize: 22 }] }))] }, layout: { hLineWidth: (i) => (i === 1 ? 1.2 : 0), vLineWidth: () => 0, hLineColor: () => "#64748B", paddingLeft: () => 0, paddingRight: () => 14 }, margin: [0, 2, 0, 16] });
      }
      else if (b.t === "pb") c.push({ text: "", pageBreak: "after" });
      else if (b.t === "cards") {
        const cols = b.cols || 2, body = [];
        for (let k = 0; k < b.cards.length; k += cols) {
          const lin = b.cards.slice(k, k + cols).map((x, q) => {
            const cor = hex(E.corCarta(x, k + q));
            const faixa = { table: { widths: ["*"], body: [[{ text: x.titulo || "", bold: true, fontSize: 11, color: "#FFFFFF", fillColor: cor, alignment: "center", margin: [4, 3, 4, 3] }]] }, layout: "noBorders", margin: [0, 0, 0, 8] };
            let meio;
            if (x.grade) meio = { table: { widths: Array(x.grade[0].length).fill("*"), heights: 40, body: x.grade.map((r) => r.map((t) => ({ text: t, alignment: "center", bold: true, fontSize: 11, margin: [2, 10, 2, 2] }))) }, layout: { hLineColor: () => cor, vLineColor: () => cor, hLineWidth: () => 1.2, vLineWidth: () => 1.2 } };
            else if (x.metades) meio = { table: { widths: ["*", "*"], body: [[{ text: x.metades[0] || "", alignment: "center", fontSize: 12, bold: true, margin: [4, 8, 4, 8] }, { text: x.metades[1] || "", alignment: "center", fontSize: 12, margin: [4, 8, 4, 8] }]] }, layout: { hLineWidth: () => 0, vLineWidth: (i) => (i === 1 ? 2.5 : 0), vLineColor: () => cor } };
            else meio = { text: rich(x.texto || ""), fontSize: 13, alignment: "center", margin: [2, 4, 2, 0] };
            return { stack: [faixa, meio, x.rodape ? { text: x.rodape, italics: true, fontSize: 8.5, color: hex(COR.cinza), alignment: "center", margin: [0, 8, 0, 0] } : ""], margin: [6, 6, 6, 6] };
          });
          while (lin.length < cols) lin.push({ text: "" });
          body.push(lin);
        }
        c.push({ table: { widths: Array(cols).fill("*"), heights: b.altura || 150, body, dontBreakRows: true }, layout: { hLineStyle: () => ({ dash: { length: 4 } }), vLineStyle: () => ({ dash: { length: 4 } }), hLineColor: () => "#94A3B8", vLineColor: () => "#94A3B8" } });
      }
    }
    return {
      pageSize: "A4", pageMargins: [40, 46, 40, 50], content: c,
      footer: (p, t) => ({ text: (doc.rodape || "Estúdio do Professor • feito com apoio de IA e revisado pelo professor") + `   •   ${p}/${t}`, alignment: "center", fontSize: 8, color: hex(COR.cinza), margin: [0, 16, 0, 0] }),
      defaultStyle: { font: "Roboto", fontSize: 10.5, lineHeight: 1.15, color: "#0F172A" },
      styles: {
        titulo: { fontSize: 20, bold: true, color: hex(COR.navy), margin: [0, 0, 0, 2] },
        subtitulo: { fontSize: 11, color: hex(COR.ciano), margin: [0, 0, 0, 14] },
        h1: { fontSize: 15, bold: true, color: hex(COR.navy), margin: [0, 12, 0, 6] },
        h2: { fontSize: 12.5, bold: true, color: hex(COR.ciano), margin: [0, 10, 0, 4] },
        h3: { fontSize: 11, bold: true, color: hex(COR.navy), margin: [0, 8, 0, 3] },
      },
    };
  };
  E.paraPDF = async function (doc) {
    await E.libs("pdf");
    return new Promise((ok) => pdfMake.createPdf(E.paraPDFDef(doc)).getBlob(ok));
  };

  // pré-visualização em HTML (mesmos blocos)
  E.paraHTML = function (doc) {
    const s = E.esc, rich = (x) => s(x).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
    let h = `<h1 class="doc-t">${s(doc.titulo)}</h1>` + (doc.subtitulo ? `<p class="doc-st">${s(doc.subtitulo)}</p>` : "");
    for (const b of doc.blocos) {
      if (/^h[123]$/.test(b.t)) h += `<${b.t}>${s(b.x)}</${b.t}>`;
      else if (b.t === "p") h += `<p${b.i ? ' class="it"' : ""}>${b.b ? "<b>" : ""}${rich(b.x)}${b.b ? "</b>" : ""}</p>`;
      else if (b.t === "ul" || b.t === "ol") h += `<${b.t}>${(b.items || []).map((i) => `<li>${rich(i)}</li>`).join("")}</${b.t}>`;
      else if (b.t === "meta") h += `<table class="meta">${b.rows.map(([k, v]) => `<tr><th>${s(k)}</th><td>${rich(v)}</td></tr>`).join("")}</table>`;
      else if (b.t === "table") h += `<div class="tbl" tabindex="0" role="region" aria-label="Tabela (role para o lado)"><table>${b.head ? `<tr>${b.head.map((x) => `<th>${s(x)}</th>`).join("")}</tr>` : ""}${b.rows.map((r) => `<tr>${r.map((x) => `<td>${rich(x)}</td>`).join("")}</tr>`).join("")}</table></div>`;
      else if (b.t === "box") h += `<div class="box ${b.cor || "azul"}">${b.title ? `<b>${s(b.title)}</b>` : ""}${b.x ? `<p>${rich(b.x)}</p>` : ""}${b.items ? `<ul>${b.items.map((i) => `<li>${rich(i)}</li>`).join("")}</ul>` : ""}</div>`;
      else if (b.t === "lines") h += `<div class="linhas">${"<span></span>".repeat(b.n || 3)}</div>`;
      else if (b.t === "aluno") h += `<div class="aluno">${(b.campos || ["Nome"]).map((x) => `<span><b>${s(x)}:</b></span>`).join("")}</div>`;
      else if (b.t === "pb") h += `<hr class="pb">`;
      else if (b.t === "cards") h += `<div class="cards c${b.cols || 2}">${b.cards.map((x, k) => { const cor = "#" + E.corCarta(x, k); const meio = x.grade ? `<table class="grade-bingo" style="--c:${cor}">${x.grade.map((r) => `<tr>${r.map((t) => `<td>${s(t)}</td>`).join("")}</tr>`).join("")}</table>` : x.metades ? `<div class="domino" style="--c:${cor}"><span><b>${s(x.metades[0] || "")}</b></span><span>${s(x.metades[1] || "")}</span></div>` : `<p>${rich(x.texto || "")}</p>`; return `<div class="card" style="--c:${cor}"><b class="faixa">${s(x.titulo || "")}</b>${meio}${x.rodape ? `<small>${s(x.rodape)}</small>` : ""}</div>`; }).join("")}</div>`;
    }
    return h;
  };
})();
