/* Tabela de preços da recarga: só mostra os valores de dados/recargas.js (os mesmos do site e do servidor). Aqui não se paga nada. */
{
  const { $, cria } = App, num = App.loja.num, lista = $('#recargas');
  /* montinho de cristais facetados: quanto maior a recarga, mais cristais */
  const monte = (nivel, seed) => {
    const c = document.createElement('canvas'); c.width = 440; c.height = 340; const g = c.getContext('2d'); let s = seed; const r = (a, b) => { s = (s * 16807) % 2147483647; return a + (b - a) * s / 2147483647; };
    const pedra = (x, y, l, a, ang) => { g.save(); g.translate(x, y); g.rotate(ang); const p = [[-l, -a * .62], [-l * .25, -a], [l * .35, -a * .94], [l, -a * .55], [l * .8, 0], [-l * .8, 0]], q = [-l * .1, -a * .60], F = [['#bfe4ff', p[0], p[1], q], ['#f2fbff', p[1], p[2], q], ['#7cc4ff', p[2], p[3], q], ['#1c5fd6', p[3], p[4], [l * .22, 0], q], ['#3f97ff', p[0], q, [l * .22, 0], p[5]]]; g.lineJoin = 'round'; for (const [cor, ...v] of F) { const h = g.createLinearGradient(0, -a, 0, 0); h.addColorStop(0, cor); h.addColorStop(1, cor === '#f2fbff' ? '#bfe4ff' : '#0b2f8f'); g.fillStyle = h; g.beginPath(); for (const w of v) g.lineTo(...w); g.closePath(); g.fill(); g.strokeStyle = '#e4f5ff88'; g.lineWidth = 1.6; g.stroke(); } g.strokeStyle = '#04102f'; g.lineWidth = 3.4; g.beginPath(); for (const w of p) g.lineTo(...w); g.closePath(); g.stroke(); g.fillStyle = '#ffffffc0'; g.beginPath(); g.moveTo(-l * .62, -a * .52); g.lineTo(-l * .40, -a * .60); g.lineTo(-l * .50, -a * .16); g.lineTo(-l * .62, -a * .14); g.fill(); g.restore(); };
    const br = g.createRadialGradient(220, 210, 10, 220, 210, 210); br.addColorStop(0, '#2f86ff88'); br.addColorStop(1, '#2f86ff00'); g.fillStyle = br; g.fillRect(0, 0, 440, 340); const n = [1, 3, 5, 8, 12][nivel], ab = [0, 60, 96, 128, 150][nivel], P = [];
    for (let i = 0; i < n; i++) { const k = n < 2 ? 0 : i / (n - 1) * 2 - 1, meio = 1 - Math.abs(k); P.push({ x: 220 + k * ab, y: 292 - (i % 2 ? 0 : 14) * (n > 1), l: 24 + meio * 16 + r(-3, 3) + (n < 2) * 26, a: (n < 2 ? 200 : 92 + meio * (70 + nivel * 18)) + r(-12, 12), g: k * .52 + r(-.06, .06), z: meio }); } P.sort((a, b) => b.a - a.a); for (const p of P) pedra(p.x, p.y, p.l, p.a, p.g); if (nivel > 1) for (let i = 0; i < nivel * 2 + 1; i++) pedra(220 + (i / (nivel * 2) * 2 - 1) * (ab + 36), 306 + r(-4, 6), r(13, 20), r(34, 52), r(-.7, .7)); return c;
  };
  RECARGA_PRONTAS.forEach((v, i) => {
    const r = recarga(v), b = cria('li', 'recarga', lista), n = Math.floor(r.total / PACOTES[0].preco); b.append(monte(i, 77 + i * 31)); b.firstChild.setAttribute('aria-hidden', true); cria('span', 'quanto', b).innerHTML = App.loja.cristal + num(r.total);
    cria('span', 'mais', b).textContent = r.bonus ? `${num(r.bonus)} são bônus` : 'recarga mínima'; cria('span', 'rende', b).textContent = `${n > 1 ? n + '× ' : '1 '}${PACOTES[0].nome}`; cria('span', 'valor', b).textContent = v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  });
  /* pacotes vendidos em dinheiro */
  for (const p of PACOTES.filter(p => p.reais)) {
    const b = cria('li', 'recarga especial', lista), i = cria('img', '', b), r = App.raridade(p.garantia[0]).nome.toLowerCase(); i.src = `img/roleta-${p.id}.webp`; i.alt = ''; const t = cria('div', '', b); cria('span', 'quanto', t).textContent = p.nome;
    cria('span', 'mais', t).textContent = `${p.cartasPorPacote} cartas, com 1 ${r} garantida`; cria('span', 'valor', b).textContent = p.reais.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
  /* a recarga leva para o Discord da comunidade; aqui não se paga nada */
  if (/^https:\/\/discord\.(gg|com\/invite)\/[\w-]+$/.test(window.DISCORD || '')) {
    for (const b of lista.children) { const a = cria('a', 'leva', b); a.href = DISCORD; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', `${$('.quanto', b).textContent}: abrir o nosso Discord`); a.onclick = () => App.fx('clique', .5); }
    $('#r-discord').hidden = false; $('#r-discord a').href = DISCORD; $('#precos .breve').textContent = 'Nada está à venda, e você joga de graça. Toque em qualquer valor para entrar no nosso Discord.';
  }
}
