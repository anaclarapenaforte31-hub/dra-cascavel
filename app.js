{
const TONS={p:{n:'Protocolo',d:'Seca e técnica'},i:{n:'Ironia',d:'Alfineta e ensina'},x:{n:'Sem freio',d:'Contém palavrão'}};
const $=s=>document.querySelector(s),tela=$('#tela'),abas=$('#abas');
const POR=Object.fromEntries(QUESTOES.map(q=>[q.id,q])),nomeArea=id=>AREAS.find(a=>a.id===id).n;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ic=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={x:ic('<path d="M6 6l12 12M18 6L6 18"/>'),som:ic('<path d="M4 9v6h4l5 4V5L8 9ZM17 9a4 4 0 0 1 0 6"/>'),mudo:ic('<path d="M4 9v6h4l5 4V5L8 9ZM17 10l4 4M21 10l-4 4"/>'),ok:ic('<path d="M4 13l5 5L20 7"/>'),
play:'<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 1l11 7-11 7z"/></svg>',pausa:'<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 1h4v14H3zM9 1h4v14H9z"/></svg>'};

/* Dados: hist[id]={v:vezes,c:certas,s:acertos seguidos,e:no caderno,t:quando}. Ficam no aparelho e, quando há conta, também nela. */
let D={tom:'i',som:true,hist:{},sessao:null};
try{D={...D,...JSON.parse(localStorage.getItem('cascavel')||'{}')}}catch{}
let nuvem=null;
const salvar=id=>{try{localStorage.setItem('cascavel',JSON.stringify(D))}catch{}if(id&&nuvem)nuvem(id)};
(async()=>{try{
  const u=await window.claude?.use?.('user'),db=await window.claude?.use?.('db');if(!u||!db)return;
  const col=db.collection('data/users/'+await u.id()),fila={};
  nuvem=id=>fila[id]=(fila[id]||Promise.resolve()).then(()=>col.doc(id).set({...D.hist[id]})).catch(()=>{});
  const r=await col.get(),la={};r.docs.forEach(d=>{la[d.id]=d.data()});
  for(const id in la)if(POR[id]&&(!D.hist[id]||la[id].t>D.hist[id].t))D.hist[id]={...la[id]};
  if(!r.metadata?.fromCache)for(const id in D.hist)if(!la[id]||D.hist[id].t>la[id].t)nuvem(id);
  salvar();if(vista!=='prova'&&vista!=='fim')ir(vista);
}catch{}})();

/* Voz */
const voz=new Audio();voz.preload='auto';let clipe='';
const botaoVoz=()=>document.querySelectorAll('.ouvir').forEach(b=>{const on=!voz.paused&&clipe===b.dataset.clipe;b.innerHTML=(on?I.pausa+'Pausar':I.play+esc(b.dataset.rotulo))});
['play','pause','ended'].forEach(e=>voz.addEventListener(e,botaoVoz));
function falar(c){if(clipe!==c||voz.ended){clipe=c;voz.src='audio/'+c+'.mp3'}voz.play().catch(botaoVoz)}
const calar=()=>voz.pause();
const ouvir=(c,r)=>`<button class="ouvir" data-ac="ouvir" data-clipe="${c}" data-rotulo="${r}">${I.play}${r}</button>`;

let vista='treinar';
const erros=()=>QUESTOES.filter(q=>D.hist[q.id]?.e);
const soma=l=>l.reduce((s,q)=>{const h=D.hist[q.id];if(h){s.f++;s.v+=h.v;s.c+=h.c;s.u+=h.s>0?1:0}return s},{f:0,v:0,c:0,u:0});
const embaralha=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};
const barra=(l)=>{const s=soma(l);return `<div class="barra"><i style="width:${s.u/l.length*100}%"></i><i style="width:${(s.f-s.u)/l.length*100}%"></i></div>`};
const frase=(l,n)=>n+' '+(n===1?l:l.replace('questão','questões').replace(/a$/,'as'));

