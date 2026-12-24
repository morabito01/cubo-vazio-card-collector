/* Altar de Fusão: junta repetidas de uma raridade e cria uma carta aleatória da próxima */
App.fusao = (() => {
  const { $, cria } = App, lista = $('#altares'), escada = RARIDADES.filter(r => CARTAS.some(c => c.raridade === r.id)), passos = escada.slice(0, -1).map((r, i) => ({ de: r, para: escada[i + 1] })), itens = [];
  const junta = r => App.armazem.repetidas(r).reduce((s, x) => s + x.sobra, 0);
  for (const p of passos) {
    const a = cria('article', 'altar', lista); App.corDe(a, p.para); a.style.setProperty('--de', p.de.cor); const h = cria('h2', '', a); const x = cria('span', '', h); x.textContent = p.de.nome; x.style.color = `color-mix(in srgb,${p.de.cor} 65%,${p.de.clara})`; cria('i', 'seta', h); cria('b', '', h).textContent = p.para.nome;
    const leque = cria('div', 'leque', a), bar = cria('div', 'medida', a), n = cria('p', '', a), b = cria('button', 'placa menor', a); b.type = 'button'; cria('span', '', b).textContent = 'Fundir 50'.replace('50', FUSAO); b.onclick = () => App.abertura.funde(p.de.id); itens.push({ p, leque, bar, n, b });
  }
  const pinta = () => { for (const { p, leque, bar, n, b } of itens) { const r = App.armazem.repetidas(p.de.id).sort((x, y) => y.sobra - x.sobra), t = r.reduce((s, x) => s + x.sobra, 0); bar.style.setProperty('--p', Math.min(1, t / FUSAO)); n.textContent = t >= FUSAO ? `${t} repetidas: dá para ${Math.floor(t / FUSAO) === 1 ? '1 fusão' : Math.floor(t / FUSAO) + ' fusões'}` : `${t} de ${FUSAO} repetidas`; b.disabled = t < FUSAO; const k = r.slice(0, 5).map(x => x.carta.id).join(); if (leque.dataset.k !== k) { leque.dataset.k = k; leque.replaceChildren(); r.slice(0, 5).forEach((x, i, l) => { const m = cria('span', 'mini', leque); App.corDe(m, p.de); m.style.setProperty('--i', i - (l.length - 1) / 2); App.frente(x.carta, m, 0, true); }); } } $('#m-fusao').textContent = itens.some(i => !i.b.disabled) ? 'você tem uma fusão pronta' : `${FUSAO} repetidas viram uma carta melhor`; };
  App.armazem.ouvir(pinta); pinta();
  return { passo: de => passos.find(p => p.de.id === de), pode: de => junta(de) >= FUSAO };
})();
