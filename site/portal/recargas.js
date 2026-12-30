/* PREÇOS DA RECARGA. O servidor (servidor/recargas.js) usa este mesmo arquivo: quem decide quanto a pessoa recebe é ele, nunca a página.
   R$ 4 = 300 cristais. Bônus em % conforme o valor. */
(g => {
  g.RECARGA_MIN = 4; g.RECARGA_MAX = 500; g.RECARGA_PRONTAS = [4, 10, 20, 40, 80];
  g.recarga = valor => { const v = Math.floor(Number(valor)); if (!(v >= g.RECARGA_MIN && v <= g.RECARGA_MAX) || v !== Number(valor)) return null; const base = v * 75, pct = v >= 80 ? 25 : v >= 40 ? 20 : v >= 20 ? 40 / 3 : v >= 10 ? 20 / 3 : 0, bonus = Math.round(base * pct / 100 / 5) * 5; return { valor: v, cristais: base, bonus, total: base + bonus }; };
})(globalThis);
