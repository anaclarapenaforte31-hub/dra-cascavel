// Guarda o app no aparelho para abrir sem internet. Mude a versão ao publicar alterações.
const V='cascavel-2',BASE=['./','index.html','estilo.css','questoes.js','personagem.js','app.js','manifest.webmanifest','icone-180.png','icone-512.png'];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(BASE.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  // o iPhone pede áudio em pedaços: o arquivo inteiro vem do cache e é fatiado aqui
  e.respondWith((async()=>{
    const c=await caches.open(V),url=e.request.url;let r=await c.match(url);
    if(!r){r=await fetch(url);if(r.ok&&r.status===200)c.put(url,r.clone())}
    const faixa=/bytes=(\d+)-(\d*)/.exec(e.request.headers.get('range')||'');
    if(!faixa||!r.ok)return r;
    const b=await r.arrayBuffer(),i=+faixa[1],f=faixa[2]?Math.min(+faixa[2],b.byteLength-1):b.byteLength-1;
    return new Response(b.slice(i,f+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':`bytes ${i}-${f}/${b.byteLength}`,'Content-Length':String(f-i+1)}});
  })());
});