const V={
treinar(){const S=D.sessao&&D.sessao.i<D.sessao.ids.length?D.sessao:null,n=erros().length;return `
<header class="topo"><div><h1>Dra. Cascavel</h1><p>Questões para residência, Enamed e Revalida. Errou, ela chacoalha.</p></div>${cascavel(D.tom)}</header>
<button class="principal" data-ac="${S?'continuar':'misto'}">${S?`Continuar da questão ${S.i+1} de ${S.ids.length}`:'Simulado misto, 14 questões'}</button>
${S?'<button class="outro" data-ac="misto">Novo simulado misto, 14 questões</button>':''}
${n?`<button class="outro" data-ac="erros">Refazer ${n===1?'1 erro':n+' erros'}</button>`:''}
<h2>Como ela corrige</h2><div class="tons">${Object.entries(TONS).map(([k,t])=>`<button data-ac="tom" data-v="${k}" aria-pressed="${D.tom===k}">${cascavel(k)}<b>${t.n}</b><small>${t.d}</small></button>`).join('')}</div>
<h2>Treinar por área</h2>${AREAS.map(a=>{const l=QUESTOES.filter(q=>q.a===a.id),s=soma(l);return `<button class="area" data-ac="area" data-v="${a.id}"><b>${a.n}</b><span>${s.f} de ${l.length} feitas</span>${barra(l)}</button>`}).join('')}
<p class="rodape">${QUESTOES.length} questões autorais, no formato de Enamed, Enare, Revalida e SURCE, com voz sintética. Servem para estudo e não substituem a diretriz vigente nem o julgamento clínico.</p>`},
erros(){const l=erros();return `<h1 class="titulo">Caderno de erros</h1><p>Cada questão sai daqui depois de dois acertos seguidos.</p>
${l.length?`<button class="principal" data-ac="erros">Refazer ${l.length===1?'1 questão':l.length+' questões'}</button><h2>Para refazer</h2>${l.map(q=>`<button class="area" data-ac="uma" data-v="${q.id}"><b>${esc(q.t)}</b><span>${D.hist[q.id].s?'falta 1 acerto':'faltam 2 acertos'}</span><small>${nomeArea(q.a)}</small></button>`).join('')}`
:`<div class="vazio">${cascavel('i')}<h2>Nenhum erro guardado</h2><p class="mute">Ou você é brilhante, ou ainda não começou.</p><button class="principal" data-ac="misto">Fazer um simulado misto</button></div>`}`},
desempenho(){const s=soma(QUESTOES),pct=s.v?Math.round(s.c/s.v*100)+'%':'0%';return `<h1 class="titulo">Desempenho</h1>
<div class="numeros"><div><b>${pct}</b><span>de acerto</span></div><div><b>${s.v}</b><span>respostas</span></div><div><b>${s.f}/${QUESTOES.length}</b><span>questões vistas</span></div></div>
<h2>Por área</h2>${AREAS.map(a=>{const l=QUESTOES.filter(q=>q.a===a.id),t=soma(l);return `<button class="area" data-ac="area" data-v="${a.id}"><b>${a.n}</b><span>${t.v?Math.round(t.c/t.v*100)+'% de acerto':'sem respostas'}</span>${barra(l)}</button>`}).join('')}
<p class="rodape">A barra mostra a última resposta de cada questão: verde para certa, vermelho para errada, vazio para não feita.</p>`},
prova(){const S=D.sessao,q=POR[S.ids[S.i]],r=S.r[S.i],feita=r!=null,certo=feita&&r===q.c;return `
<div class="prova"><button class="redondo" data-ac="sair" aria-label="Sair">${I.x}</button><div class="barra"><i style="width:${(S.i+(feita?1:0))/S.ids.length*100}%"></i></div><span>${S.i+1}/${S.ids.length}</span><button class="redondo" data-ac="som" aria-label="${D.som?'Desligar voz automática':'Ligar voz automática'}">${D.som?I.som:I.mudo}</button></div>
<div class="meta"><b>${nomeArea(q.a)}</b><span>Autoral, no formato ${q.b}</span><span>Tom: ${TONS[D.tom].n}</span></div>
<p class="enun">${esc(q.s)}</p>${q.f?figura(q.f):''}
<div class="opcoes">${q.o.map((o,k)=>`<button class="op ${feita?(k===q.c?'certa':k===r?'errada':'fora'):''}" data-ac="resp" data-v="${k}" ${feita?'disabled':''}><i>${'ABCDE'[k]}</i><span>${esc(o)}</span>${feita&&k===q.c?I.ok:feita&&k===r?I.x:''}</button>`).join('')}</div>
${feita?`<section class="corr ${certo?'ok':''}" aria-live="polite"><div class="fala">${cascavel(certo&&D.tom==='x'?'i':D.tom)}<div><h2>${certo?'Acertou':'Errou. É a '+'ABCDE'[q.c]}</h2>${certo?ouvir('ok'+D.tom+S.f,'Ouvir'):ouvir(q.id+D.tom,'Ouvir a bronca')}</div></div>
<p class="bronca">${esc(certo?ACERTO[D.tom][S.f]:q[D.tom].replace(/á dê três/gi,'AD III').replace(/[Cc]áps/g,'CAPS').replace('beta agá cê gê','beta-hCG').replace('a, cê, dáblio, ípsilon','ACWY').replace('grupo cê','grupo C').replace('plano bê','plano B').replace('da eca','da ECA').replace('bê cê gê','BCG').replace('com fast','com FAST').replace(/^(.)/,c=>c.toUpperCase()))}</p>
<div class="porque"><div><h3>Por quê</h3><p>${esc(q.e)}</p></div><div><h3>Para não esquecer</h3><p class="an">${esc(q.an)}</p></div><div><h3>Referência</h3><p class="ref">${esc(q.r)}</p></div></div></section>
<button class="principal" data-ac="prox">${S.i+1<S.ids.length?'Próxima':'Ver meu resultado'}</button>`:''}`},
fim(){const S=D.sessao,c=S.r.filter((r,i)=>r===POR[S.ids[i]].c).length,n=S.ids.length,k=nivel(c,n),er=S.ids.filter((id,i)=>S.r[i]!==POR[id].c);return `
<div class="nota"><h1>${['Precisa voltar','Meio caminho','Mandou bem'][k]}</h1><strong>${c}<small>/${n}</small></strong></div>
<section class="corr ${k===2?'ok':''}"><div class="fala">${cascavel(D.tom)}<div><h2>Seu resultado</h2>${ouvir('fim'+D.tom+k,'Ouvir')}</div></div><p class="bronca">${esc(FINAL[D.tom][k])}</p></section>
${er.length?`<button class="principal" data-ac="refazer">Refazer ${er.length===1?'a que errei':'as '+er.length+' que errei'}</button><h2>O que revisar</h2>${er.map(id=>`<button class="area" data-ac="uma" data-v="${id}"><b>${esc(POR[id].t)}</b><span>${nomeArea(POR[id].a)}</span></button>`).join('')}<button class="outro" data-ac="inicio">Voltar ao início</button>`:'<button class="principal" data-ac="inicio">Voltar ao início</button>'}`}
};
const nivel=(c,n)=>c/n>=.8?2:c/n>=.5?1:0;

