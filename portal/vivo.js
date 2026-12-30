/* Movimento do site: eclipse vivo no fundo, a serpente e as cartas voando, pacotes que abrem, vídeos, banners e cartas que inclinam.
   Quem pede menos movimento no aparelho vê tudo parado. O que está fora da tela não gasta placa de vídeo. */
{
  const { $, $$, cria, monta, mostra, RAR, num } = Site, { quadros, animar, E, reduz, movel } = App, raiz = document.documentElement, J = raiz.dataset.jogo, parado = reduz.matches, mouse = { x: 0, y: 0, sx: 0, sy: 0 }, naInicio = () => document.body.dataset.aba === 'inicio';
  const perto = (e, f, margem = '80px') => { const o = new IntersectionObserver(l => f(l[l.length - 1].isIntersecting), { rootMargin: margem }); o.observe(e); }, mix = (a, b, k) => a + (b - a) * k;
  if (!parado) raiz.classList.add('anima');
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });

  /* ---- fundo: o eclipse do jogo atrás do site inteiro; a cor muda conforme a parte da página ---- */
  const F = App.fundo.est, TONS = [[1, 1, 1, 0], [1.15, .5, 1.9, .85], [.45, .65, 1.9, .85], [1.5, .62, .32, .55]], partes = $$('#inicio [data-tom]'); let tom = [...TONS[0]];
  const cenario = dt => {
    mouse.sx = mix(mouse.sx, mouse.x, .06); mouse.sy = mix(mouse.sy, mouse.y, .06); const W = innerWidth, H = innerHeight, y = scrollY, est = W < 901; let alvo = TONS[0];
    if (naInicio()) {
      const k = Math.min(1, y / (H * .9)); for (const p of partes) if (p.offsetTop < y + H * .55) alvo = TONS[p.dataset.tom];
      const S = Serpente.lugar, m = Math.min(H, W * 1.45); F.foco = S.R > 100 || Serpente.ok ? [mix(S.cx, W * (est ? .5 : .8), k) - mouse.sx * 6, Math.max(S.cy - y, H * (est ? .1 : .2)) - mouse.sy * 5] : [W * .7, H * .44]; F.eclipse = mix(Serpente.ok ? S.R * .93 / m : .3, .2, k); F.escuro = mix(0, est ? .8 : .7, k);
    } else { F.foco = [W * (est ? .8 : .86) - mouse.sx * 14, H * .12 - mouse.sy * 8]; F.eclipse = .2; F.escuro = .66; }
    for (let i = 0; i < 4; i++) tom[i] = mix(tom[i], alvo[i], Math.min(1, dt * 2.6)); F.tom = tom.slice(0, 3); F.tinge = tom[3];
  };
  cenario(1); const antesF = new Set(quadros); if (App.fundo.liga) App.fundo.liga(); const quadroFundo = [...quadros].filter(f => !antesF.has(f)); if (parado) { cenario(1); App.fundo.agora?.(); quadros.clear(); addEventListener('aba', () => { cenario(1); App.fundo.agora?.(); }); addEventListener('scroll', () => { cenario(1); App.fundo.agora?.(); }, { passive: true }); } else quadros.add(cenario);
  addEventListener('resize', () => { App.fundo.mede(); if (parado) App.fundo.agora?.(); });
  const rolou = () => document.body.classList.toggle('rolou', scrollY > 30); addEventListener('scroll', rolou, { passive: true }); rolou();

  /* ---- modo leve: sem placa de vídeo (ou aparelho que não acompanha) o fundo fica parado e só se refaz ao mudar de parte; a serpente e as cartas continuam ---- */
  let leve = false; const alivia = () => {
    if (leve || parado) return; leve = true; App.leve = true; App.prefs.leve = true; raiz.classList.add('leve'); for (const f of [...quadroFundo, cenario]) quadros.delete(f); App.fundo.mede(); Serpente.mede(); App.pacote3d.mede();
    let espera = 0; const refaz = () => { cenario(1); mouse.sx = mouse.sy = 0; cenario(9); App.fundo.agora?.(); }; refaz(); const depois = () => { clearTimeout(espera); espera = setTimeout(refaz, 140); }; for (const e of ['scroll', 'resize', 'aba']) addEventListener(e, depois, { passive: true });
    quadros.add(() => { mouse.sx = mix(mouse.sx, mouse.x, .1); mouse.sy = mix(mouse.sy, mouse.y, .1); });
  };
  { const g = document.createElement('canvas').getContext('webgl'), e = g?.getExtension('WEBGL_debug_renderer_info'), placa = g ? String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : '', pede = new URLSearchParams(location.search).get('leve'); g?.getExtension('WEBGL_lose_context')?.loseContext();
    if (pede === 'sim' || pede !== 'nao' && (!g || /basic render|swiftshader|llvmpipe|softpipe|software/i.test(placa))) setTimeout(alivia, 0); else if (pede !== 'nao' && !parado) { let n = 0, ini = 0, ruins = 0; const olha = t => { if (leve) return; if (document.hidden) { ini = 0; } else if (!ini) { ini = t; n = 0; } else if (++n && t - ini > 2000) { ruins = n / (t - ini) * 1000 < 30 ? ruins + 1 : 0; ini = 0; if (ruins >= 2) return alivia(); } requestAnimationFrame(olha); }; setTimeout(() => requestAnimationFrame(olha), 3500); } }

  /* ---- brasas subindo na capa ---- */
  if (!parado) {
    const c = $('#brasas'), g = c.getContext('2d'); let on = true, L = 0, A = 0; const mede = () => { L = c.width = c.clientWidth; A = c.height = c.clientHeight; }; addEventListener('resize', mede); mede(); perto(c, v => { on = v; if (v) mede(); });
    const nasce = (p = {}, y) => Object.assign(p, { x: Math.random(), y: y ?? 1.04, v: .035 + Math.random() * .09, t: .8 + Math.random() * 2.1, f: Math.random() * 9, z: Math.random() }), P = Array.from({ length: movel ? 26 : 54 }, () => nasce({}, Math.random()));
    quadros.add((dt, t) => { if (leve) { if (L) { g.clearRect(0, 0, L, A); L = 0; c.hidden = true; } return; } if (!on || !naInicio() || !L) return; g.clearRect(0, 0, L, A); g.globalCompositeOperation = 'lighter'; for (const p of P) { p.y -= p.v * dt; p.x += Math.sin(t * .8 + p.f) * .014 * dt; if (p.y < -.03) nasce(p); const x = p.x * L - mouse.sx * 26 * p.z, y = p.y * A, a = Math.min(1, (1.04 - p.y) * 5) * Math.min(1, p.y * 2.4) * (.55 + .45 * Math.sin(t * 3 + p.f * 3)), r = p.t * (1 + p.z); g.fillStyle = `rgba(255,70,30,${a * .16})`; g.beginPath(); g.arc(x, y, r * 4, 0, 7); g.fill(); g.fillStyle = `rgba(255,${150 + p.z * 70 | 0},100,${a})`; g.beginPath(); g.ellipse(x, y, r * .55, r, Math.sin(t + p.f) * .7, 0, 7); g.fill(); } });
  }

  /* ---- a serpente e as cartas voando (serpente.js) ---- */
  let naCapa = true; perto($('.capa'), v => { naCapa = v; }, '0px'); addEventListener('aba', () => requestAnimationFrame(() => Serpente.mede()));
  if (parado) { Serpente.fluxo = .62; const quadro = () => { Serpente.mede(); Serpente.desenha(1); }; Serpente.pronta?.then(() => { quadro(); setTimeout(quadro, 1500); setTimeout(quadro, 4000); }); addEventListener('resize', quadro); }
  else quadros.add((dt, t) => { if (!naCapa || !naInicio()) return; Serpente.passo(dt, mouse); Serpente.desenha(t); });

  /* ---- pacotes em 3D: tocar abre um de demonstração ---- */
  const palco = $('#vitrines'), P3 = App.pacote3d, vagas = PACOTES.filter(p => !p.exclusivo).slice(0, 3).map((p, i) => {
    const v = cria('div', 'vitrine', palco), b = cria('button', 'lugar', v), saiu = cria('div', 'saiu', v), s = [P3.p, P3.p2, P3.p3][i]; b.type = 'button'; b.setAttribute('aria-label', 'Abrir um ' + p.nome + ' de demonstração'); cria('h3', '', v).textContent = p.nome; const pagas = p.cartasPorPacote - (p.brinde || 0); cria('p', '', v).textContent = p.brinde ? `${pagas} cartas + ${p.brinde} de brinde` : `${pagas} cartas`; if (p.banners) cria('p', '', v).textContent = `e ${p.banners} ${p.banners > 1 ? 'banners' : 'banner'}`; const c = cria('p', 'custa', v); c.innerHTML = '<svg aria-hidden="true"><use href="#cristal"/></svg>' + num(p.preco);
    return { p, v, b, saiu, s: s || {}, i, sobre: 0, quer: 0, giro: 0, ocupada: false, some: 0 };
  });
  const semGl = !$('#pacote').getContext('webgl'); if (semGl) palco.classList.add('sem3d'); let vePac = false;
  App.area3d = () => [palco.clientWidth || 1, palco.clientHeight || 1];
  const poePac = (dt, t) => { if (parado) t = 1; const vis = vePac && naInicio(); for (const q of vagas) { const s = q.s, b = q.b; s.visivel = vis && !q.fora; if (!vis) continue; q.sobre = mix(q.sobre, q.quer, Math.min(1, dt * 6)); s.variante = q.p.variante; s.x = q.v.offsetLeft + b.offsetLeft + b.offsetWidth / 2; s.y = q.v.offsetTop + b.offsetTop + b.offsetHeight / 2 + Math.sin(t * 1.1 + q.i * 2) * 6; s.alt = b.offsetHeight * (.9 + q.sobre * .07); s.ry = Math.sin(t * .75 + q.i * 1.7) * .5 * (1 - q.sobre) + (q.mx || 0) * .8 * q.sobre; s.rx = -.05 + Math.sin(t * .6 + q.i) * .07 - (q.my || 0) * .45 * q.sobre; s.rz = q.treme ? Math.sin(t * 60) * .05 * q.treme : Math.sin(t * .5 + q.i * 3) * .03; s.luzX = mouse.sx; s.luzY = mouse.sy; } };
  const sorteia = p => { const l = Object.values(RAR).filter(r => CARTAS.some(c => c.raridade === r.id) && (!p.garantia || p.garantia.includes(r.id))); let x = Math.random() * l.reduce((s, r) => s + r.peso, 0); const r = l.find(r => (x -= r.peso) < 0) || l[0], c = CARTAS.filter(c => c.raridade === r.id); return c[Math.random() * c.length | 0]; };
  const fecha = async q => { if (!q.aberta || q.ocupada) return; q.ocupada = true; q.saiu.classList.remove('on'); await animar(.35, () => { }); q.saiu.replaceChildren(); q.aberta = false; const s = q.s; Object.assign(s, { rasgo: 0, voa: 0, luz: 0, brilho: 0 }); q.fora = false; await animar(.8, k => { s.some = 1 - k; }, E.sai); s.some = 0; q.v.classList.remove('foi'); q.ocupada = false; };
  const abre = async q => {
    if (q.ocupada || q.aberta) return; q.ocupada = true; for (const o of vagas) if (o !== q) fecha(o); const c = sorteia(q.p), s = q.s; q.v.classList.add('foi'); q.saiu.replaceChildren(); const m = cria('button', '', q.saiu), g = cria('span', 'giro', m), f = cria('span', 'frente', g), v = cria('span', 'costas', g), im = cria('img', '', v); m.type = 'button'; m.setAttribute('aria-label', `Saiu ${c.nome}, ${RAR[c.raridade].nome}. Ver de perto`); im.src = J + 'img/verso.webp'; im.alt = ''; App.corDe(q.saiu, RAR[c.raridade]); monta(c, f, true); for (const i of $$('img', f)) i.loading = 'eager'; cria('b', 'rara', q.saiu).textContent = RAR[c.raridade].nome; m.onclick = () => mostra(c);
    if (!parado && !semGl) { await animar(.55, k => { q.treme = k; s.brilho = k * .8; }); await animar(.45, k => { s.rasgo = k; s.luz = k * .8; q.treme = 1 - k; }, E.linear); animar(.5, k => { s.voa = k; }); await animar(.35, k => { s.luz = .8 + k * .4; }); q.saiu.classList.add('on'); await animar(.7, k => { s.some = k; }, E.linear); q.fora = true; } else { q.fora = true; q.saiu.classList.add('on'); }
    q.aberta = true; q.ocupada = false; m.focus({ preventScroll: true }); clearTimeout(q.volta); q.volta = setTimeout(function espera() { if ($('#d-carta').open) q.volta = setTimeout(espera, 3000); else fecha(q); }, 9000);
  };
  for (const q of vagas) { q.b.onclick = () => abre(q); q.b.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = q.b.getBoundingClientRect(); q.quer = 1; q.mx = (e.clientX - r.left) / r.width * 2 - 1; q.my = (e.clientY - r.top) / r.height * 2 - 1; }); q.b.addEventListener('pointerleave', () => { q.quer = 0; }); }
  let carregou = false; perto(palco, v => { vePac = v; }, '0px'); perto(palco, async v => { if (v && !carregou && !semGl) { carregou = true; const p = PACOTES[0]; quadros.add(poePac); try { await P3.carregar({ arte: J + p.arte, relevo: J + p.relevo }); const des = [...quadros].pop(); quadros.delete(des); let nq = 0; quadros.add((dt, t) => { if (leve && !vagas.some(q => q.ocupada || q.quer || q.sobre > .03) && ++nq % 4) return; if (vePac || nq % 30 === 0) des(dt, t); }); } catch (e) { console.warn(e); palco.classList.add('sem3d'); } } }, '400px'); new ResizeObserver(() => { if (carregou) P3.mede(); }).observe(palco); if (semGl) for (const q of vagas) q.b.style.backgroundImage = `url(${J}${q.p.arte})`;

  /* ---- vídeos: tocam sozinhos, sem som, só quando estão na tela ---- */
  const VID = ['#v-elias', '#v-luta'].map(s => { const v = $(s), o = { v, on: false }; perto(v, x => { o.on = x; toca(o); }, '0px'); return o; }), toca = o => { if (o.on && naInicio() && !parado) o.v.play().catch(() => { o.v.controls = true; }); else o.v.pause(); }; addEventListener('aba', () => VID.forEach(toca)); if (parado) for (const o of VID) o.v.controls = true;
  const som = $('#som-elias'); som.onclick = () => { const v = VID[0].v; v.muted = !v.muted; if (!v.muted) { v.currentTime = 0; v.play().catch(() => { }); } som.textContent = v.muted ? 'Ligar o som' : 'Desligar o som'; som.setAttribute('aria-pressed', !v.muted); };

  /* ---- banners do perfil, os mesmos do jogo ---- */
  const VER = ['nero', 'loki', 'elias', 'eclipse', 'fenix', 'galaxia', 'cerejeira', 'aurora'].filter(id => BANNERS.some(b => b.id === id)), lista = $('#mostra-banners'), ficha = $('.ficha'); let qual = -1, troca = 0, veB = false, mexeu = false;
  const usa = i => { qual = i; const caixa = $('#b-vivo'), velho = [...caixa.children], n = cria('div', '', caixa), b = App.banners.poe(n, VER[i], true), r = RAR[b.raridade]; App.corDe(ficha, r); $('#b-nome').textContent = b.nome; $('#b-rar').textContent = 'Banner ' + ({ epica: 'épico', lendaria: 'lendário' }[b.raridade] || r.nome.toLowerCase()); for (const v of velho) { v.style.zIndex = 1; v.classList.add('vai'); setTimeout(() => v.remove(), 600); } [...lista.children].forEach((x, k) => x.setAttribute('aria-pressed', k === i)); troca = App.agora; };
  VER.forEach((id, i) => { const b = App.banners.info(id), e = cria('button', '', lista), im = cria('img', '', e); e.type = 'button'; e.setAttribute('aria-label', b.nome); im.src = `${J}img/banners/${id}.webp`; im.alt = ''; im.loading = 'lazy'; App.corDe(e, RAR[b.raridade]); e.onclick = () => { mexeu = true; usa(i); }; });
  perto(ficha, v => { veB = v; if (v && qual < 0) usa(0); }, '200px'); if (!parado) quadros.add((dt, t) => { if (veB && naInicio() && !mexeu && t - troca > 6) usa((qual + 1) % VER.length); });

  /* ---- inclinar em 3D com o mouse, com reflexo ---- */
  if (!parado && matchMedia('(hover:hover)').matches) {
    const inclina = (e, el, area, f) => { const r = area.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%'); el.style.transform = `perspective(900px) rotateY(${(x - .5) * f * 2}deg) rotateX(${(.5 - y) * f * 2}deg)`; el.classList.add('inclinada'); }, larga = el => { el.style.transform = ''; el.classList.remove('inclinada'); };
    for (const el of [...$$('[data-inclina]'), ...$$('.ap')]) { const area = el.parentElement.classList.contains('vira') ? el.parentElement : el; area.addEventListener('pointermove', e => inclina(e, el, area, +el.dataset.inclina || 4)); area.addEventListener('pointerleave', () => larga(el)); }
    let ult = null; const grade = $('#grade'); grade.addEventListener('pointermove', e => { const b = e.target.closest('button'), c = b && $('.carta', b); if (ult && ult !== c) larga(ult); ult = c; if (c) inclina(e, c, b, 13); }); grade.addEventListener('pointerleave', () => { if (ult) larga(ult); ult = null; });
    const pc = $('.d-carta'); pc.addEventListener('pointermove', e => { const c = pc.firstChild, r = pc.getBoundingClientRect(); if (!c) return; c.classList.add('inclinada'); c.style.setProperty('--mx', (e.clientX - r.left) / r.width * 100 + '%'); c.style.setProperty('--my', (e.clientY - r.top) / r.height * 100 + '%'); }); pc.addEventListener('pointerleave', () => pc.firstChild?.classList.remove('inclinada'));
  }

  /* ---- as partes chegam quando aparecem na tela ---- */
  if (!parado) { const o = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { e.target.classList.add('viu'); o.unobserve(e.target); } }, { rootMargin: '0px 0px -12% 0px' }); for (const e of $$('.sobe,.vira,#odds,.vitrine,.ap,#telas figure,.qr,#ofertas button')) o.observe(e); }
}
