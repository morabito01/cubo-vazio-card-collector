/* Loja: ofertas, saldo de cristais, chances e opções de imagem */
App.loja = (() => {
  const { $, cria, sorte } = App, num = n => n.toLocaleString('pt-BR'), cristal = '<svg class="cristal" aria-hidden="true"><use href="#i-cristal"/></svg>', saldo = $('#saldo'), valor = $('#saldo b'); let mostrado = App.armazem.cristais, botoes = [];
  const lista = $('#ofertas');
  PACOTES.forEach((p, i) => {
    const o = cria('article', 'oferta v' + p.variante, lista), v = cria('button', 'vitrine', o); v.type = 'button'; v.tabIndex = -1; v.setAttribute('aria-hidden', true); v.innerHTML = '<svg class="circulo" viewBox="-100 -100 200 200"></svg>'; v.onclick = () => App.abertura.compra(i);
    cria('h2', '', o).textContent = p.nome; cria('p', 'conteudo', o).textContent = `${p.cartasPorPacote} cartas`; cria('p', 'extra', o).textContent = p.garantia ? `1 ${App.raridade(p.garantia[0]).nome.toLowerCase()} ou melhor garantida` : 'qualquer carta pode sair';
    const b = cria('button', 'placa preco' + (p.variante ? ' azul' : ''), o); b.type = 'button'; if (!i) b.id = 'abrir'; b.innerHTML = `<span>${cristal}${num(p.preco)}</span>`; b.setAttribute('aria-label', `Comprar e abrir ${p.nome} por ${num(p.preco)} cristais`); b.onclick = () => App.abertura.compra(i); botoes.push(b);
  });
  const R = ['M0 0V10M0 0L5 3L0 5L5 10', 'M3 0V10M0 4L3 0L6 4', 'M0 0V10M5 1L0 5L5 9', 'M0 0V10M0 3L5 7M5 0V10', 'M0 10V0L5 4V10', 'M0 0V10M0 1L5 4M0 5L5 8', 'M0 0L5 10M5 0L0 10', 'M2 0V10M0 7L4 3'];
  let s = ''; for (let i = 0; i < 28; i++) s += `<path d="${R[(i * 5) % 8]}" transform="rotate(${i * 360 / 28}) translate(-3 -92) scale(1.05)"/>`;
  for (const c of document.querySelectorAll('.circulo')) c.innerHTML = `<g fill="none" stroke="currentColor" stroke-width="1.1"><circle r="97" stroke-width="1.6"/><circle r="78"/><circle r="74" stroke-dasharray="1 5"/>${s}<path d="M0 -74L64 37L-64 37ZM0 74L64 -37L-64 -37Z" stroke-width=".6" opacity=".6"/></g>`;
  /* o saldo conta até o valor novo */
  let conta = 0; const pinta = () => {
    const c = App.armazem.cristais, de = mostrado, eu = ++conta; if (de !== c) App.animar(.9, e => { if (eu !== conta) return; mostrado = Math.round(App.mistura(de, c, e)); valor.textContent = num(mostrado); }, App.E.sai); else valor.textContent = num(c);
    botoes.forEach((b, i) => { const p = PACOTES[i], g = App.armazem.gratis(p.id), t = $('span', b), h = g ? `Grátis ×${g}` : cristal + num(p.preco); b.classList.toggle('caro', !g && c < p.preco); if (!b.dataset.falta && t.dataset.h !== h) { t.dataset.h = h; t.innerHTML = h; } b.classList.toggle('presente', !!g); });
    const n = CARTAS.filter(q => App.armazem.tem(q.id)).length; $('#m-colecao').textContent = `${n} de ${CARTAS.length} cartas`; $('#m-loja').textContent = `pacotes a partir de ${num(Math.min(...PACOTES.map(p => p.preco)))} cristais`;
  };
  App.armazem.ouvir(pinta); pinta();
  const falta = i => { const p = PACOTES[i]; if (App.armazem.gratis(p.id) || App.armazem.cristais >= p.preco) return false; const b = botoes[i], t = $('span', b), antes = t.innerHTML; if (b.dataset.falta) return true; b.dataset.falta = 1; t.textContent = `Faltam ${num(p.preco - App.armazem.cristais)}`; App.fx('clique', .6); setTimeout(() => { t.innerHTML = antes; delete b.dataset.falta; pinta(); }, 1800); return true; };
  /* cristais saem do saldo e entram no pacote */
  const paga = alvo => { const r = $('#saldo .cristal').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; App.particulas.solta(34, i => ({ x: x + sorte(-8, 8), y: y + sorte(-6, 6), vx: sorte(-240, 120), vy: sorte(20, 260), puxa: alvo, forca: 1500, vida: sorte(.7, 1.05), t: 0, tam: sorte(5, 11), tipo: i % 3 ? 'caco' : 'ponto', gr: sorte(-7, 7), cor: ['#69bbff', '#2f86ff', '#d8f0ff'][i % 3] })); };
  /* chances reais, calculadas dos pesos em dados/raridades.js */
  const ch = $('#chances'), pc = x => x.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';
  const chances = () => {
    const caixa = $('div', ch); caixa.replaceChildren(); const disp = CARTAS.filter(c => PACOTES[0].colecoes.includes(c.colecao)), rs = RARIDADES.filter(r => disp.some(c => c.raridade === r.id)), total = rs.reduce((q, r) => q + r.peso, 0);
    cria('p', '', caixa).textContent = 'Chance de cada carta que sai do pacote:'; const t = cria('ul', 'tabela', caixa);
    for (const r of rs) { const l = cria('li', '', t); App.corDe(l, r); cria('b', '', l).textContent = r.nome; const f = cria('i', '', l); f.style.setProperty('--p', Math.max(.012, r.peso / rs[0].peso)); cria('span', '', l).textContent = pc(r.peso / total * 100); }
    for (const p of PACOTES) if (p.garantia) cria('p', '', caixa).textContent = `O ${p.nome} sempre traz pelo menos uma ${App.raridade(p.garantia[0]).nome.toLowerCase()} ou melhor entre as ${p.cartasPorPacote} cartas.`;
  };
  for (const b of document.querySelectorAll('[data-abre=chances]')) b.addEventListener('click', () => { App.fx('clique', .5); chances(); ch.showModal(); }); ch.addEventListener('click', e => { if (e.target === ch) ch.close(); });
  /* testar as cartas que têm cinemática própria */
  const ts = $('#testes'); for (const c of CARTAS.filter(c => App.efeitos.de(c).cinematica).reverse()) { const b = cria('button', 'placa menor', $('div', ts)); b.type = 'button'; cria('span', '', b).textContent = [c.nome, c.titulo].filter(Boolean)[0]; b.onclick = () => { ts.close(); App.abertura.teste(c.id); }; }
  for (const b of document.querySelectorAll('[data-abre=testes]')) b.onclick = () => { if (!App.conta.est.adm) return; App.fx('clique', .5); ts.showModal(); }; ts.addEventListener('click', e => { if (e.target === ts) ts.close(); });
  /* opções de imagem */
  for (const c of document.querySelectorAll('[data-pref]')) { c.checked = App.prefs[c.dataset.pref]; c.addEventListener('change', () => { App.prefs.muda(c.dataset.pref, c.checked); App.fx('clique', .5); if (c.dataset.pref === 'tremor' && c.checked) App.tremer(12, .5); if (c.dataset.pref === 'leve') { App.fundo.mede(); App.pacote3d.mede(); App.particulas.mede(); } }); }
  const cheia = $('#cheia'); if (document.fullscreenEnabled) { cheia.hidden = false; cheia.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { cheia.hidden = true; }); document.addEventListener('fullscreenchange', () => { cheia.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; }); }
  return { falta, paga, num, cristal };
})();
