/* Guarda o jogo no aparelho: da segunda vez em diante só baixa o que mudou. Gerado por ferramentas/monta_site.py */
const V = __VERSOES__, CX = 'cubo-vazio', RAIZ = new URL('./', self.location).href, FORA = 'https://www.gstatic.com/firebasejs/';
const chave = p => RAIZ + p + '?v=' + V[p];
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(CX), vale = new Set(Object.keys(V).map(chave));
  for (const r of await c.keys()) if (r.url.startsWith(RAIZ) && r.url !== RAIZ && !vale.has(r.url)) await c.delete(r);
  await self.clients.claim();
})()));
const guarda = (e, k, r) => { if (r.ok && r.status === 200) { const q = r.clone(); e.waitUntil(caches.open(CX).then(c => c.put(k, q)).catch(() => { })); } return r; };
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || q.headers.has('range')) return;
  /* página: sempre a mais nova; a guardada só entra sem internet */
  if (q.mode === 'navigate') { if (q.url.split(/[?#]/)[0] === RAIZ) e.respondWith(fetch(q.url.split('#')[0], { cache: 'no-cache' }).then(r => guarda(e, RAIZ, r)).catch(async x => { const v = await caches.match(RAIZ); if (v) return v; throw x; })); return; }
  if (q.url.startsWith(FORA)) { e.respondWith(caches.match(q.url).then(v => v || fetch(q).then(r => guarda(e, q.url, r)))); return; }
  if (!q.url.startsWith(RAIZ)) return; const u = new URL(q.url), p = decodeURI(u.href.slice(RAIZ.length).split(/[?#]/)[0]), v = u.searchParams.get('v');
  /* arquivo desconhecido ou de uma versão que esta guarda ainda não conhece: vai direto na internet */
  if (!V[p] || v && v !== V[p]) return; const k = chave(p);
  e.respondWith(caches.match(k).then(g => g || fetch(k).then(r => guarda(e, k, r))));
});
