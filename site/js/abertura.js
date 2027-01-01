/* A experiência de abrir: apresentação, interação, rasgo, revelação carta a carta e resultado */
App.abertura = (() => {
  const { $, animar, esperar, mistura, E, sorte } = App, P = App.particulas, F = App.fundo.est, K = App.pacote3d.p, OUTROS = [App.pacote3d.p2, App.pacote3d.p3, App.pacote3d.p4], camada = $('#cartas3d'), toque = $('#toque'), dica = $('#dica'), legenda = $('#legenda');
  const BRASA = [['#ff2a2a', '#ff7a4a', '#fff3e0', '#ffb08a'], ['#2a7bff', '#59b4ff', '#e4f3ff', '#9ecbff'], ['#ff4fa3', '#ffd25a', '#fff3e0', '#7fd8ff'], ['#9a3bff', '#c98aff', '#f3e8ff', '#d9b4ff'], ['#ffb52e', '#35d6e0', '#fff6d0', '#ff7a5a']], LUZ = [[1.25, .62, .48], [.45, .78, 1.35], [1.2, .92, 1.25], [.92, .55, 1.4], [1.3, 1.05, .62]]; let origem = null, atual = 0, pacote = PACOTES[0], RUBRO = BRASA[0], pula = false, surge2 = 0;
  const auras = App.fundo.novaAura ? [App.fundo.novaAura('float ra=pow(N(dir*11.+t*.5)*N(dir*26.-t*.4)*2.5,2.);return vec3(1.,.16,.11)*(ra*exp(-d*.42)*1.6+exp(-d*1.7)*.8)+vec3(1.,.82,.62)*(ra*exp(-d*1.2)+exp(-d*7.)*.8);'), App.fundo.novaAura('float ra=pow(N(dir*11.+t*.5)*N(dir*26.-t*.4)*2.5,2.);return vec3(.10,.36,1.)*(ra*exp(-d*.42)*1.6+exp(-d*1.7)*.8)+vec3(.70,.88,1.)*(ra*exp(-d*1.2)+exp(-d*7.)*.8);'), App.fundo.novaAura('float ra=pow(N(dir*11.+t*.5)*N(dir*26.-t*.4)*2.5,2.);vec3 pr=.55+.45*cos(6.2832*(dir.x*.45+dir.y*.35+t*.09+vec3(0.,.33,.67)));return pr*(ra*exp(-d*.42)*1.6+exp(-d*1.7)*.8)+vec3(1.,.90,.95)*(ra*exp(-d*1.2)+exp(-d*7.)*.8);'), App.fundo.novaAura('float ra=pow(N(dir*11.+t*.5)*N(dir*26.-t*.4)*2.5,2.);return vec3(.52,.14,1.)*(ra*exp(-d*.42)*1.6+exp(-d*1.7)*.8)+vec3(.90,.76,1.)*(ra*exp(-d*1.2)+exp(-d*7.)*.8);'), App.fundo.novaAura('float ra=pow(N(dir*11.+t*.5)*N(dir*26.-t*.4)*2.5,2.);return mix(vec3(1.,.62,.16),vec3(.12,.80,.88),smoothstep(.35,1.5,d))*(ra*exp(-d*.42)*1.6+exp(-d*1.7)*.8)+vec3(1.,.95,.72)*(ra*exp(-d*1.2)+exp(-d*7.)*.8);')] : [0, 0, 0, 0, 0]; let auraPacote = auras[0];
  let fase = 'casa', viagem = 0, surge = 0, giroX = 0, treme = 0, pt = { x: 0, y: 0, ax: 0, ay: 0 }, ativas = [], principal = null, aoTocar = null;
  addEventListener('pointermove', e => { pt.ax = e.clientX / innerWidth * 2 - 1; pt.ay = e.clientY / innerHeight * 2 - 1; });
  addEventListener('pointerleave', () => { pt.ax = pt.ay = 0; });
  const retPacote = { get x() { return K.x; }, get y() { return K.y; }, get l() { return K.alt * App.pacote3d.PROP * .46; }, get a() { return K.alt * .47; } };
  const centro = () => { const a = Math.min(innerHeight * .74, innerWidth * .82 / App.pacote3d.PROP); return { x: innerWidth / 2, y: innerHeight * .46, a }; };
  /* onde cada pacote descansa: no menu, só o escolhido; na loja, um em cada oferta */
  const doMenu = $('#inicio .vitrine'), daLoja = [...document.querySelectorAll('#ofertas .vitrine')], casa = { x: 0, y: 0, h: 0, pronto: false };
  /* no menu, com evento no ar, quem aparece é o pacote do evento */
  const doEvento = window.EVENTO?.pacote ? PACOTES.findIndex(p => p.id === EVENTO.pacote) : -1, noMenu = () => { if (doEvento < 0 || atual === doEvento) return; atual = doEvento; pacote = PACOTES[atual]; K.variante = pacote.variante; RUBRO = BRASA[pacote.variante]; auraPacote = auras[pacote.variante]; }; noMenu();
  App.quadros.add((dt, t) => {
    pt.x += (pt.ax - pt.x) * Math.min(1, dt * 6); pt.y += (pt.ay - pt.y) * Math.min(1, dt * 6);
    const cena = document.body.dataset.cena; if (cena === 'inicio' && fase === 'casa' && !origem) noMenu();
    const caixa = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height, meio: r.top + r.height * .47 }; }, menu = cena === 'inicio', r = origem || caixa(menu ? doMenu : daLoja[atual]);
    if ((menu || cena === 'loja' || fase !== 'casa') && r.h > 2) {
      const c = centro(), v = viagem, q = casa.pronto && surge > .5 ? Math.min(1, dt * 7) : 1; casa.x += (r.x - casa.x) * q; casa.y += (r.y - casa.y) * q; casa.h += (r.h - casa.h) * q; casa.pronto = true; const hx = casa.x, hy = casa.y + Math.sin(t * 1.25 + atual * 1.7) * casa.h * .017;
      K.x = mistura(hx, c.x, v) + sorte(-treme, treme); K.y = mistura(hy, c.y, v) - Math.sin(v * Math.PI) * innerHeight * .05 - (1 - surge) * innerHeight * .9 + sorte(-treme, treme); K.alt = mistura(casa.h, c.a, v);
      const f = mistura(1, 1.35, v); K.ry = pt.x * .34 * f + Math.sin(t * .7 + atual * 2) * .09 + giroX; K.rx = -pt.y * .20 * f + Math.sin(t * .9 + 1 + atual) * .035; K.rz = Math.sin(t * .55 + atual * 3) * .012 + giroX * .10; K.luzX = pt.x * .9 + Math.sin(t * .4) * .3; K.luzY = pt.y * .6;
      const fx = menu ? casa.x : innerWidth / 2, tam = menu ? casa.h : Math.min(r.h * 1.5, innerHeight * .8); F.foco = [mistura(fx, c.x, v), mistura(r.meio, c.y, v)]; F.eclipse = mistura(tam, c.a, v) * .52 / Math.min(innerHeight, innerWidth * 1.45);
      /* os outros pacotes da loja */
      surge2 += ((cena === 'loja' && fase === 'casa' ? 1 : 0) - surge2) * Math.min(1, dt * (fase === 'casa' ? 5 : 9));
      daLoja.map((_, j) => j).filter(j => j !== atual).forEach((j, n) => { const o = caixa(daLoja[j]), K2 = OUTROS[n]; K2.x = o.x; K2.y = o.y + Math.sin(t * 1.25 + j * 1.7) * o.h * .017 - (1 - surge2) * innerHeight * 1.1; K2.alt = o.h; K2.ry = pt.x * .34 + Math.sin(t * .7 + j * 2) * .09 + (1 - surge2) * 1.2; K2.rx = -pt.y * .20 + Math.sin(t * .9 + 1 + j) * .035; K2.rz = Math.sin(t * .55 + j * 3) * .012; K2.luzX = K.luzX; K2.luzY = K.luzY; K2.variante = PACOTES[j].variante; K2.visivel = surge2 > .02 && surge > .3; });
    } else { F.foco = [innerWidth * .5, innerHeight * .30]; F.eclipse = menu ? .30 : .20; for (const q of OUTROS) q.visivel = false; surge2 = 0; casa.pronto = false; }
    /* vários de uma vez: dois pacotes atrás do principal, que abrem junto */
    if (lote && fase !== 'casa' && viagem > .01) for (const [n, l] of [[0, -1], [1, 1]]) { const K2 = OUTROS[n], v = viagem; Object.assign(K2, { ...K, x: K.x + l * K.alt * .235 * v, y: K.y + K.alt * .035 * v, alt: K.alt * (1 - .11 * v), rz: K.rz + l * .13 * v, ry: K.ry + l * .22 * v, brilho: K.brilho * .6, visivel: K.some < 1 && ['vindo', 'pronto', 'abrindo', 'carta'].includes(fase) }); }
    K.visivel = surge > 0 && r.h > 2 && (fase !== 'casa' || menu || cena === 'loja') && K.some < 1;
    if (Math.random() < dt * (innerWidth > 700 ? 13 : 7) && fase !== 'carta') P.solta(1, () => ({ x: sorte(innerWidth), y: innerHeight + 10, vx: sorte(-12, 26), vy: -sorte(30, 95), onda: 22, vida: sorte(4, 8), tam: sorte(1.6, 4.4), cor: RUBRO[Math.random() < .7 ? 0 : 1], alfa: .8 }));
    if (principal) { principal.s.iy = pt.x * 9 * principal.solto; principal.s.ix = -pt.y * 7 * principal.solto; principal.pinta(); }
    for (const c of ativas) c.ef.continuo(c.ctx, dt * (c.ritmo || 1));
  });
  const mostra = (el, txt) => { if (txt !== undefined) el.textContent = txt; el.classList.toggle('visivel', !!txt); };
  const espera = (texto, rotulo) => new Promise(ok => { mostra(dica, texto); toque.setAttribute('aria-label', rotulo || texto); toque.hidden = false; toque.focus({ preventScroll: true }); aoTocar = () => { aoTocar = null; App.fx('clique', .5); toque.hidden = true; mostra(dica, ''); ok(); }; });
  toque.addEventListener('click', () => aoTocar?.());
  const sorteia = () => {
    const disp = CARTAS.filter(c => pacote.colecoes.includes(c.colecao)), usadas = new Set(), saem = [];
    for (let i = 0; i < pacote.cartasPorPacote; i++) {
      /* primeiro a raridade, pelas chances; depois a carta, evitando repetir quando há outra da mesma raridade */
      const rs = RARIDADES.filter(r => disp.some(c => c.raridade === r.id)); let n = sorte(rs.reduce((s, r) => s + r.peso, 0)), r = rs.find(r => (n -= r.peso) < 0) || rs[0]; const fx = App.forcar?.[i], fixa = fx && App.carta(fx); if (fx) r = App.raridade(fixa ? fixa.raridade : fx);
      const da = disp.filter(c => c.raridade === r.id), novas = da.filter(c => !usadas.has(c.id)), ops = novas.length ? novas : da, c = fixa || ops[Math.random() * ops.length | 0]; usadas.add(c.id); saem.push(c);
    }
    /* garantia do pacote: se não veio nenhuma das raridades prometidas, uma das cartas vira uma delas */
    if (pacote.garantia && !App.forcar && !saem.some(c => pacote.garantia.includes(c.raridade))) { const rs = RARIDADES.filter(r => pacote.garantia.includes(r.id) && disp.some(c => c.raridade === r.id)); let n = sorte(rs.reduce((s, r) => s + r.peso, 0)); const r = rs.find(r => (n -= r.peso) < 0) || rs[0], da = disp.filter(c => c.raridade === r.id); saem[Math.random() * saem.length | 0] = da[Math.random() * da.length | 0]; }
    /* edição garantida: se nenhuma saiu, uma das cartas vira uma da edição */
    if (pacote.edicao && !App.forcar && !saem.some(c => c.colecao === pacote.edicao)) { const da = CARTAS.filter(c => c.colecao === pacote.edicao); saem[Math.random() * saem.length | 0] = da[Math.random() * da.length | 0]; }
    return saem;  // a ordem é a do sorteio: qualquer carta pode ser a grande surpresa
  };
  const pe = () => innerWidth < 640 ? 150 : 108;  // espaço para a legenda embaixo da carta
  const tamanho = () => Math.min((innerHeight - 48 - pe()) * App.PROP, innerWidth * .80, 620);

  /* a compra e o sorteio são salvos na hora: fechar o app no meio da animação não perde nada */
  /* teste = só o ADM: abre o pacote exclusivo sem ter, sem gastar e sem gravar */
  /* n = quantos pacotes iguais abrir de uma vez (até LOTE) */
  let lote = null; const LOTE = 100;
  function compra(i, botao, teste, n = 1) {
    if (teste && !App.conta.est.adm) return; n = Math.max(1, Math.min(LOTE, n, teste ? LOTE : App.armazem.cabem(PACOTES[i])));
    if (fase !== 'casa' || surge < .9 || !teste && App.loja.falta(i)) return;
    /* pacote exclusivo: não tem lugar na loja, sai do botão que foi tocado */
    if (PACOTES[i].exclusivo || teste) { if (!teste && !App.armazem.gratis(PACOTES[i].id)) return; const c = botao.getBoundingClientRect(), tem = c.width > 0; origem = { x: tem ? c.left + c.width / 2 : innerWidth / 2, y: tem ? c.top + c.height / 2 : innerHeight + 60, h: 90, meio: tem ? c.top : innerHeight, cena: document.body.dataset.cena, i, botao, teste, antes: App.teste }; if (teste) App.teste = true; casa.pronto = false; surge2 = 0; pacote = PACOTES[i]; }
    else if (i !== atual) { const c = daLoja[i].getBoundingClientRect(); atual = i; pacote = PACOTES[i]; Object.assign(casa, { x: c.left + c.width / 2, y: c.top + c.height / 2, h: c.height }); surge2 = document.body.dataset.cena === 'loja' ? 1 : 0; }
    K.variante = pacote.variante; RUBRO = BRASA[pacote.variante] || BRASA[0]; auraPacote = auras[pacote.variante] ?? auras[0]; pula = false; /* já conta como abrindo: emblema e avisos esperam o fim */ fase = 'vindo'; if (n > 1) { muitos(n); return; } const saem = sorteia(); const deGraca = App.armazem.gratis(pacote.id) > 0; if (!App.teste && !deGraca) App.loja.paga(retPacote);
    brindeB = pacote.banners ? { n: pacote.banners, teste: !!App.teste, l: [] } : null;
    vir(saem, App.teste ? saem.map(c => ({ id: c.id, nova: false, copias: App.armazem.tem(c.id)?.copias || 0 })) : App.armazem.receber(saem.map(c => c.id), pacote.preco, pacote.id));
    /* um de cada vez: o sorteio do próximo já sabe do anterior e não repete enquanto faltar */ for (let i = 0; brindeB && i < brindeB.n; i++) { const ed = pacote.edicao && i === brindeB.n - 1 && !brindeB.l.some(x => x.b.edicao === pacote.edicao) ? pacote.edicao : undefined; let b = App.banners.sorteia(ed); if (brindeB.teste) for (let k = 0; k < 30 && brindeB.l.some(x => x.b.id === b.id); k++) b = App.banners.sorteia(ed); brindeB.l.push({ b, reg: brindeB.teste ? null : App.armazem.ganhaBanner(b.id) }); }
  }
  /* vários de uma vez: tudo é sorteado e salvo na hora. A animação é de um pacote só; depois vêm os destaques e o resumo com tudo */
  function muitos(n) {
    const teste = !!App.teste, A = App.armazem, cartas = new Map(), banners = new Map(), doTeste = new Set(), paga = !teste && A.gratis(pacote.id) < n; brindeB = null; if (paga) App.loja.paga(retPacote);
    A.lote(() => { for (let k = 0; k < n; k++) {
      const saem = sorteia(), reg = teste ? saem.map(c => ({ id: c.id, nova: false, copias: 1 })) : A.receber(saem.map(c => c.id), pacote.preco, pacote.id); saem.forEach((c, j) => { const x = cartas.get(c.id) || cartas.set(c.id, { c, n: 0, nova: false, reg: reg[j] }).get(c.id); x.n++; x.nova ||= reg[j].nova; });
      let daEdicao = false; for (let q = 0; q < (pacote.banners || 0); q++) { const ed = pacote.edicao && q === pacote.banners - 1 && !daEdicao ? pacote.edicao : undefined; let b = App.banners.sorteia(ed); if (teste) for (let t = 0; t < 30 && doTeste.has(b.id); t++) b = App.banners.sorteia(ed); doTeste.add(b.id); daEdicao ||= b.edicao === pacote.edicao; const r = teste ? null : A.ganhaBanner(b.id), x = banners.get(b.id) || banners.set(b.id, { b, n: 0, nova: false }).get(b.id); x.n++; x.nova ||= !!r?.nova; }
    } });
    const ordena = l => l.sort((a, b) => App.ordem((b.c || b.b).raridade) - App.ordem((a.c || a.b).raridade) || b.nova - a.nova), l = ordena([...cartas.values()]);
    lote = { n, teste, cartas: l, banners: ordena([...banners.values()]) };
    /* destaques: as míticas e, das lendárias, só as novas; no máximo 5, da menos rara para a mais rara */
    const d = l.filter(x => x.c.raridade === 'mitica' || x.nova && x.c.raridade === 'lendaria').slice(0, 5).reverse(); vir(d.map(x => x.c), d.map(x => x.reg));
  }
  /* sem pacote, direto na carta: teste do ADM (não cobra, não grava) ou resultado de uma fusão */
  let modo = null, brindeB = null, praiaAtras = false;
  const direto1 = (m, c) => { modo = { ...m, cena: document.body.dataset.cena, antes: App.teste }; App.teste = m.tipo === 'teste' || m.tipo === 'video'; pula = false; RUBRO = BRASA[0]; auraPacote = auras[0]; fase = 'abrindo'; document.body.dataset.cena = 'abertura'; new Image().src = c.imagem; const ef = App.efeitos.de(c); App.fx.prepara(['carta-sobe', 'carta-tensao', 'carta-vira', ...(ef.sons || [])]); K.some = 1; viagem = 1; return ef.prepara?.(); };
  /* prêmio que já está na coleção: só a revelação */
  async function premio(id, reg, texto) { const c = App.carta(id); if (fase !== 'casa' || !c) return; await direto1({ tipo: 'premio', id, texto }, c); await revelar([c], [reg]); }
  async function teste(id) { const c = App.carta(id); if (fase !== 'casa' || !c) return; await direto1({ tipo: 'teste', id }, c); await revelar([c], [{ id, nova: false, copias: 0 }]); }
  /* rever a animação de uma carta que a pessoa já tem: não grava nada e volta para a coleção */
  async function ver(id, aoVoltar, doPerfil) { const c = App.carta(id); if (fase !== 'casa' || modo || !c || !doPerfil && !App.armazem.tem(id)) return; await direto1({ tipo: 'video', id, aoVoltar, doPerfil }, c); await revelar([c], [{ id, nova: false, copias: 0 }]); }
  async function funde(de) {
    const p = App.fusao.passo(de); if (fase !== 'casa' || !p || !App.fusao.pode(de)) return; const ops = CARTAS.filter(c => c.raridade === p.para.id), c = ops[Math.random() * ops.length | 0], r = App.armazem.fundir(de, FUSAO, c.id); if (!r) return;
    App.fx.prepara(['epica-carga', 'pacote-explode', 'carta-vira']); const pronto = direto1({ tipo: 'fusao', de }, c), cx = innerWidth / 2, cy = innerHeight * .46, R0 = Math.hypot(innerWidth, innerHeight) * .62, L = Math.min(innerWidth * .17, innerHeight * .15, 120), n = App.prefs.leve ? 20 : 50, cor = p.de.cor, corP = p.para.cor, centroR = { x: cx, y: cy };
    /* as repetidas entram em espiral e são engolidas pelo altar */
    const cs = r.usadas.slice(0, n).map((q, i) => { const k = App.novaCarta(q, camada, L); k.s.giro = 180; k.s.alfa = 0; k.pinta(); return { k, a: i / n * Math.PI * 2 * 3.1, ini: i / n * .52, r: R0 * (.72 + .28 * (i % 5) / 4) }; }), e0 = F.escuro, t1 = App.rgb(cor).map(v => v / 255), t2 = App.rgb(corP).map(v => v / 255); mostra($('#conta'), `${FUSAO} repetidas no altar`); App.fx('epica-carga', .8); App.som?.abaixa(.4, .8); let som = 0; F.ret = { x: cx, y: cy, l: 6, a: 6 }; F.aura = auraPacote;
    await animar(4.1, (e, k) => {
      F.escuro = mistura(e0, .86, Math.min(1, k * 3)); F.tom = t1.map((v, i) => mistura(v, t2[i], k)); F.tinge = .9 * Math.min(1, k * 3); F.forca = k * k * 1.7; F.carga = k;
      for (const q of cs) { const t = Math.min(1, Math.max(0, (k - q.ini) / .46)), z = t * t * (3 - 2 * t), rr = q.r * (1 - z) ** 1.15, a = q.a + z * 4.6 + k * 1.4; Object.assign(q.k.s, { x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr * .82, esc: mistura(1.05, .16, z ** 2.2), alfa: t <= 0 ? 0 : t >= 1 ? 0 : Math.min(1, t * 9), incl: Math.sin(a) * 26, giro: 180 + 360 * z }); q.k.pinta(); if (t >= 1 && !q.foi) { q.foi = true; P.solta(7, () => { const an = sorte(Math.PI * 2), v = sorte(90, 460); return { x: cx, y: cy, vx: Math.cos(an) * v, vy: Math.sin(an) * v, ar: 2, vida: sorte(.4, .9), tam: sorte(2, 6), cor: Math.random() < .5 ? cor : corP }; }); if (k > som) { App.fx('carta-vira', .35, sorte(.9, 1.3)); som = k + .03; } } }
      P.solta(2, () => { const an = sorte(Math.PI * 2), d = sorte(140, 420); return { x: cx + Math.cos(an) * d, y: cy + Math.sin(an) * d, puxa: centroR, forca: 900, vida: 1, tam: sorte(2, 6), cor: Math.random() < k ? corP : cor }; }); treme = k * k * 3;
    }, E.linear);
    treme = 0; cs.forEach(q => q.k.tira()); await pronto; App.fx('pacote-explode', 1); App.som?.abaixa(1, .6); App.clarao(t2.map(v => .35 + v), .9); App.tremer(24, .9); P.anel({ x: cx, y: cy, ate: innerHeight * .7, vida: 1, cor: corP, larg: 44 }); P.solta(150, i => { const an = sorte(Math.PI * 2), v = sorte(200, 1300); return { x: cx, y: cy, vx: Math.cos(an) * v, vy: Math.sin(an) * v, ar: 2, g: 220, vida: sorte(.7, 2), tam: i % 2 ? sorte(1.2, 3) : sorte(3, 9), tipo: i % 2 ? 'faisca' : 'ponto', cor: i % 3 ? corP : '#fff3e0' }; }); F.carga = 0; animar(.5, e => { F.forca = 1.7 * (1 - e); F.tinge = .9 * (1 - e); });
    await revelar([c], [r.registro]);
  }
  async function vir(saem, registro) {
    fase = 'vindo'; if (praiaAtras = pacote.edicao === 'verao') App.praia.fundo(true); App.fx('pacote-chega', .7); App.fx.prepara(['pacote-tensao', 'pacote-rasga', 'pacote-explode', 'carta-sobe', 'carta-tensao', 'carta-vira', 'clique']); document.body.dataset.cena = 'abertura'; P.solta(26, () => ({ x: K.x + sorte(-1, 1) * K.alt * .3, y: K.y + K.alt * .5, vx: sorte(-90, 90), vy: -sorte(20, 160), ar: 1.5, vida: sorte(.8, 1.7), tam: sorte(3, 7), cor: RUBRO[Math.random() * 3 | 0] }));
    await animar(1.15, e => { viagem = e; F.escuro = .42 * e; giroX = -Math.sin(e * Math.PI) * 1.05; K.brilho = e * .25; }, E.vai);
    P.anel({ x: K.x, y: K.y + K.alt * .5, ate: K.alt * .75, achata: .22, vida: .9, cor: RUBRO[0], larg: 14 });
    fase = 'pronto'; if (lote) mostra($('#conta'), `${lote.n} × ${pacote.nome}`); await espera(lote ? `Toque para abrir os ${lote.n} pacotes` : 'Toque no pacote para abrir'); if (lote) mostra($('#conta'), ''); await abrir(saem, registro);
  }
  async function abrir(saem, registro) {
    fase = 'abrindo'; for (const c of saem) { new Image().src = c.imagem; if (c.moldura !== 'propria') new Image().src = App.raridade(c.raridade).moldura; }
    F.ret = retPacote; F.aura = auraPacote; App.fx.prepara(saem.flatMap(c => App.efeitos.de(c).sons || [])); for (const c of App.movel ? saem.slice(0, 1) : saem) App.efeitos.de(c).prepara?.(); App.fx('pacote-tensao', .7);
    const L = () => K.alt * App.pacote3d.PROP, topo = () => K.y + (App.pacote3d.RASGO - .5) * K.alt;
    await animar(.85, (e, k) => { treme = k * k * 5; K.brilho = .25 + k * .75; F.forca = k * .5; F.escuro = .42 + k * .3; P.solta(2, () => { const a = sorte(Math.PI * 2), d = sorte(.6, 1) * K.alt; return { x: K.x + Math.cos(a) * d, y: K.y + Math.sin(a) * d, puxa: { x: K.x, y: topo() }, forca: 1300, vida: .9, tam: sorte(2, 5), cor: RUBRO[Math.random() * 4 | 0] }; }); }, E.linear);
    App.fx('pacote-rasga', .9); await animar(.72, e => { K.rasgo = e; K.luz = e * .55; treme = 2.5; const x = K.x + (e - .5) * L(), y = topo(); P.solta(6, () => ({ x, y, vx: sorte(-260, 160), vy: -sorte(40, 520), g: 700, ar: .8, vida: sorte(.4, 1), tam: sorte(1, 2.4), tipo: 'faisca', cor: RUBRO[1 + (Math.random() * 3 | 0)] })); P.solta(1, () => ({ x, y, tipo: 'estrela', tam: sorte(40, 90), vida: .25, cor: '#fff3e0' })); }, E.vai);
    animar(.95, e => { K.voa = e; }, E.sai);
    await animar(.5, (e, k) => { K.luz = .55 + e * .65; F.forca = .5 + e * 1.4; treme = 2.5 + k * 6; const y = topo(); P.solta(5, () => ({ x: K.x + sorte(-.48, .48) * L(), y, vx: sorte(-50, 50), vy: -sorte(200, 900), ar: 1.6, vida: sorte(.5, 1.1), tam: sorte(3, 8), cor: RUBRO[Math.random() * 4 | 0] })); }, E.entra);
    /* explosão */
    App.fx('pacote-explode', 1); treme = 0; App.clarao(LUZ[pacote.variante] || LUZ[0], 1.05); App.tremer(20, .85); const a = K.alt;
    P.anel({ x: K.x, y: K.y, ate: a * 1.15, vida: 1, cor: RUBRO[0], larg: 46 }); P.anel({ x: K.x, y: K.y, ate: a * .8, vida: 1.2, cor: '#fff3e0', larg: 14, t: -.1 });
    P.solta(170, i => { const an = sorte(Math.PI * 2), v = sorte(180, 1250); return { x: K.x + sorte(-.3, .3) * L(), y: K.y + sorte(-.4, .3) * a, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 120, ar: 2, g: 260, vida: sorte(.7, 2.1), tam: i % 2 ? sorte(1.2, 2.8) : sorte(3, 9), tipo: i % 2 ? 'faisca' : 'ponto', cor: RUBRO[i % 4] }; });
    animar(1.25, (e, k) => { K.some = e; if (k < .8) P.solta(5, () => ({ x: K.x + sorte(-.5, .5) * L(), y: K.y - a * .4 + a * .9 * k + sorte(-30, 30), vx: sorte(-60, 60), vy: -sorte(20, 170), onda: 40, vida: sorte(.8, 2), tam: sorte(2, 6), cor: RUBRO[Math.random() * 2 | 0] })); }, E.linear);
    animar(1.1, e => { F.forca = 1.9 * (1 - e); });
    await revelar(saem, registro);
  }
  /* Até a carta virar, tudo é igual para qualquer raridade: mesmo verso, mesma luz, mesmo tempo. */
  async function revelar(saem, registro) {
    fase = 'carta'; const naPraia = praiaAtras, feitas = [], botaoPula = $('#pular'); botaoPula.textContent = lote ? 'Ver o resumo' : 'Revelar todas'; const direto = c => { principal = null; Object.assign(c.s, { giro: 180, ix: 0, iy: 0, alfa: 0 }); c.pinta(); c.el.classList.add('revelada'); feitas.push(c); };
    botaoPula.onclick = () => { pula = true; botaoPula.hidden = true; if (aoTocar) aoTocar(); };
    for (let i = 0; i < saem.length; i++) {
      const c = App.novaCarta(saem[i], camada, tamanho()), ef = c.ef, cx = innerWidth / 2, cy = 44 + (innerHeight - 44 - pe()) / 2, st = c.el.style; c.solto = 0; c.ctx.indice = ef.indice; if (pula) { direto(c); continue; } botaoPula.hidden = !lote && i >= saem.length - 1;
      /* no celular e no tablet, só o efeito desta carta fica ligado */ if (App.movel && i) { App.solta3d(['praia']); ef.prepara?.(); } if (naPraia) App.praia.fundo(true);
      Object.assign(c.s, i ? { x: cx, y: innerHeight * 1.2 + c.alt * .5, esc: .7 } : { x: K.x, y: K.y + K.alt * .02, esc: K.alt * .62 / c.alt }); c.pinta(); mostra($('#conta'), modo?.tipo === 'video' ? '' : lote ? `Destaque ${i + 1} de ${saem.length}` : `Carta ${i + 1} de ${saem.length}`);
      if (!i) { await c.move({ y: K.y - K.alt * .16 }, .75, E.sai); F.forca = 0; }
      App.fx('carta-sobe', .55); F.ret = c.ret; F.aura = auraPacote; F.carga = 0; const e0 = F.escuro, g0 = F.tinge, sai = { ...c.s };
      await animar(1.05, e => { F.forca = .26 * e; F.escuro = mistura(e0, .52, e); F.tinge = g0 * (1 - e); c.s.x = mistura(sai.x, cx, e); c.s.y = mistura(sai.y, cy, e); c.s.esc = mistura(sai.esc, 1, e); c.s.incl = Math.sin(e * Math.PI) * 5; c.pinta(); }, E.saiForte);
      c.s.incl = 0; principal = c; animar(.4, e => { c.solto = e; });
      if (modo?.tipo === 'video') await esperar(.35); else await espera('Toque para revelar', 'Revelar a carta');
      if (pula) { principal = null; await c.move({ y: cy - 60, alfa: 0, esc: .8, ix: 0, iy: 0 }, .25, E.entra); direto(c); continue; }
      principal = null; c.s.ix = c.s.iy = 0; c.pinta();
      App.fx('carta-tensao', .7); await animar(.6, (e, k) => { const a = k * k * 5; st.setProperty('--tx', sorte(-a, a) + 'px'); st.setProperty('--ty', sorte(-a, a) + 'px'); st.setProperty('--zoom', 1 - .05 * k); F.forca = .26 + .5 * k; P.solta(1, () => { const p = P.contorno(c.ret, Math.random(), sorte(20, 130)); return { x: p.x, y: p.y, puxa: c.ret, forca: 500, vida: .6, tam: sorte(2, 5), cor: RUBRO[Math.random() * 4 | 0] }; }); }, E.linear);
      for (const v of ['--tx', '--ty']) st.setProperty(v, '0px');
      const tinge = dur => { const alvo = c.rar.id === 'comum' ? .85 : .92, t0 = F.tinge; F.tom = App.rgb(c.rar.cor).map(v => v / 255); animar(dur, e => { F.tinge = mistura(t0, alvo, e); }); };
      if (ef.cinematica) {
        $('#conta').classList.remove('visivel'); document.body.classList.add('cinema'); if (naPraia && saem[i].colecao !== 'verao') await App.praia.fundo(false); await ef.cinematica(c.ctx, { carta: c, mostraFrente() { c.s.giro = 180; c.pinta(); c.el.classList.add('revelada'); } }); document.body.classList.remove('cinema'); ativas = [c]; P.protege([c.protecao]); animar(.6, e => { c.protecao.forca = e; });
      } else {
        App.fx('carta-vira', .8); await animar(.85, (e, k) => { c.s.giro = 180 * e; st.setProperty('--zoom', mistura(.95, 1, k) + Math.sin(k * Math.PI) * .07); F.forca = .76 * (1 - Math.min(1, k * 1.4)); c.pinta(); }, E.vai);
        /* carta aberta: agora sim, o efeito da raridade */
        F.aura = ef.indice; F.forca = 0; F.carga = 0; c.el.classList.add('revelada'); if (naPraia) App.praia.luz({ comum: .82, incomum: .66, epica: .5, lendaria: .5 }[c.rar.id] || .5); tinge(ef.giro.voltas ? .9 : .5);
        if (ef.sons?.[1]) App.fx(ef.sons[1], .9); await ef.carga(c.ctx); const g = ef.giro, z0 = parseFloat(st.getPropertyValue('--zoom')) || 1, f0 = F.forca, x0 = F.escuro; ef.impacto(c.ctx); if (ef.sons) App.fx(ef.sons[0], 1);
        if (F.forca <= ef.forca) { animar(.6, e => { F.forca = mistura(f0, ef.forca, e); }); if (!g.voltas) animar(.7, e => { F.escuro = mistura(x0, ef.escuro, e); }); }
        ativas = [c]; P.protege([c.protecao]); animar(g.voltas ? g.dur * .9 : .2, e => { c.protecao.forca = e; }, E.entra);
        await animar(g.dur, (e, k) => { c.s.giro = 180 + 360 * g.voltas * e; c.s.y = cy - Math.sin(k * Math.PI) * (g.salto || 0); st.setProperty('--zoom', mistura(z0, 1, Math.min(1, k * 2.2)) * (1 + Math.sin(k * Math.PI) * .05)); c.pinta(); }, E.saiForte);
      }
      c.s.giro = 180; c.s.y = cy; st.setProperty('--zoom', 1); c.pinta(); F.carga = 0;
      const reg = registro[i], quem = [c.carta.nome, c.carta.titulo].filter(Boolean).join(', '); App.corDe(legenda, c.rar); $('b', legenda).textContent = c.rar.nome; $('span', legenda).textContent = modo?.tipo === 'video' ? quem : `${App.teste ? 'Teste' : reg.nova ? 'Carta nova' : 'Cópia ' + reg.copias}: ${quem}`; legenda.classList.add('visivel');
      principal = c; c.solto = 0; animar(.6, e => { c.solto = e; });
      await esperar(.25); await espera(modo?.tipo === 'video' ? modo.doPerfil ? 'Toque para voltar ao perfil' : 'Toque para voltar à coleção' : i < saem.length - 1 && !pula ? 'Toque para a próxima carta' : 'Toque para ver o resultado', 'Continuar');
      principal = null; ativas = []; legenda.classList.remove('visivel'); P.protege([]); const fo = F.forca, to = F.tinge; animar(.45, e => { F.forca = fo * (1 - e); if (i < saem.length - 1) F.tinge = to * (1 - e); });
      await c.move({ x: -c.larg, alfa: 0, esc: .7, incl: -9, ix: 0, iy: 0 }, .45, E.entra); feitas.push(c);
    }
    if (modo?.tipo === 'video') { feitas.forEach(c => c.tira()); F.ret = null; F.forca = 0; App.solta3d(); await volta(false); return; }
    if (lote) { botaoPula.hidden = true; feitas.forEach(c => c.tira()); F.forca = 0; await resumo(); return; }
    botaoPula.hidden = true; if (brindeB && !modo) { const q = brindeB; brindeB = null; mostra($('#conta'), ''); for (const [i, x] of q.l.entries()) await App.perfil.revela(x.b, x.reg, q.teste, i + 1, q.l.length); } await resultado(feitas, registro);
  }
  /* todas do mesmo tamanho, na maior grade que couber */
  const arruma = (cs, L, A, gap) => {
    let m = { w: 0 }; for (let col = 1; col <= cs.length; col++) { const lin = Math.ceil(cs.length / col), w = Math.min((L - gap * (col - 1)) / col, (A - gap * (lin - 1)) / lin * App.PROP); if (w > m.w) m = { w, col, lin }; }
    const h = m.w / App.PROP; return new Map(cs.map((c, i) => { const l = i / m.col | 0, n = Math.min(m.col, cs.length - l * m.col); return [c, { x: (i % m.col - (n - 1) / 2) * (m.w + gap), y: (l - (m.lin - 1) / 2) * (h + gap), alt: h }]; }));
  };
  async function resultado(cs, registro) {
    App.solta3d(['praia']); if (praiaAtras) App.praia.fundo(true).then(() => App.praia.luz(.62));
    if (!App.teste && modo?.tipo !== 'premio') App.novidades.conta(cs.map(c => c.carta.id));
    fase = 'fim'; mostra($('#conta'), modo?.tipo === 'teste' || origem?.teste ? 'Teste: não entra na coleção' : modo?.tipo === 'premio' ? modo.texto || 'Você ganhou na roleta' : modo ? 'Da fusão nasceu' : 'Você encontrou'); const base = innerWidth < 640 ? 300 : 250, pos = arruma(cs, Math.min(innerWidth - 40, 1240), innerHeight - base, innerWidth < 700 ? 14 : cs.length > 5 ? 24 : 34), oy = (innerHeight - base) / 2 + 92, melhor = cs.reduce((a, b) => App.ordem(b.carta.raridade) > App.ordem(a.carta.raridade) ? b : a);
    { const e0 = F.escuro, t0 = F.tom, t1 = App.rgb(melhor.rar.cor).map(v => v / 255); animar(.8, e => { F.escuro = mistura(e0, .72, e); F.tom = t1.map((v, j) => mistura(t0[j], v, e)); }); }
    await Promise.all(cs.map(async (c, i) => { const p = pos.get(c), al = { x: innerWidth / 2 + p.x, y: oy + p.y, esc: p.alt / c.alt }; Object.assign(c.s, { ...al, y: al.y + 90, esc: al.esc * .8, alfa: 0, incl: 0 }); c.pinta(); await esperar(.05 + i * (cs.length > 5 ? .09 : .16)); await c.move({ ...al, alfa: 1 }, .6, E.passa); c.el.classList.add('no-resultado'); if (registro[i].nova) { const n = App.cria('em', 'nova', c.el); n.textContent = 'Nova'; n.style.setProperty('--inv', 1 / al.esc); } }));
    F.ret = melhor.ret; F.aura = melhor.ef.indice; animar(.9, e => { F.forca = melhor.ef.forca * .75 * e; });
    cs.forEach(c => { c.ritmo = .5; c.ctx.u *= .7; c.protecao.forca = 1; }); ativas = [...cs].sort((a, b) => App.ordem(b.carta.raridade) - App.ordem(a.carta.raridade)).slice(0, 4); P.protege(cs.map(c => c.protecao));
    const b = $('#continuar'), d = $('#denovo'), fim = $('#fim'); $('span', d).innerHTML = modo ? (modo.tipo === 'teste' ? 'Ver de novo' : 'Fundir de novo') : `Abrir outro ${App.loja.cristal}${App.loja.num(pacote.preco)}`; d.hidden = modo?.tipo === 'premio' ? true : modo ? modo.tipo === 'fusao' && !App.fusao.pode(modo.de) : origem?.teste ? false : pacote.exclusivo ? !App.armazem.gratis(pacote.id) : !App.teste && App.armazem.cristais < pacote.preco && !App.armazem.gratis(pacote.id); if (origem?.teste) $('span', d).textContent = 'Abrir outro de teste'; const gr = !modo && !origem?.teste && App.armazem.gratis(pacote.id); if (gr) $('span', d).textContent = `Abrir outro grátis ×${gr}`; d.classList.toggle('azul', !modo && pacote.variante === 1), d.classList.toggle('roxa', !modo && pacote.variante === 3); d.classList.toggle('sol', !modo && pacote.variante === 4); fim.classList.add('visivel'); b.disabled = d.disabled = false; b.focus({ preventScroll: true });
    const outro = await new Promise(ok => { b.onclick = () => ok(false); d.onclick = () => ok(true); }); b.onclick = d.onclick = null; b.disabled = d.disabled = true; fim.classList.remove('visivel'); mostra($('#conta'), ''); ativas = []; P.protege([]);
    animar(.45, e => { F.forca *= 1 - e; }); await Promise.all(cs.map((c, i) => esperar(i * .05).then(() => c.move({ y: c.s.y - 70, alfa: 0 }, .4, E.entra)))); cs.forEach(c => c.tira()); F.ret = null; F.forca = 0; if (praiaAtras) { await App.praia.sai(); praiaAtras = false; } App.solta3d();
    volta(outro);
  }
  /* tudo que saiu dos pacotes abertos de uma vez, juntando as repetidas */
  async function resumo() {
    const q = lote, { cria } = App, el = $('#resumo-lote'), cx = $('.tudo', el), nc = q.cartas.reduce((s, x) => s + x.n, 0), nb = q.banners.reduce((s, x) => s + x.n, 0), novas = q.cartas.filter(x => x.nova).length, bn = q.banners.filter(x => x.nova).length, melhor = q.cartas[0].c, t1 = App.rgb(App.tomDe(melhor).cor).map(v => v / 255), e0 = F.escuro; fase = 'fim'; mostra($('#conta'), ''); F.ret = null; App.solta3d(['praia']); if (!q.teste) App.novidades.conta(q.cartas.map(x => x.c.id));
    animar(.6, e => { F.escuro = mistura(e0, .8, e); F.tom = t1; F.tinge = .8 * e; }); $('h2', el).textContent = `Você abriu ${q.n} pacotes`; $('.conta', el).textContent = q.teste ? 'Teste: nada entra na coleção' : [`${nc} cartas`, novas ? `${novas} ${novas > 1 ? 'novas' : 'nova'}` : 'todas repetidas', nb ? `${nb} banners${bn ? `, ${bn} ${bn > 1 ? 'novos' : 'novo'}` : ''}` : ''].filter(Boolean).join(' · ');
    cx.replaceChildren(); let i = 0; const sobe = k => k.style.setProperty('--i', Math.min(i++, 26)), g = cria('div', 'album', cx);
    for (const x of q.cartas) { const r = App.tomDe(x.c), k = cria('div', 'espaco', g), m = cria('span', 'mini', k); App.corDe(k, r); App.frente(x.c, m, 0, true); if (x.n > 1) cria('em', 'vezes', k).textContent = '×' + x.n; if (x.nova) cria('em', 'e-nova', k).textContent = 'Nova'; cria('small', '', k).textContent = x.c.nome; k.setAttribute('role', 'img'); k.setAttribute('aria-label', `${x.c.nome}, ${r.nome}${x.n > 1 ? `, ${x.n} cópias` : ''}${x.nova ? ', nova' : ''}`); sobe(k); }
    if (q.banners.length) { cria('h3', '', cx).textContent = 'Banners'; const f = cria('div', 'faixas', cx); for (const x of q.banners) { const k = cria('div', 'faixa', f); App.corDe(k, App.raridade(x.b.raridade)); App.banners.poe(cria('span', '', k), x.b.id); cria('b', '', k).textContent = x.b.nome; if (x.n > 1) cria('em', 'vezes', k).textContent = '×' + x.n; if (x.nova) cria('em', 'e-nova', k).textContent = 'Novo'; sobe(k); } }
    const idx = PACOTES.indexOf(pacote), resta = q.teste ? q.n : Math.min(LOTE, q.n, App.armazem.cabem(pacote)), gr = q.teste ? resta : Math.min(resta, App.armazem.gratis(pacote.id)), c = $('.segue', el), d = $('.mais', el); d.hidden = resta < 1; $('span', d).innerHTML = q.teste ? `Abrir mais ${resta} de teste` : `Abrir mais ${resta}` + (gr < resta ? ` ${App.loja.cristal}${App.loja.num((resta - gr) * pacote.preco)}` : ' grátis');
    el.hidden = false; cx.scrollTop = 0; void el.offsetWidth; el.classList.add('entra'); App.fx({ mitica: 'lendaria', incomum: 'comum' }[melhor.raridade] || melhor.raridade, .8); c.focus({ preventScroll: true });
    const outro = await new Promise(ok => { c.onclick = () => ok(0); d.onclick = () => ok(resta); }); c.onclick = d.onclick = null; App.fx('clique', .5); el.classList.remove('entra'); await esperar(.3); el.hidden = true; cx.replaceChildren(); lote = null; F.forca = 0; if (praiaAtras) { await App.praia.sai(); praiaAtras = false; } App.solta3d(); volta(outro);
  }
  async function volta(outro) {
    const q = modo; if (q) { modo = null; App.teste = q.antes; Object.assign(K, { rasgo: 0, voa: 0, luz: 0, some: 0, brilho: 0 }); viagem = 0; surge = 0; fase = 'casa'; const e0 = F.escuro; document.body.dataset.cena = q.cena; App.vai(q.cena); q.aoVoltar?.(); if (outro) { q.tipo === 'teste' ? teste(q.id) : funde(q.de); return; } await chega(e0); return; }
    Object.assign(K, { rasgo: 0, voa: 0, luz: 0, some: 0, brilho: 0 }); viagem = 0; surge = 0; fase = 'casa'; const e0 = F.escuro;
    if (origem) { const o = origem; origem = null; if (o.teste) App.teste = o.antes; pacote = PACOTES[atual]; K.variante = pacote.variante; RUBRO = BRASA[pacote.variante]; auraPacote = auras[pacote.variante]; document.body.dataset.cena = o.cena; App.vai(o.cena); if (o.cena === 'roleta') App.roleta.mostra(); await chega(e0); if (outro) compra(o.i, o.botao, o.teste, +outro); return; }
    if (document.body.dataset.cena === 'abertura') { document.body.dataset.cena = 'loja'; App.vai?.('loja'); }
    await chega(e0); if (outro) compra(atual, null, false, +outro); else daLoja[atual].parentElement.querySelector('.preco').focus({ preventScroll: true });
  }
  const chega = (e0 = 0) => { const alvo = App.escuroDe(document.body.dataset.cena); return animar(1.05, (e, k) => { surge = e; giroX = (1 - e) * 1.3; F.escuro = mistura(e0, alvo, Math.min(1, k * 1.5)); F.tinge = Math.min(F.tinge, 1 - k); }, E.passa); };
  return { chega, compra, LOTE, teste, premio, ver, funde, get fase() { return fase; }, pt, foca: (c, on) => { principal = on ? c : null; ativas = on ? [c] : []; } };
})();