function figura(f){
  if(f==='surto')return `<figure class="fig"><table><tr><th>Alimento</th><th>Comeram: doentes/total</th><th>Não comeram: doentes/total</th></tr>${[['Arroz','45/90','5/10'],['Frango','32/60','18/40'],['Maionese','40/50','10/50'],['Suco','20/42','30/58']].map(l=>`<tr><th>${l[0]}</th><td>${l[1]}</td><td>${l[2]}</td></tr>`).join('')}</table></figure>`;
  if(f==='tab')return `<figure class="fig"><table><tr><th></th><th>Doentes</th><th>Sadios</th><th>Total</th></tr><tr><th>Teste positivo</th><td>90</td><td>90</td><td>180</td></tr><tr><th>Teste negativo</th><td>10</td><td>810</td><td>820</td></tr><tr><th>Total</th><td>100</td><td>900</td><td>1.000</td></tr></table></figure>`;
  const rr=[34,52,27,45,30,61,36,28,49],W=400;let x=10,d='M0 60',fx=0;
  const ond=ate=>{for(;fx<ate;fx+=2)d+=`L${fx} ${(60+Math.sin(fx*.9)*1.8+Math.sin(fx*.53+1)*1.5).toFixed(1)}`};
  for(const p of rr){ond(x);d+=`L${x+2} 64L${x+5} 18L${x+8} 72L${x+10} 60`;fx=x+12;x+=p}ond(W);
  let g='';for(let i=0;i<=W;i+=10)g+=`M${i} 0V100`;for(let i=0;i<=100;i+=10)g+=`M0 ${i}H${W}`;
  return `<figure class="fig"><svg viewBox="0 0 ${W} 100" role="img" aria-label="Traçado de DII com intervalos RR irregulares, QRS estreito e sem onda P"><path d="${g}" stroke="#f6c9c0" stroke-width=".6"/><path d="${d}" fill="none" stroke="#2a0c28" stroke-width="1.6" stroke-linejoin="round"/></svg><figcaption>DII, traçado esquemático</figcaption></figure>`}

