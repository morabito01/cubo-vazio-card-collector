/* Relógio e utilidades que os efeitos do jogo (fundo, pacote 3D, banners) esperam encontrar. Assim o site usa os mesmos arquivos do jogo. */
window.App = (() => {
  const { $, cria } = Site, J = document.documentElement.dataset.jogo, quadros = new Set(), reduz = matchMedia('(prefers-reduced-motion:reduce)'), falhas = new Map(); let agora = 0, antes = 0;
  const laco = t => { t /= 1000; const dt = Math.min(.05, Math.max(0, t - antes)); antes = t; agora += dt; for (const f of [...quadros]) try { f(dt, agora); } catch (e) { const n = (falhas.get(f) || 0) + 1; falhas.set(f, n); if (n === 1) console.warn(e); if (n > 20) quadros.delete(f); } requestAnimationFrame(laco); }; requestAnimationFrame(laco);
  const E = { linear: k => k, sai: k => 1 - (1 - k) ** 3, vai: k => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2 };
  const animar = (dur, fn, ease = E.vai) => new Promise(ok => { let t = 0; const f = dt => { t += dt; const k = Math.min(1, t / dur); fn(ease(k), k); if (k >= 1) { quadros.delete(f); ok(); } }; fn(0, 0); quadros.add(f); });
  return { $, cria, quadros, reduz, E, animar, movel: matchMedia('(pointer:coarse)').matches, prefs: { leve: reduz.matches }, get agora() { return agora; }, dpr: m => window.App?.leve ? .7 : Math.min(devicePixelRatio || 1, m), versao: u => J + u, fx() { }, raridade: id => RARIDADES.find(r => r.id === id), corDe: (e, r) => { for (const k of ['cor', 'clara', 'escura']) e.style.setProperty('--' + k, r[k]); }, armazem: { temBanner: () => false } };
})();
