/* Monta a carta na tela (verso, frente, moldura e brilho) e controla posição, giro e efeitos em volta */
App.PROP = TAMANHO_CARTA.largura / TAMANHO_CARTA.altura;
App.novaCarta = (carta, camada, largura, verso = VERSO_PADRAO) => {
  const { cria } = App, r = App.raridade(carta.raridade), ef = App.efeitos.de(carta), alt = largura / App.PROP;
  const el = cria('div', 'carta', camada); el.style.setProperty('--l', largura + 'px'); App.corDe(el, r);
  cria('i', 'halo', el); const giro = cria('div', 'giro', el), vs = cria('img', 'verso', giro); vs.src = verso; vs.alt = '';
  App.frente(carta, giro, ef.brilho);
  const s = { x: 0, y: 0, esc: 1, giro: 0, alfa: 1, ix: 0, iy: 0, incl: 0 };
  const ret = { get x() { return s.x; }, get y() { return s.y; }, get l() { return largura * .496 * s.esc; }, get a() { return alt * .497 * s.esc; } };
  const pinta = () => { const c = el.style; c.transform = `translate3d(calc(${s.x}px - 50% + var(--tx,0px)),calc(${s.y}px - 50% + var(--ty,0px)),0) rotate(calc(${s.incl}deg + var(--rz,0deg))) scale(calc(${s.esc} * var(--zoom,1)))`; c.opacity = s.alfa; giro.style.transform = `rotateX(${s.ix}deg) rotateY(${s.giro + s.iy}deg)`; /* o brilho da moldura só existe com a carta parada: junto do giro ele fazia a carta piscar no celular */ el.classList.toggle('gira', Math.abs(Math.sin(s.giro * Math.PI / 180)) > .01); };
  const ctx = { ret, el, cor: r.cor, clara: r.clara, escura: r.escura, u: Math.min(innerWidth, innerHeight) / 800, P: App.particulas, F: App.fundo.est, tremer: App.tremer, clarao: App.clarao };
  pinta();
  return { carta, el, s, ret, pinta, ctx, ef, rar: r, alt, larg: largura, imgVerso: vs, protecao: { ret, forca: 0 }, move: (alvo, dur, ease) => { const de = { ...s }; return App.animar(dur, k => { for (const c in alvo) s[c] = App.mistura(de[c], alvo[c], k); pinta(); }, ease); }, tira: () => el.remove() };
};
App.corDe = (el, r) => { el.style.setProperty('--cor', r.cor); el.style.setProperty('--clara', r.clara); el.style.setProperty('--escura', r.escura); el.dataset.raridade = r.id; };
/* frente: personagem, nome e raridade */
App.frente = (carta, pai, brilho, mini) => {
  /* no álbum entram as versões leves (pasta mini); se faltar alguma, usa a grande */
  const poe = (i, u) => { if (!mini) { i.src = u; return; } i.loading = 'lazy'; i.onerror = () => { i.onerror = null; i.src = u; }; i.src = u.replace(/([^/]+)$/, 'mini/$1'); };
  const { cria } = App, r = App.raridade(carta.raridade), propria = carta.moldura === 'propria', fr = cria('div', 'frente ' + (propria ? 'propria' : 'montada'), pai), img = cria('img', 'arte', fr);
  poe(img, carta.imagem); img.alt = [carta.nome, carta.titulo, r.nome].filter(Boolean).join(', '); img.decoding = 'async'; img.draggable = false; if (carta.foco) img.style.objectPosition = carta.foco;
  if (!propria) { const m = cria('img', 'moldura', fr); poe(m, r.moldura); m.alt = ''; m.draggable = false; cria('span', 'selo', fr).textContent = r.nome; const n = cria('span', 'nome', fr); n.textContent = carta.nome; n.style.fontSize = Math.min(11.5, 150 / carta.nome.length) + 'cqw'; }
  if (brilho) cria('i', 'brilho-borda', fr).style.animationDuration = brilho + 's';
  return fr;
};
/* tremor de tela e clarão */
App.tremer = (amp, dur) => { if (App.reduz.matches || !App.prefs.tremor) return; const m = App.$('#mundo'); App.animar(dur, (e, k) => { const a = amp * (1 - k) ** 2; m.style.transform = k >= 1 ? '' : `translate(${App.sorte(-a, a)}px,${App.sorte(-a, a)}px) rotate(${App.sorte(-a, a) * .025}deg) scale(${1 + .0042 * Math.min(14, amp) * (1 - k) ** 2})`; }, App.E.linear); };
App.clarao = (cor, dur) => {
  const F = App.fundo.est, el = App.$('#clarao'), forte = Math.min(.92, Math.max(...cor) * .8) * (App.reduz.matches || !App.prefs.clarao ? .12 : 1), c = cor.map(v => Math.min(255, 90 + v * 190) | 0); el.style.background = `radial-gradient(circle at 50% 46%, rgb(${c}) 0, rgba(${c},.75) 35%, rgba(${c},0) 85%)`;
  App.animar(dur, (e, k) => { const q = (1 - k) ** 2.4; F.flash = cor.map(v => v * q * (App.prefs.clarao ? 1 : .15)); el.style.opacity = forte * (1 - Math.min(1, k * 1.7)) ** 2; }, App.E.linear);
};
