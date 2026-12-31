/* Emblemas de colecionador (um por raridade, mais as Férias de Verão) e selo de verificado.
   O emblema é de quem completou a categoria e fica para sempre, mesmo se saírem cartas novas depois.
   verificados/<id>  selo que só o ADM dá ou tira; quem tem conta pode ver */
App.emblemas = (() => {
  const { $, cria, sorte } = App, L = [
    { id: 'exclusiva', nome: 'Dono de Carta Exclusiva', basta: 1 },  // de quem tem pelo menos uma: vem primeiro e maior que os outros
    { id: 'comum', nome: 'Colecionador Comum', de: 'cartas comuns' }, { id: 'incomum', nome: 'Colecionador Incomum', de: 'cartas incomuns' }, { id: 'epica', nome: 'Colecionador Épico', de: 'cartas épicas' },
    { id: 'lendaria', nome: 'Colecionador Lendário', de: 'cartas lendárias' }, { id: 'mitica', nome: 'Colecionador Mítico', de: 'cartas míticas' }, { id: 'verao', nome: 'Colecionador Férias de Verão', de: 'cartas das Férias de Verão' }
  ], acha = id => L.find(e => e.id === id), evento = c => App.edicoes.some(e => e.id === c.colecao);
  /* carta de edição conta só na edição dela: as de verão não entram na conta das lendárias */
  const cartas = id => (id === 'exclusiva' ? App.todas : CARTAS).filter(c => evento(c) ? c.colecao === id : c.raridade === id), cor = id => App.edicoes.find(e => e.id === id) || App.raridade(id);
  const completos = tem => L.filter(e => { const l = cartas(e.id); return l.length && l[e.basta ? 'some' : 'every'](c => tem(c.id)); }).map(e => e.id), limpa = l => L.filter(e => Array.isArray(l) && l.includes(e.id)).map(e => e.id);
  const img = (id, pai, alt = '') => { const i = cria('img', '', pai); i.src = App.versao(`img/emblemas/${id}.svg`); i.alt = alt; i.draggable = false; return i; };
  /* o verificado vem sempre primeiro, colado no nome */
  const poe = (el, p, toca) => {
    el.classList.add('emblemas'); el.replaceChildren(); if (p.verificado) img('verificado', el, 'Verificado').className = 'verificado'; 
    if (toca && p.adm) cria('em', 'p-adm', el).textContent = 'ADM'; if (toca) el = cria('span', 'lista', el);
    for (const id of limpa(p.emblemas)) { const e = acha(id); if (!toca) { const i = img(id, el, e.nome); i.title = e.nome; if (e.basta) i.className = 'em-exclusiva'; continue; } const b = cria('button', '', el); b.type = 'button'; if (e.basta) b.className = 'em-exclusiva'; b.title = e.nome; b.setAttribute('aria-label', 'Emblema ' + e.nome); img(id, b); b.onclick = () => abre(id); }
  };
  const d = $('#emblema'), pinta = (id, em) => { const e = acha(id); App.corDe(d, cor(id)); $('.grande', d).replaceChildren(); img(id, $('.grande', d)); $('.em', d).textContent = em; $('h2', d).textContent = e.nome; $('.por', d).textContent = e.basta ? 'Tem uma carta exclusiva, das mais raras do jogo.' : `Completou as ${cartas(id).length} ${e.de}.`; };
  const abre = id => { App.fx('clique', .5); d.className = 'janela'; pinta(id, 'Emblema'); d.showModal(); };
  /* ---- emblema novo: espera a pessoa terminar de abrir o pacote ---- */
  const fila = []; let indo = false;
  const mostra = (id, teste) => new Promise(ok => {
    pinta(id, teste ? 'Teste: não entra no seu perfil' : 'Emblema novo no seu perfil!'); d.className = 'janela novo'; d.showModal(); App.fx(id === 'verao' ? 'praia-splash' : { comum: 'rara', incomum: 'rara', epica: 'epica' }[id] || 'lendaria', .8); const r = $('.grande', d).getBoundingClientRect(), c = cor(id);
    if (!App.reduz.matches) App.particulas.solta(App.prefs.leve ? 24 : 80, n => { const a = Math.random() * 7, v = sorte(90, 420); return { x: r.left + r.width / 2, y: r.top + r.height / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ar: 1.7, vida: sorte(.7, 1.7), tam: sorte(3, 8), tipo: n % 3 ? 'ponto' : 'faisca', cor: n % 2 ? c.cor : c.clara }; });
    d.addEventListener('close', () => setTimeout(ok, 250), { once: true });
  });
  const novo = async (ids, teste) => { fila.push(...ids.map(id => [id, teste])); if (indo) return; indo = true; while (fila.length) { if (App.novidades.ocupado()) { await new Promise(ok => setTimeout(ok, 600)); continue; } await mostra(...fila.shift()); } indo = false; };
  $('button', d).onclick = () => d.close(); $('#emblemas-teste').onclick = () => { if (App.conta.est.adm) novo(L.map(e => e.id), true); };
  return { L, cartas, completos, limpa, poe, img, novo };
})();
