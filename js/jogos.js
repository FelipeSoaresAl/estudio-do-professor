/* Jogo virtual: gera um arquivo HTML único (quiz ou memória), que funciona offline. */
(function () {
  const E = window.Estudio;

  E.jogoHTML = function (j) {
    const dados = JSON.stringify(j).replace(/</g, "\\u003c");
    return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${E.esc(j.titulo || "Jogo")}</title>
<style>
:root{--navy:#1E293B;--ciano:#0891B2;--rosa:#DB2777;--verde:#16A34A;--amarelo:#F59E0B;--claro:#F1F5F9}
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:linear-gradient(160deg,#0f172a,#1e3a5f);color:var(--navy);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:16px}
.app{background:#fff;border-radius:24px;max-width:900px;width:100%;padding:clamp(18px,4vw,40px);box-shadow:0 20px 60px #0006}
h1{margin:0 0 6px;font-size:clamp(22px,4vw,36px)}.sub{color:#64748B;margin:0 0 20px}
.barra{height:10px;background:var(--claro);border-radius:9px;overflow:hidden;margin:10px 0 22px}.barra i{display:block;height:100%;background:var(--ciano);transition:width .4s}
.q{font-size:clamp(20px,3.4vw,32px);font-weight:700;margin:0 0 20px}
.alts{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}
button{font:inherit;border:0;cursor:pointer}
.alt{background:var(--claro);border-radius:16px;padding:18px;font-size:clamp(17px,2.6vw,24px);text-align:left;border:3px solid transparent;transition:.15s}
.alt:hover{border-color:var(--ciano)}.alt.ok{background:#DCFCE7;border-color:var(--verde)}.alt.no{background:#FCE7F3;border-color:var(--rosa)}
.fb{margin:18px 0 0;padding:14px 16px;border-radius:14px;background:#E0F2FE;font-size:clamp(16px,2.2vw,20px)}
.btn{background:var(--ciano);color:#fff;border-radius:999px;padding:14px 26px;font-weight:700;font-size:18px;margin-top:18px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px}
.carta{aspect-ratio:4/3;border-radius:16px;background:var(--navy);color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;padding:10px;font-size:clamp(15px,2vw,20px);font-weight:700;transition:transform .3s}
.carta.aberta{background:#E0F2FE;color:var(--navy)}.carta.par{background:#DCFCE7;color:var(--navy);cursor:default}
.placar{display:flex;gap:16px;flex-wrap:wrap;font-weight:700;color:#475569}
.fim{text-align:center}.fim .grande{font-size:64px}
footer{margin-top:22px;font-size:12px;color:#94A3B8}
</style></head><body><main class="app" id="app"></main>
<script>
const J=${dados};
const app=document.getElementById('app');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rod='<footer>Estúdio do Professor • jogo sem IA, conduzido pelo professor</footer>';
function inicio(){app.innerHTML='<h1>'+esc(J.titulo)+'</h1><p class="sub">'+esc(J.instrucoes||'')+'</p><button class="btn" onclick="'+(J.tipo==='memoria'?'memoria()':'quiz(0,0)')+'">Começar</button>'+rod}
function quiz(i,pts){const P=J.perguntas||[];if(i>=P.length)return fim(pts,P.length);const p=P[i];
app.innerHTML='<div class="placar"><span>Pergunta '+(i+1)+' de '+P.length+'</span><span>⭐ '+pts+'</span></div><div class="barra"><i style="width:'+(i/P.length*100)+'%"></i></div><p class="q">'+esc(p.pergunta)+'</p><div class="alts">'+(p.alternativas||[]).map((a,k)=>'<button class="alt" data-k="'+k+'">'+String.fromCharCode(65+k)+') '+esc(a)+'</button>').join('')+'</div><div id="fb"></div>'+rod;
app.querySelectorAll('.alt').forEach(b=>b.onclick=()=>{const k=+b.dataset.k,ok=k===+p.correta;app.querySelectorAll('.alt').forEach(x=>{x.disabled=true;if(+x.dataset.k===+p.correta)x.classList.add('ok')});if(!ok)b.classList.add('no');
document.getElementById('fb').innerHTML='<div class="fb">'+(ok?'✅ Isso mesmo! ':'💡 Quase! ')+esc(p.feedback||'')+'</div><button class="btn" id="seg">Próxima ➜</button>';document.getElementById('seg').onclick=()=>quiz(i+1,pts+(ok?1:0))})}
function fim(p,t){app.innerHTML='<div class="fim"><div class="grande">🏆</div><h1>Fim de jogo!</h1><p class="q">'+p+' de '+t+'</p><p class="sub">Converse com a turma: qual pergunta foi mais difícil? Por quê?</p><button class="btn" onclick="inicio()">Jogar de novo</button></div>'+rod}
function memoria(){const pares=J.pares||[];let cs=[];pares.forEach((p,i)=>{cs.push({t:p.a,id:i});cs.push({t:p.b,id:i})});cs.sort(()=>Math.random()-.5);
let ab=[],achados=0,jog=0,trava=false;
app.innerHTML='<h1>'+esc(J.titulo)+'</h1><div class="placar"><span id="pl">Pares: 0 de '+pares.length+'</span><span id="jg">Jogadas: 0</span></div><div class="barra"><i id="br" style="width:0"></i></div><div class="grid">'+cs.map((c,k)=>'<button class="carta" data-k="'+k+'">?</button>').join('')+'</div>'+rod;
app.querySelectorAll('.carta').forEach(b=>b.onclick=()=>{if(trava||b.classList.contains('aberta')||b.classList.contains('par'))return;const c=cs[+b.dataset.k];b.textContent=c.t;b.classList.add('aberta');ab.push(b);
if(ab.length===2){jog++;document.getElementById('jg').textContent='Jogadas: '+jog;const [x,y]=ab;if(cs[+x.dataset.k].id===cs[+y.dataset.k].id){x.classList.add('par');y.classList.add('par');ab=[];achados++;document.getElementById('pl').textContent='Pares: '+achados+' de '+pares.length;document.getElementById('br').style.width=(achados/pares.length*100)+'%';if(achados===pares.length)setTimeout(()=>fim(achados,pares.length),700)}
else{trava=true;setTimeout(()=>{[x,y].forEach(z=>{z.classList.remove('aberta');z.textContent='?'});ab=[];trava=false},1100)}}})}
inicio();
</script></body></html>`;
  };
})();
