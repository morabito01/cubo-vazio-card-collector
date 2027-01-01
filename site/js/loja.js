/* Loja: ofertas, saldo de cristais, chances e opções de imagem */
App.loja = (() => {
  const { $, cria, sorte } = App, num = n => n.toLocaleString('pt-BR'), cristal = '<svg class="cristal" aria-hidden="true"><use href="#i-cristal"/></svg>', saldo = $('#saldo'), valor = $('#saldo b'); let mostrado = App.armazem.cristais, botoes = [];
  const lista = $('#ofertas');
  /* quantos abrir: só pergunta quando dá para abrir mais de um */
  const qts = $('#quantos'); qts.addEventListener('click', e => { if (e.target === qts) qts.close(); });
  const escolhe = (i, botao) => {
    const p = PACOTES[i], A = App.armazem, tudo = A.cabem(p), max = Math.min(App.abertura.LOTE, tudo), g = Math.min(max, A.gratis(p.id)); if (App.abertura.fase !== 'casa') return; if (max < 2) { App.abertura.compra(i, botao); return; }
    App.fx('clique', .5); $('h2', qts).textContent = p.nome; $('p', qts).textContent = g ? `Você tem ${g} grátis. ${g > 1 ? "Eles são usados" : "Ele é usado"} primeiro.` : 'Quantos você quer abrir de uma vez?'; const cx = $('div', qts); cx.replaceChildren();
    const ops = new Map([1, 5, 10].map(n => [n, `${n} ${n > 1 ? 'pacotes' : 'pacote'}`])); if (g > 1) ops.set(g, `Todos os ${g} grátis`); if (max > g || g < 2) ops.set(max, `O máximo: ${max}`);
    for (const [n, t] of [...ops].sort((a, b) => a[0] - b[0])) { const b = cria('button', '', cx), pagos = Math.max(0, n - g); b.type = 'button'; b.disabled = n > max; cria('b', '', b).textContent = t; cria('span', '', b).innerHTML = n > max ? 'Faltam cristais' : pagos ? cristal + num(pagos * p.preco) : 'Grátis'; if (p.exclusivo && n > max) { b.remove(); continue; } b.onclick = () => { qts.close(); App.abertura.compra(i, botao, false, n); }; }
    if (tudo > max) cria('small', '', cx).textContent = `Dá para abrir até ${max} por vez.`; qts.showModal();
  };
  const extra = p => { const r = App.raridade(p.garantia[0]).nome.toLowerCase(); return p.garantia.length > 1 ? `1 ${r} ou melhor garantida` : `1 ${r} garantida`; }, VENDA = PACOTES.filter(p => !p.exclusivo);
  VENDA.forEach((p, i) => {
    const o = cria('article', 'oferta v' + p.variante + (p.edicao ? ' da-edicao' : ''), lista), v = cria('button', 'vitrine', o); v.type = 'button'; v.tabIndex = -1; v.setAttribute('aria-hidden', true); v.innerHTML = '<svg class="circulo" viewBox="-100 -100 200 200"></svg>'; v.onclick = () => escolhe(i);
    cria('h2', '', o).innerHTML = p.nome.replace(/^Pacote (d[aeo]s? )?/, m => `<span class="longo">${m}</span>`); cria('p', 'conteudo', o).innerHTML = p.edicao ? `${p.cartasPorPacote} cartas, 1 de verão<span class="gar"> garantida</span>` : p.brinde ? `${p.cartasPorPacote - p.brinde} cartas + ${p.brinde} de brinde` : `${p.cartasPorPacote} cartas`; cria('p', 'extra', o).innerHTML = p.edicao ? `e ${p.banners} banners, 1 de verão<span class="gar"> garantido</span>` : p.garantia ? extra(p).replace(/ garantida$/, p.banners ? ` e ${p.banners} ${p.banners > 1 ? 'banners' : 'banner'}` : ' garantida') : p.banners ? `e ${p.banners} ${p.banners > 1 ? 'banners' : 'banner'} de perfil` : 'qualquer carta pode sair';
    const b = cria('button', 'placa preco' + (['', ' azul', ' holo', ' roxa', ' sol'][p.variante]), o); b.type = 'button'; if (!i) b.id = 'abrir'; b.innerHTML = `<span>${cristal}${num(p.preco)}</span>`; b.setAttribute('aria-label', `Comprar e abrir ${p.nome} por ${num(p.preco)} cristais`); b.onclick = () => escolhe(i); botoes.push(b);
  });
  const R = ['M0 0V10M0 0L5 3L0 5L5 10', 'M3 0V10M0 4L3 0L6 4', 'M0 0V10M5 1L0 5L5 9', 'M0 0V10M0 3L5 7M5 0V10', 'M0 10V0L5 4V10', 'M0 0V10M0 1L5 4M0 5L5 8', 'M0 0L5 10M5 0L0 10', 'M2 0V10M0 7L4 3'];
  let s = ''; for (let i = 0; i < 28; i++) s += `<path d="${R[(i * 5) % 8]}" transform="rotate(${i * 360 / 28}) translate(-3 -92) scale(1.05)"/>`;
  for (const c of document.querySelectorAll('.circulo')) c.innerHTML = `<g fill="none" stroke="currentColor" stroke-width="1.1"><circle r="97" stroke-width="1.6"/><circle r="78"/><circle r="74" stroke-dasharray="1 5"/>${s}<path d="M0 -74L64 37L-64 37ZM0 74L64 -37L-64 -37Z" stroke-width=".6" opacity=".6"/></g>`;
  /* pacotes que só se ganham: o botão aparece na loja e na roleta quando há algum para abrir */
  const ganhos = [...document.querySelectorAll('[data-pacote]')]; for (const b of ganhos) b.onclick = () => escolhe(PACOTES.findIndex(p => p.id === b.dataset.pacote), b);
  /* o saldo conta até o valor novo */
  let conta = 0; const pinta = () => {
    const c = App.armazem.cristais, de = mostrado, eu = ++conta; if (de !== c) App.animar(.9, e => { if (eu !== conta) return; mostrado = Math.round(App.mistura(de, c, e)); valor.textContent = num(mostrado); }, App.E.sai); else valor.textContent = num(c);
    botoes.forEach((b, i) => { const p = PACOTES[i], g = App.armazem.gratis(p.id), t = $('span', b), h = g ? `Grátis ×${g}` : cristal + num(p.preco); b.classList.toggle('caro', !g && c < p.preco); if (!b.dataset.falta && t.dataset.h !== h) { t.dataset.h = h; t.innerHTML = h; } b.classList.toggle('presente', !!g); });
    for (const b of ganhos) { const g = App.armazem.gratis(b.dataset.pacote), x = PACOTES.find(p => p.id === b.dataset.pacote), h = `Abrir ${x.nome}${g > 1 ? ` ×${g}` : ''}`; b.hidden = !g; const s = $('span', b); if (s.textContent !== h) s.textContent = h; }
    const n = CARTAS.filter(q => App.armazem.tem(q.id)).length; $('#m-colecao').textContent = `${n} de ${CARTAS.length} cartas`; $('#m-loja').textContent = `pacotes a partir de ${num(Math.min(...VENDA.map(p => p.preco)))} cristais`;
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
    for (const p of PACOTES) if (p.garantia) cria('p', '', caixa).textContent = `O ${p.nome}${p.exclusivo ? ', que só sai na roleta,' : ''} sempre traz pelo menos uma ${App.raridade(p.garantia[0]).nome.toLowerCase()}${p.garantia.length > 1 ? ' ou melhor' : ''} entre as ${p.cartasPorPacote} cartas.`;
    for (const p of PACOTES) if (p.edicao) cria('p', '', caixa).textContent = `O ${p.nome} sempre traz pelo menos uma carta e um banner da edição de verão. As cartas de verão são lendárias.`;
  };
  const chancesBanner = () => { const caixa = $('div', ch), t0 = Object.values(BANNER_CHANCES).reduce((a, b) => a + b, 0), ps = PACOTES.filter(p => p.banners); cria('p', '', caixa).textContent = `Os pacotes também trazem banners de perfil: ${ps.map(p => `${p.banners} no ${p.nome}`).join(', ').replace(/, ([^,]*)$/, ' e $1')}. Chance de cada raridade de banner:`; const t = cria('ul', 'tabela', caixa); for (const [id, v] of Object.entries(BANNER_CHANCES)) { const r = App.raridade(id), l = cria('li', '', t); App.corDe(l, r); cria('b', '', l).textContent = r.nome; cria('i', '', l).style.setProperty('--p', v / BANNER_CHANCES.comum); cria('span', '', l).textContent = pc(v / t0 * 100); } cria('p', '', caixa).textContent = 'Enquanto faltar algum banner da raridade que saiu, ele nunca vem repetido.'; };
  for (const b of document.querySelectorAll('[data-abre=chances]')) b.addEventListener('click', () => { App.fx('clique', .5); chances(); chancesBanner(); ch.showModal(); ch.scrollTop = 0; }); ch.addEventListener('click', e => { if (e.target === ch) ch.close(); });
  /* testar as cartas que têm cinemática própria */
  const ts = $('#testes'); for (const c of [...CARTAS_FORA.filter(c => c.secreta), ...CARTAS].filter(c => App.efeitos.de(c).cinematica && (c.colecao !== 'verao' || CARTAS.find(x => x.colecao === 'verao') === c)).reverse()) { const b = cria('button', 'placa menor', $('div', ts)); b.type = 'button'; cria('span', '', b).textContent = c.colecao === 'verao' ? 'Férias de Verão' : c.nome; b.onclick = () => { ts.close(); App.abertura.teste(c.id); }; }
  for (const p of PACOTES.filter(p => p.exclusivo)) { const abre = b => { ts.close(); App.abertura.compra(PACOTES.indexOf(p), b, true); }, b = cria('button', 'placa menor holo', $('div', ts)); b.type = 'button'; cria('span', '', b).textContent = p.nome; b.onclick = () => abre(b); $('#abrir-teste').onclick = e => abre(e.currentTarget); }
  for (const b of document.querySelectorAll('[data-abre=testes]')) b.onclick = () => { if (!App.conta.est.adm) return; App.fx('clique', .5); ts.showModal(); }; ts.addEventListener('click', e => { if (e.target === ts) ts.close(); });
  /* opções de imagem */
  for (const c of document.querySelectorAll('[data-pref]')) { c.checked = App.prefs[c.dataset.pref]; c.addEventListener('change', () => { App.prefs.muda(c.dataset.pref, c.checked); App.fx('clique', .5); if (c.dataset.pref === 'tremor' && c.checked) App.tremer(12, .5); if (c.dataset.pref === 'leve') { App.fundo.mede(); App.pacote3d.mede(); App.particulas.mede(); } }); }
  const cheia = $('#cheia'); if (document.fullscreenEnabled) { cheia.hidden = false; cheia.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { cheia.hidden = true; }); document.addEventListener('fullscreenchange', () => { cheia.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; }); }
  return { falta, paga, num, cristal };
})();
