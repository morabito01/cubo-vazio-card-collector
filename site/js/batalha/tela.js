/* Telas do modo: seleção dos lutadores, entrada com as cartas (VS), placar da luta, pausa e resultado */
App.batalha.tela = (() => {
  const B = App.batalha, { $, cria } = App, casa = $('#batalha'), C = B.controles, { NIVEIS, Ia } = B.ia, CH = 'cubo-vazio-batalha', NB = { fraco: 'Fraco', forte: 'Forte', chute: 'Chute' };
  const html = (e, h) => { e.innerHTML = h; return e; }; let est = { eu: null, rival: null, nivel: 'normal' }, luta = null, roda = null, vivo = 0; try { est = { ...est, ...JSON.parse(localStorage.getItem(CH)) }; } catch { }
  const guarda = () => { try { localStorage.setItem(CH, JSON.stringify(est)); } catch { } }, acha = id => B.lista.find(l => l.id === id), mini = d => App.carta(d.cartas[0]).imagem.replace(/([^/]+)$/, 'mini/$1'), entra = ms => new Promise(ok => setTimeout(ok, ms));

  /* ---------- seleção ---------- */
  const sel = html(cria('div', 'bt-sel', casa), `<div class="bt-topo"><h1 id="t-batalha">Batalha 1 contra 1</h1><p>Quem tem a carta tem o lutador.</p></div>
    <div class="bt-lados"><section class="bt-lado eu"><h2>Você</h2><div class="bt-mostra"><div class="bt-carta"></div><canvas width="368" height="290"></canvas></div><h3></h3><p class="bt-tit"></p><div class="bt-lista"></div><ul class="bt-habs"></ul></section>
    <div class="bt-meio"><b aria-hidden="true">VS</b><fieldset class="bt-nivel"><legend>Dificuldade</legend></fieldset><button class="placa bt-vai" type="button"><span>Lutar</span></button><button class="elo bt-ctrl" type="button">Controles</button><p class="bt-diz" role="status"></p><ul class="bt-habs cel"></ul></div>
    <section class="bt-lado ele"><h2>Computador</h2><div class="bt-mostra"><div class="bt-carta"></div><canvas width="368" height="290"></canvas></div><h3></h3><p class="bt-tit"></p><div class="bt-lista"></div><ul class="bt-habs"></ul></section></div>`);
  sel.hidden = true; const lados = [...sel.querySelectorAll('.bt-lado')], nivel = $('.bt-nivel', sel);
  for (const [k, v] of Object.entries(NIVEIS)) { const l = html(cria('label', '', nivel), `<input type="radio" name="bt-n" value="${k}"><span>${v.nome}</span>`); l.firstChild.onchange = () => { est.nivel = k; guarda(); App.fx('clique', .4); }; }
  const pintaLado = (s, d, eu) => {
    const tem = !eu || B.possui(d), cx = $('.bt-carta', s); cx.textContent = ''; const c = App.carta(d.cartas[0]); App.corDe(cx, App.raridade(c.raridade)); App.frente(c, cx, 0); s.classList.toggle('presa', !tem); s.style.setProperty('--cl', d.cores.principal); $('h3', s).textContent = d.nome; $('.bt-tit', s).textContent = d.titulo;
    const l = $('.bt-lista', s); l.textContent = ''; for (const o of B.lista) { const ok = !eu || B.possui(o), b = html(cria('button', ok ? '' : 'falta', l), `<img src="${mini(o)}" alt=""><span>${o.nome}</span>${ok ? '' : '<i>Sem a carta</i>'}`); b.type = 'button'; b.setAttribute('aria-pressed', o === d); b.onclick = () => { App.fx('clique', .5); est[eu ? 'eu' : 'rival'] = o.id; guarda(); pinta(); }; }
    for (const h of [$('.bt-habs', s), eu && $('.bt-habs.cel', sel)]) if (h) h.textContent = '', d.habilidades.forEach((x, i) => { const li = html(cria('li', '', h), `<canvas></canvas><b>${x.nome}</b><span>${x.texto}</span>`); B.palco.icone(li.firstChild, x, d.cores); });
  };
  const pinta = () => {
    const minhas = B.lista.filter(l => B.possui(l)); let eu = acha(est.eu) || minhas[0] || B.lista[0], ele = acha(est.rival) || B.lista.find(l => l !== eu) || eu; est.eu = eu.id; est.rival = ele.id; pintaLado(lados[0], eu, true); pintaLado(lados[1], ele, false); for (const r of nivel.querySelectorAll('input')) r.checked = r.value === est.nivel;
    const ok = B.possui(eu), p = $('.bt-diz', sel); $('.bt-vai', sel).disabled = !ok; p.textContent = ''; if (B.livre) p.textContent = 'Teste do ADM: todos os lutadores liberados.'; else if (!ok) { p.textContent = `Você ainda não tem a carta ${App.carta(eu.cartas[0]).nome}. `; const a = cria('a', 'elo', p); a.href = '#loja'; a.textContent = 'Ir para a loja'; a.onclick = e => { e.preventDefault(); App.vai('loja'); }; }
  };
  const bonecos = (dt, t) => { if (sel.hidden) return; lados.forEach((s, i) => { const d = acha(i ? est.rival : est.eu); if (d) B.palco.boneco($('.bt-mostra canvas', s), d.id, 'parado', (t * 15 | 0) % B.quadros[d.id].parado.length, i ? -1 : 1, i && est.eu === est.rival); }); };
  App.armazem.ouvir(() => { if (!sel.hidden) pinta(); });

  /* ---------- controles ---------- */
  const jc = html(cria('dialog', 'bt-dialogo', casa), `<h2>Controles</h2><p>Toque numa ação e aperte a nova tecla. Segurar para trás defende. Dois toques para a frente correm, dois para trás recuam. Toque rápido no pulo dá um pulo curto; abaixar antes dá um pulo longo.</p><ul></ul><div class="bt-bot"><button class="elo" type="button">Voltar ao padrão</button><button class="placa menor" type="button"><span>Pronto</span></button></div>`); let pega = null;
  const teclas = () => { const u = $('ul', jc); u.textContent = ''; for (const [b, n] of Object.entries(C.NOMES)) { const li = html(cria('li', '', u), `<span>${n}</span><button type="button">${pega === b ? 'Aperte…' : C.nome(C.teclas[b])}</button>`); li.lastChild.onclick = () => { pega = b; teclas(); }; } };
  addEventListener('keydown', e => { if (!pega || !jc.open) return; e.preventDefault(); e.stopPropagation(); if (e.code !== 'Escape' && e.code !== 'KeyP') C.troca(pega, e.code); pega = null; teclas(); }, true);
  const [bPad, bOk] = jc.querySelectorAll('.bt-bot button'); bPad.onclick = () => { C.padrao(); teclas(); }; bOk.onclick = () => jc.close(); jc.onclose = () => { pega = null; }; $('.bt-ctrl', sel).onclick = () => { teclas(); jc.showModal(); };

  /* ---------- luta ---------- */
  const lt = html(cria('div', 'bt-luta', casa), `<div class="bt-arena"><canvas class="bt-tela" aria-label="Luta"></canvas><div class="bt-hud">
      <div class="bt-pl a"><div class="bt-rosto"><img alt=""></div><div class="bt-bars"><p><b></b><span class="bt-pts"><i></i><i></i></span></p><div class="bt-vida"><i class="perde"></i><i class="cheia"></i></div><div class="bt-ener"><i></i></div></div></div>
      <div class="bt-tempo">60</div>
      <div class="bt-pl b"><div class="bt-rosto"><img alt=""></div><div class="bt-bars"><p><b></b><span class="bt-pts"><i></i><i></i></span></p><div class="bt-vida"><i class="perde"></i><i class="cheia"></i></div><div class="bt-ener"><i></i></div></div></div>
      <div class="bt-hb a"></div><div class="bt-hb b"></div><p class="bt-combo a"></p><p class="bt-combo b"></p><p class="bt-nome-h a"></p><p class="bt-nome-h b"></p><p class="bt-grito" role="status"></p></div>
      <div class="bt-fere"></div><button class="bt-pausa" type="button" aria-label="Pausar"><i></i><i></i></button></div>
    <div class="bt-toque"><div class="bt-dir"><i></i><b>▲</b><b>▶</b><b>▼</b><b>◀</b></div><div class="bt-acoes"></div></div>
    <div class="bt-vs" hidden><div class="bt-vc a"></div><b>VS</b><div class="bt-vc b"></div></div>
    <div class="bt-painel" hidden><div><h2></h2><p></p><div class="bt-bot"></div></div></div>`); lt.hidden = true;
  const q = (s, r = lt) => r.querySelector(s), cv = q('.bt-tela'), hud = ['a', 'b'].map(k => ({ p: q('.bt-pl.' + k), vida: q(`.bt-pl.${k} .cheia`), perde: q(`.bt-pl.${k} .perde`), ener: q(`.bt-pl.${k} .bt-ener i`), pts: [...lt.querySelectorAll(`.bt-pl.${k} .bt-pts i`)], hb: q('.bt-hb.' + k), combo: q('.bt-combo.' + k), nome: q('.bt-nome-h.' + k), v: 1 })), grito = q('.bt-grito'), painel = q('.bt-painel'), acoes = q('.bt-acoes'); let botoesToque = [], ult = {};
  B.palco.usa(cv);
  for (const [b, n] of [['h1', ''], ['h2', ''], ['h3', ''], ['fraco', 'Fraco'], ['forte', 'Forte'], ['chute', 'Chute']]) { const e = html(cria('button', 'bt-b ' + b, acoes), n ? `<span>${n}</span>` : '<canvas></canvas><i></i><span></span>'); e.type = 'button'; e.dataset.b = b; botoesToque.push(e); } C.liga(q('.bt-dir'), botoesToque);
  const fala = (t, cl = '') => { grito.className = 'bt-grito ' + cl; grito.textContent = t; if (t) { void grito.offsetWidth; grito.classList.add('sobe'); } };
  const reinicia = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
  const abrePainel = (t, d, bots) => { q('h2', painel).textContent = t; q('p', painel).textContent = d; const c = q('.bt-bot', painel); c.textContent = ''; for (const [n, f, cl] of bots) { const b = html(cria('button', cl || 'placa menor', c), `<span>${n}</span>`); b.type = 'button'; b.onclick = () => { App.fx('clique', .5); f(); }; } painel.hidden = false; c.firstChild?.focus({ preventScroll: true }); };
  const fechaPainel = () => { painel.hidden = true; };
  let pausado = false; const pausa = v => { if (!luta || luta.fase === 'fim' || lt.classList.contains('abre')) return; if (v === true ? pausado : false) return; pausado = v === true || !pausado; if (pausado) abrePainel('Pausa', App.movel ? 'Segure para trás para defender. Dois toques para a frente correm, dois para trás recuam.' : `${C.nome(C.teclas.esq)} ${C.nome(C.teclas.dir)} anda, ${C.nome(C.teclas.cima)} pula, ${C.nome(C.teclas.baixo)} abaixa. Segure para trás para defender. Dois toques correm ou recuam.`, [['Continuar', () => pausa()], ['Recomeçar', () => comeca()], ['Trocar lutador', () => selecao(), 'placa menor azul'], ['Sair', () => App.vai('inicio'), 'elo']]); else fechaPainel(); C.eu.ap = {}; };
  q('.bt-pausa').onclick = () => pausa();
  const avisa = (tipo, o) => {
    if (tipo === 'fase') {
      const f = o.fase; if (f === 'entra') { fala(''); hud.forEach(h => { h.v = 1; }); } if (f === 'aviso') { fala(luta.a.vitorias === 1 && luta.b.vitorias === 1 ? 'Assalto final' : `${luta.assalto}º assalto`); App.fx('aviso-1', .6); } if (f === 'luta') { fala('Lutem!', 'forte'); App.fx('aviso-2', .7); setTimeout(() => { if (luta?.fase === 'luta') fala(''); }, 700); }
      if (f === 'ko') fala(luta.motivo === 'ko' ? 'K.O.' : 'Tempo!', 'forte ko'); if (f === 'resultado') { const g = luta.ganhador; fala(!g ? 'Empate' : g.vida === g.at.vida ? 'Perfeito!' : `${g.def.nome} venceu`); }
      if (f === 'fim') { fala(''); const g = luta.a.vitorias === luta.b.vitorias ? null : luta.a.vitorias > luta.b.vitorias, d = luta; abrePainel(g === null ? 'Empate' : g ? 'Vitória' : 'Derrota', g === null ? 'Ninguém caiu por último.' : `${(g ? d.a : d.b).def.nome} venceu por ${Math.max(d.a.vitorias, d.b.vitorias)} a ${Math.min(d.a.vitorias, d.b.vitorias)}.`, [['Revanche', () => comeca()], ['Trocar lutador', () => selecao(), 'placa menor azul'], ['Sair', () => App.vai('inicio'), 'elo']]); App.fx(g ? 'epica' : 'sangue-escoa', .8); }
    } else if (!luta) return; else if (tipo === 'dano') { const i = o.quem === luta.a ? 0 : 1; reinicia(hud[i].p, 'bate'); if (!i && App.prefs.clarao) reinicia(q('.bt-fere'), 'on'); }
    else if (tipo === 'habilidade') { const i = o.quem === luta.a ? 0 : 1; hud[i].nome.textContent = o.h.nome; hud[i].nome.style.setProperty('--cl', o.quem.def.cores.clara); reinicia(hud[i].nome, 'on'); }
    else if (tipo === 'negada') { for (const e of [hud[0].hb.children[o.i], botoesToque[o.i]]) if (e) reinicia(e, 'nega'); if (o.motivo === 'energia') reinicia(hud[0].p, 'sem'); }
  };
  const poe = (e, k, v, f) => { const c = k; if (ult[c] === v) return; ult[c] = v; f(e, v); }, largo = (e, v) => { e.style.transform = `scaleX(${v})`; };
  const pintaHud = () => {
    const ps = [luta.a, luta.b]; ps.forEach((p, i) => { const h = hud[i], v = p.vida / p.at.vida; h.v += (v - h.v) * (p.sofridos ? .01 : .09); if (h.v < v) h.v = v; poe(h.vida, i + 'v', +v.toFixed(3), largo); poe(h.perde, i + 'q', +h.v.toFixed(3), largo); poe(h.ener, i + 'e', +(p.energia / 100).toFixed(2), largo); poe(h.p, i + 'b', v < .25, (e, x) => e.classList.toggle('mal', x)); h.pts.forEach((e, k) => poe(e, i + 'p' + k, p.vitorias > k, (e, x) => e.classList.toggle('on', x)));
      p.def.habilidades.forEach((x, k) => { const r = +(p.recargas[k] / (x.recarga * 60)).toFixed(2), sem = p.energia < x.custo; for (const [n, e] of [[0, h.hb.children[k]], [1, i ? null : botoesToque[k]]]) if (e) { poe(e, `${i}h${k}${n}`, r, (e, v) => e.style.setProperty('--r', v)); poe(e, `${i}s${k}${n}`, sem || r > 0, (e, v) => e.classList.toggle('off', v)); } });
      poe(h.combo, i + 'c', p.comboT && p.combo > 1 ? p.combo : 0, (e, v) => { if (v) { e.innerHTML = `<b>${v}</b> golpes`; reinicia(e, 'on'); } else e.classList.remove('on'); }); });
    poe(q('.bt-tempo'), 't', Math.ceil(luta.tempo / 60), (e, v) => { e.textContent = v; e.classList.toggle('fim', v <= 10); });
  };
  /* em telas mais rápidas ou mais lentas que 60 quadros a luta anda no mesmo ritmo */
  const emPe = matchMedia('(pointer:coarse) and (orientation:portrait)'), passo = dt => { if (!luta) return; luta.borda = emPe.matches ? 84 : 24; if (!pausado) { luta.sobra = Math.min(.1, luta.sobra + dt); while (luta.sobra >= 1 / 60) { luta.sobra -= 1 / 60; if (!lt.classList.contains('abre')) luta.passo(); if (!luta) return; } } B.palco.desenha(luta); pintaHud(); };
  const comeca = async () => {
    const id = ++vivo, a = acha(est.eu), b = acha(est.rival); if (!B.possui(a)) return; fechaPainel(); pausado = false; ult = {}; sel.hidden = true; lt.hidden = false; document.body.classList.add('em-luta'); lt.classList.add('abre'); App.fx.prepara(['golpe-ar', 'golpe-fraco', 'golpe-forte', 'bloqueio', 'pulo', 'queda', 'ko', 'aviso-1', 'aviso-2', 'loki-olhos', 'loki-cosmos', 'loki-correntes', 'loki-explode', 'nero-some', 'nero-surge', 'dragao-voo', 'dragao-engole', 'dragao-racha', 'carta-tensao', 'carta-sobe', 'corte-2', 'lendaria-carga', 'abismo-volta', 'dragao-rugido', 'pacote-explode']);
    luta = new B.motor.Luta({ a: { def: a, ctrl: C.eu }, b: { def: b, ctrl: new Ia(est.nivel) }, avisa }); [a, b].forEach((d, i) => { const h = hud[i]; q('img', h.p).src = mini(d); q('b', h.p).textContent = d.nome; h.p.style.setProperty('--cl', d.cores.principal); h.v = 1; h.hb.textContent = ''; h.combo.classList.remove('on'); h.nome.classList.remove('on'); d.habilidades.forEach((x, k) => { const e = html(cria('div', '', h.hb), `<canvas></canvas><i></i>${i ? '' : `<kbd>${C.nome(C.teclas['h' + (k + 1)])}</kbd>`}`); B.palco.icone(e.firstChild, x, d.cores); if (!i) { B.palco.icone(botoesToque[k].firstChild, x, d.cores); botoesToque[k].lastChild.textContent = x.nome; } }); });
    /* entrada: as duas cartas se encontram */
    const vs = q('.bt-vs'); vs.hidden = false; vs.classList.remove('some'); for (const [k, d] of [['a', a], ['b', b]]) { const e = q('.bt-vc.' + k); e.textContent = ''; const c = App.carta(d.cartas[0]), x = cria('div', 'bt-carta', e); App.corDe(x, App.raridade(c.raridade)); App.frente(c, x, 0); cria('b', '', e).textContent = d.nome; } App.fx('carta-tensao', .7); C.ativa(true, pausa); App.quadros.add(passo);
    await entra(620); if (id !== vivo) return; App.fx('golpe-forte', 1, .8); App.fx('pacote-explode', .4); await entra(1500); if (id !== vivo) return; vs.classList.add('some'); lt.classList.remove('abre'); await entra(500); if (id === vivo) vs.hidden = true;
  };
  $('.bt-vai', sel).onclick = () => { App.fx('clique', .6); comeca(); };
  const para = () => { vivo++; luta = null; App.quadros.delete(passo); C.ativa(false); lt.hidden = true; fechaPainel(); document.body.classList.remove('em-luta'); q('.bt-vs').hidden = true; }, selecao = () => { para(); sel.hidden = false; pinta(); casa.scrollTop = 0; App.quadros.add(bonecos); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && luta) pausa(true); });
  return { selecao, comeca, fecha() { para(); sel.hidden = true; App.quadros.delete(bonecos); }, get luta() { return luta; }, get est() { return est; }, passo, set pausado(v) { pausado = v; } };
})();
