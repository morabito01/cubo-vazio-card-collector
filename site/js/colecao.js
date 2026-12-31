/* Minha coleção: álbum por coleção e raridade, com a carta em tamanho grande */
App.colecao = (() => {
  const { $, cria, animar, E, mistura } = App, F = App.fundo.est, P = App.particulas, grupos = $('#grupos'), filtros = $('#filtros'), det = $('#detalhe'); let filtro = 'todas', aberta = null, origem = null;
  const usadas = RARIDADES.filter(r => CARTAS.some(c => c.raridade === r.id)), data = t => new Date(t).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  const desenha = () => {
    const A = App.armazem, tem = l => l.filter(c => A.tem(c.id)).length, copias = CARTAS.reduce((s, c) => s + A.copias(c.id), 0), n = tem(CARTAS);
    $('#resumo').textContent = n ? `${n} de ${CARTAS.length} cartas, ${copias} ${copias === 1 ? 'cópia' : 'cópias'} em ${A.dados.pacotes} ${A.dados.pacotes === 1 ? 'pacote' : 'pacotes'}` : 'Nenhuma carta ainda. Abra um pacote para começar o álbum.';
    filtros.replaceChildren(...[{ id: 'todas', nome: 'Todas' }, ...usadas, ...App.edicoes].map(r => { const l = r.id === 'todas' ? CARTAS : CARTAS.filter(c => c.raridade === r.id || c.colecao === r.id), b = document.createElement('button'); b.type = 'button'; b.id = 'filtro-' + r.id; b.setAttribute('aria-pressed', filtro === r.id); if (r.cor) App.corDe(b, r); b.append(r.nome, ' '); cria('small', '', b).textContent = `${tem(l)}/${l.length}`; b.onclick = () => { filtro = r.id; desenha(); $('#filtro-' + r.id).focus(); }; return b; }));
    grupos.replaceChildren(...COLECOES.map(col => {
      const l = App.todas.filter(c => (!CARTAS_FORA.includes(c) || A.tem(c.id)) && c.colecao === col.id && (filtro === 'todas' || c.raridade === filtro || c.colecao === filtro)).sort((a, b) => App.ordem(a.raridade) - App.ordem(b.raridade)); if (!l.length) return '';
      const s = document.createElement('section'); s.className = 'grupo'; cria('h2', '', s).textContent = col.nome; const g = cria('div', 'grade', s); g.style.setProperty('--n', Math.min(4, l.length));
      for (const c of l) {
        const r = App.tomDe(c), t = A.tem(c.id), b = cria('button', 'espaco' + (t ? '' : ' bloqueada'), g); b.type = 'button'; b.disabled = !t; App.corDe(b, r);
        const m = cria('span', 'mini', b); App.frente(c, m, 0, true); if (!t) cria('i', 'cadeado', m);
        const leg = cria('span', 'leg', b); cria('b', '', leg).textContent = t ? c.nome : 'Bloqueada'; cria('span', 'rar', leg).textContent = r.nome; if (t) { const q = cria('span', 'qtd', leg); const nc = A.copias(c.id); q.textContent = '×' + nc; q.title = nc === 1 ? '1 cópia' : nc + ' cópias'; }
        if (t) b.onclick = () => abre(c, m);
      } return s;
    }));
  };
  const lugar = () => { const larga = innerWidth > 860, W = larga ? innerWidth - 400 : innerWidth, H = larga ? innerHeight - 60 : innerHeight - 300; return { l: Math.min(W * .78, H * .93 * App.PROP, 560), x: larga ? W / 2 + 20 : W / 2, y: larga ? innerHeight / 2 : 16 + H / 2 }; };
  async function abre(c, mini) {
    if (aberta) return; origem = mini.closest('button'); const t = App.armazem.tem(c.id), r = App.tomDe(c), q = mini.getBoundingClientRect(), L = lugar(), k = App.novaCarta(c, $('#cartas3d'), L.l, c.verso); aberta = k; k.solto = 0;
    Object.assign(k.s, { x: q.left + q.width / 2, y: q.top + q.height / 2, esc: q.width / L.l, giro: 180 }); k.pinta(); k.el.classList.add('revelada'); document.body.classList.add('com-detalhe');
    App.corDe(det, r); $('#d-nome').textContent = c.nome; $('#d-titulo').textContent = c.titulo || ''; $('#d-titulo').hidden = !c.titulo; $('#virar').textContent = 'Ver o verso'; $('#ver-video').hidden = !(t && (c.secreta || c.raridade === 'mitica' && k.ef.cinematica)); $('#mandar').hidden = !App.segredo.pode(c.id); $('#d-raridade').textContent = r.nome; $('#d-colecao').textContent = COLECOES.find(x => x.id === c.colecao)?.nome || ''; $('#d-copias').textContent = App.armazem.copias(c.id); $('#d-data').textContent = t.primeira ? data(t.primeira) : 'desde a criação'; $('#d-id').textContent = c.id; $('#d-desc').textContent = c.descricao || ''; $('#d-desc').hidden = !c.descricao; det.hidden = false;
    F.ret = k.ret; F.aura = k.ef.indice; F.carga = 0; const e0 = F.escuro; F.tom = App.rgb(r.cor).map(v => v / 255); animar(.7, e => { F.tinge = .92 * e; F.escuro = mistura(e0, .66, e); F.forca = k.ef.forca * e; });
    await k.move({ x: L.x, y: L.y, esc: 1 }, .7, E.saiForte); if (aberta !== k) return; k.protecao.forca = 1; P.protege([k.protecao]); App.abertura.foca(k, true); animar(.5, e => { k.solto = e; }); $('#fechar').focus({ preventScroll: true });
  }
  async function fecha() {
    const k = aberta; if (!k) return; aberta = null; App.abertura.foca(k, false); P.protege([]); det.hidden = true; const q = origem?.querySelector('.mini')?.getBoundingClientRect(), f0 = F.forca, e0 = F.escuro; animar(.4, e => { F.forca = f0 * (1 - e); F.tinge = .92 * (1 - e); F.escuro = mistura(e0, .72, e); });
    k.s.ix = k.s.iy = 0; await k.move(q?.width ? { giro: Math.round((k.s.giro - 180) / 360) * 360 + 180, x: q.left + q.width / 2, y: q.top + q.height / 2, esc: q.width / k.larg } : { alfa: 0 }, .4, E.vai); document.body.classList.remove('com-detalhe'); k.tira(); if (!aberta) F.ret = null; origem?.focus({ preventScroll: true });
  }
  /* frente e verso: pelo botão ou tocando na carta */
  let virando = false; const vira = async () => { const k = aberta; if (!k || virando) return; virando = true; const alvo = k.s.giro + 180; $('#virar').textContent = alvo % 360 ? 'Ver o verso' : 'Ver a frente'; k.el.classList.toggle('revelada', alvo % 360 !== 0); await k.move({ giro: alvo }, .75, E.vai); virando = false; };
  /* cartas míticas que a pessoa tem: rever a animação da carta quando quiser, e voltar para o mesmo lugar do álbum */
  $('#ver-video').onclick = async () => { const k = aberta; if (!k || virando) return; const id = k.carta.id, cx = $('#colecao'), topo = cx.scrollTop, b = origem; App.fx('clique', .5); await fecha(); await App.abertura.ver(id, () => { cx.scrollTop = topo; b?.focus({ preventScroll: true }); }); };
  $('#mandar').onclick = () => { if (aberta) App.segredo.manda(aberta.carta.id); };
  $('#virar').onclick = vira; $('#fechar').onclick = fecha; det.addEventListener('click', e => { if (e.target !== det || !aberta) return; const r = aberta.ret; Math.abs(e.clientX - r.x) < r.l && Math.abs(e.clientY - r.y) < r.a ? vira() : fecha(); }); addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
  /* o álbum só é montado quando alguém abre a coleção */
  let velha = true; const mostra = () => { if (velha) { velha = false; desenha(); } };
  App.armazem.ouvir(() => { velha = true; if (document.body.dataset.cena === 'colecao') mostra(); });
  return { fecha, desenha, mostra };
})();
