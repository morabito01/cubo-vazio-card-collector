/* Preferências do jogador (volumes ficam em som.js): guardadas neste aparelho */
App.prefs = (() => {
  const CHAVE = 'cubo-vazio-opcoes', padrao = { tremor: true, clarao: true, leve: false, entrada: true, avisos: true }, p = { ...padrao }, ouvintes = [];
  try { const v = JSON.parse(localStorage.getItem(CHAVE)); for (const k in padrao) if (typeof v?.[k] === 'boolean') p[k] = v[k]; } catch { }
  return { get tremor() { return p.tremor; }, get clarao() { return p.clarao; }, get leve() { return p.leve; }, get entrada() { return p.entrada; }, get avisos() { return p.avisos; }, ouvir: f => ouvintes.push(f), muda(k, v) { p[k] = v; try { localStorage.setItem(CHAVE, JSON.stringify(p)); } catch { } ouvintes.forEach(f => f(k, v)); } };
})();
/* nitidez das cenas: no modo leve tudo é desenhado em resolução menor */
App.dpr = max => Math.min(devicePixelRatio || 1, App.prefs.leve ? 1 : App.movel ? Math.min(max, 1.6) : max);
