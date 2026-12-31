/* Relógio, animações e utilidades usadas por todo o app */
window.App = (() => {
  const quadros = new Set(), reduz = matchMedia('(prefers-reduced-motion: reduce)');
  let agora = 0, antes = 0, manual = false;
  const passo = dt => { agora += dt; for (const f of [...quadros]) f(dt, agora); };
  const laco = t => { t /= 1000; if (!manual) passo(Math.min(.05, Math.max(0, t - antes))); antes = t; requestAnimationFrame(laco); };
  requestAnimationFrame(laco);
  const E = {
    linear: k => k,
    entra: k => k * k * k,
    sai: k => 1 - (1 - k) ** 3,
    saiForte: k => 1 - (1 - k) ** 5,
    vai: k => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2,
    passa: k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2
  };
  const animar = (dur, fn, ease = E.vai) => new Promise(ok => {
    let t = 0; if (reduz.matches) dur = Math.min(dur, .25);
    const f = dt => { t += dt; const k = Math.min(1, t / dur); fn(ease(k), k); if (k >= 1) { quadros.delete(f); ok(); } };
    fn(ease(0), 0); quadros.add(f);
  });
  const mistura = (a, b, k) => a + (b - a) * k;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const $ = (s, r = document) => r.querySelector(s);
  const cria = (tag, classe, pai) => { const e = document.createElement(tag); if (classe) e.className = classe; if (pai) pai.append(e); return e; };
  /* na versão oficial cada arquivo leva a versão no endereço (window.VERSOES): assim uma atualização no meio do jogo nunca mistura arquivo velho com novo */
  const versao = u => window.VERSOES?.[u] ? `${u}?v=${window.VERSOES[u]}` : u;
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = versao(src); s.onload = ok; s.onerror = no; document.head.append(s); });
  /* EFEITOS 3D: celular e tablet só aguentam umas 8 telas WebGL ao mesmo tempo; passando disso, o aparelho apaga a mais antiga (o fundo) e ela fica branca.
     Por isso cada efeito só cria a tela dele no primeiro uso, e solta3d() devolve as que não estão mais em cena. */
  const vivos3d = new Map(), telas3d = new WeakMap(), pega = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (tipo, op) { const c = pega.call(this, tipo, op); if (c && /webgl/.test(tipo)) telas3d.set(this, c); return c; };
  const efeito3d = (nome, telas, fabrica) => {
    let obra = null; const solta = () => {
      if (!obra) return; obra = null; vivos3d.delete(nome);
      for (const id of telas) { const c = document.getElementById(id); if (!c) continue; telas3d.get(c)?.getExtension('WEBGL_lose_context')?.loseContext(); const n = c.cloneNode(false); n.width = n.height = 1; c.replaceWith(n); }
    };
    return new Proxy({}, { get: (_, k) => { if (!obra) { obra = fabrica(); vivos3d.set(nome, solta); } return obra[k]; }, has: () => true });
  };
  const solta3d = (menos = []) => { for (const [n, f] of [...vivos3d]) if (!menos.includes(n)) f(); };
  return {
    efeito3d, solta3d, script, versao, movel: matchMedia('(pointer:coarse)').matches, E, animar, mistura, rgb, $, cria, quadros, reduz, passo,
    esperar: s => animar(s, () => {}, E.linear),
    sorte: (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a),
    get agora() { return agora; }, manual: v => { manual = v; },
    raridade: id => RARIDADES.find(r => r.id === id),
    /* cor da carta: a da raridade, a não ser que ela tenha um tom só dela (o Nero mítico é azul) */
    tomDe: c => ({ ...App.raridade(c.raridade), ...c.tom }),
    carta: id => CARTAS.find(c => c.id === id) || CARTAS_FORA.find(c => c.id === id),
    /* edições especiais: ganham filtro próprio na coleção e linha própria no perfil */
    get edicoes() { return COLECOES.filter(c => c.evento && CARTAS.some(x => x.colecao === c.id)); },
    get todas() { return [...CARTAS, ...CARTAS_FORA]; },
    ordem: id => RARIDADES.findIndex(r => r.id === id)
  };
})();