function ir(v){vista=v;tela.innerHTML=V[v]();const cheia=v==='prova'||v==='fim';abas.hidden=cheia;abas.style.display=cheia?'none':'';
  const e=erros().length;abas.innerHTML=[['treinar','Treinar','<path d="M4 5h16M4 12h16M4 19h10"/>'],['erros','Erros'+(e?` (${e})`:''),'<path d="M6 3h12v18H6zM10 9l4 4M14 9l-4 4"/>'],['desempenho','Desempenho','<path d="M5 20v-7M12 20V5M19 20v-10"/>']].map(([k,n,d])=>`<button data-ac="aba" data-v="${k}" ${k===v?'aria-current="page"':''}>${ic(d)}${n}</button>`).join('')}
const topo=()=>scrollTo(0,0);
function comecar(l){calar();D.sessao={ids:l.map(q=>q.id),i:0,r:[],f:0};salvar();ir('prova');topo()}

const AC={
  aba(v){calar();ir(v);topo()},
  inicio(){calar();D.sessao=null;salvar();ir('treinar');topo()},
  sair(){calar();ir('treinar');topo()},
  continuar(){ir('prova');topo()},
  misto(){comecar(embaralha(AREAS.flatMap(a=>embaralha(QUESTOES.filter(q=>q.a===a.id)).sort((x,y)=>(D.hist[x.id]?.v||0)-(D.hist[y.id]?.v||0)).slice(0,2))))},
  area(v){comecar(embaralha(QUESTOES.filter(q=>q.a===v)))},
  erros(){comecar(embaralha(erros()))},
  uma(v){comecar([POR[v]])},
  refazer(){const S=D.sessao;comecar(S.ids.filter((id,i)=>S.r[i]!==POR[id].c).map(id=>POR[id]))},
  tom(v){D.tom=v;salvar();const y=scrollY;ir('treinar');scrollTo(0,y);if(D.som)falar('ok'+v+'0')},
  som(){D.som=!D.som;if(!D.som)calar();salvar();ir('prova')},
  ouvir(_,b){if(!voz.paused&&clipe===b.dataset.clipe)calar();else falar(b.dataset.clipe)},
  resp(v){const S=D.sessao,q=POR[S.ids[S.i]];if(S.r[S.i]!=null)return;
    const r=+v,c=r===q.c,h=D.hist[q.id]||{v:0,c:0,s:0,e:false};S.r[S.i]=r;S.f=Math.random()*3|0;
    h.v++;h.c+=c?1:0;h.s=c?h.s+1:0;if(!c)h.e=true;else if(h.s>=2)h.e=false;h.t=Date.now();D.hist[q.id]=h;salvar(q.id);
    ir('prova');if(D.som)falar(c?'ok'+D.tom+S.f:q.id+D.tom);botaoVoz();
    $('.corr').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})},
  prox(){calar();const S=D.sessao;S.i++;salvar();if(S.i<S.ids.length){ir('prova');topo();return}
    ir('fim');topo();if(D.som){const c=S.r.filter((r,i)=>r===POR[S.ids[i]].c).length;falar('fim'+D.tom+nivel(c,S.ids.length))}}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-ac]');if(b)AC[b.dataset.ac](b.dataset.v,b)});
ir('treinar');
if('serviceWorker'in navigator&&!window.claude&&isSecureContext){const tinha=!!navigator.serviceWorker.controller;let foi=false;
  navigator.serviceWorker.register('sw.js').then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{});
  // versão nova instalada: recarrega, mas nunca no meio de uma questão
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(tinha&&!foi&&vista!=='prova'&&vista!=='fim'){foi=true;location.reload()}})}
}
