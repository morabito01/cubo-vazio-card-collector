/* CARTA EXCLUSIVA: moldura viva (fendas de luz e lascas de obsidiana que se soltam) e o efeito de revelação dela */
{
  const { sorte } = App, TAU = Math.PI * 2, frente = App.frente;
  /* lascas pretas com fio de luz, desenhadas em volta da própria moldura: acompanham o giro da carta */
  const lascas = fr => {
    const t = App.cria('canvas', 'lascas', fr), g = t.getContext('2d'), n = App.movel ? 14 : 30, L = App.movel ? 420 : 640, A = Math.round(L * 1.4), l = []; t.width = L * 1.36; t.height = A * 1.26; const ox = L * .18, oy = A * .13;
    const nasce = (q, k0 = 0) => { const v = Math.random(), lado = v < .34 ? 0 : v < .68 ? 1 : v < .86 ? 2 : 3, p = Math.random(), x = lado === 0 ? .02 : lado === 1 ? .98 : p, y = lado === 2 ? .01 : lado === 3 ? .99 : p, nx = [-1, 1, 0, 0][lado], ny = [0, 0, -1, 1][lado]; return Object.assign(q, { x: ox + x * L, y: oy + y * A, vx: (nx * sorte(8, 34) + sorte(-5, 5)) * L / 640, vy: (ny * sorte(6, 20) - sorte(4, 18)) * L / 640, a: sorte(TAU), va: sorte(-.9, .9), b: sorte(TAU), vb: sorte(.6, 2.2), s: sorte(7, 22) * L / 640, c: sorte(1.5, 2.7), k: k0, vida: sorte(3, 6.5) }); };
    for (let i = 0; i < n; i++) l.push(nasce({}, Math.random()));
    const quadro = dt => {
      if (!t.isConnected) { App.quadros.delete(quadro); return; } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, t.width, t.height);
      for (const q of l) {
        q.k += dt / q.vida; if (q.k >= 1) nasce(q); q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; q.b += q.vb * dt; const f = Math.min(1, q.k * 6) * Math.min(1, (1 - q.k) * 2.2), w = q.s * .5 * (.35 + .65 * Math.abs(Math.cos(q.b))), h = q.s * q.c, br = Math.max(0, Math.cos(q.b * 2 + q.a)) ** 6;
        g.setTransform(Math.cos(q.a), Math.sin(q.a), -Math.sin(q.a), Math.cos(q.a), q.x, q.y); g.globalAlpha = f;
        g.fillStyle = '#050507'; g.beginPath(); g.moveTo(0, -h); g.lineTo(w, -h * .1); g.lineTo(w * .25, h * .62); g.lineTo(-w, h * .1); g.closePath(); g.fill();
        g.fillStyle = `rgba(${190 + 40 * Math.sin(q.b)},${205 + 20 * Math.sin(q.b + 2)},255,${.10 + .85 * br})`; g.beginPath(); g.moveTo(0, -h); g.lineTo(w, -h * .1); g.lineTo(w * .12, 0); g.closePath(); g.fill();
        g.strokeStyle = '#dfe8ff'; g.globalAlpha = f * (.7 + .3 * br); g.lineWidth = Math.max(.7, L / 640); g.beginPath(); g.moveTo(-w, h * .1); g.lineTo(0, -h); g.lineTo(w, -h * .1); g.stroke();
      }
    };
    quadro(0); App.quadros.add(quadro);
  };
  App.frente = (carta, pai, brilho, mini) => {
    const fr = frente(carta, pai, brilho, mini); if (carta.raridade !== 'exclusiva' || carta.moldura === 'propria') return fr; fr.classList.add('exclusiva');
    if (!mini) { const z = App.cria('img', 'fendas', fr); z.src = 'img/molduras/exclusiva-luz.webp'; z.alt = ''; z.draggable = false; fr.querySelector('.moldura').after(z); if (!App.reduz.matches) lascas(fr); } return fr;
  };
  const claro = ['#ffffff', '#dfe8ff', '#aebfe8'], prisma = ['#ffffff', '#dfe8ff', '#c9b8ff', '#a8f0ff', '#ffd0ea'], espera = (c, dt, ch, cada) => { c[ch] = (c[ch] || 0) + dt; let n = 0; while (c[ch] > cada) { c[ch] -= cada; n++; } return n; };
  App.efeitos.registrar('exclusiva', {
    sons: ['vidro-quebra', 'epica-carga', 'vidro-trinca'],
    /* eclipse: um anel fino de luz branca em volta do preto, com raios que respiram */
    aura: `float ra=pow(N(dir*17.+t*.22)*N(dir*39.-t*.17)*2.5,2.6);float pu=.86+.14*sin(t*1.5);float an=exp(-pow((d-.10)/.030,2.));vec3 pr=vec3(.80,.86,1.)*(.90+.10*cos(6.2832*(dir.x*.5+dir.y*.4+t*.05+vec3(0.,.33,.67))));
      return vec3(.86,.92,1.)*(exp(-d*16.)*.95*pu+an*.16)+pr*(ra*exp(-d*.95)*(.72+k*1.6)+exp(-d*2.6)*.16*pu);`,
    forca: 1.1, escuro: .93, brilho: 3.2,
    /* tudo escurece, as lascas voam para dentro e se encaixam na moldura */
    async carga(c) {
      const el = c.el.style, e0 = c.F.escuro, R = c.ret; let tr = 0; await App.animar(2.1, (e, k) => {
        c.F.escuro = App.mistura(e0, 1, Math.min(1, k * 2)); c.F.forca = k ** 3 * .9; c.F.carga = k * k; const a = Math.max(0, k - .4) ** 2 * 22 * c.u; el.setProperty('--tx', sorte(-a, a) + 'px'); el.setProperty('--ty', sorte(-a, a) + 'px'); el.setProperty('--zoom', 1 - .06 * k);
        c.P.solta(k < .82 ? 3 : 0, () => { const an = sorte(TAU), d = sorte(420, 900) * c.u; return { x: R.x + Math.cos(an) * d, y: R.y + Math.sin(an) * d, vx: -Math.sin(an) * 180 * c.u, vy: Math.cos(an) * 180 * c.u, puxa: R, forca: 1500 * c.u, vida: 1.1, tam: sorte(5, 15) * c.u, tipo: 'caco', gr: sorte(-8, 8), cor: claro[Math.random() * 3 | 0], alfa: .75 }; });
        if (k > .45 + tr * .17 && tr < 3) { tr++; App.fx('vidro-trinca', .5 + tr * .12, sorte(.9, 1.3)); App.tremer(4 + tr * 4, .2); c.P.anel({ ret: R, de: 150 * c.u, ate: 0, vida: .45, cor: '#dfe8ff', larg: 7 * c.u }); }
      }, App.E.linear);
      await App.animar(.22, e => { c.F.forca = .9 * (1 - e); c.F.escuro = 1; }); el.setProperty('--tx', '0px'); el.setProperty('--ty', '0px');
    },
    giro: { dur: 2, voltas: 2 },
    impacto(c) {
      const R = c.ret, u = c.u; c.clarao([.95, 1.02, 1.2], .9); c.tremer(26, 1.1); App.fx('pacote-explode', .8, .8); c.F.forca = 2.2;
      c.P.anel({ x: R.x, y: R.y, de: 20, ate: 1100 * u, vida: 1.2, cor: '#dfe8ff', larg: 46 * u }); c.P.anel({ x: R.x, y: R.y, ate: 700 * u, vida: 1.5, cor: '#ffffff', larg: 8 * u, t: -.12 }); c.P.anel({ ret: R, ate: 240 * u, vida: 1.5, cor: '#c9b8ff', larg: 14 * u, t: -.25 });
      c.P.solta(210, i => { const an = sorte(TAU), v = sorte(200, 1450) * u, p = c.P.contorno(R, Math.random(), 2); return { x: p.x, y: p.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, ar: 2, g: 90 * u, vida: sorte(1, 2.8), tam: i % 3 ? sorte(4, 17) * u : sorte(1.3, 3) * u, tipo: i % 3 ? 'caco' : 'faisca', gr: sorte(-9, 9), cor: prisma[i % 5] }; });
      for (let i = 0; i < 8; i++) c.P.solta(1, () => { const p = c.P.contorno(R, i / 8, 0); return { x: p.x, y: p.y, tipo: 'estrela', tam: sorte(90, 190) * u, vida: 1, cor: '#ffffff' }; });
      App.animar(1.6, e => { c.F.forca = 2.2 - 1.1 * e; c.F.escuro = 1 - .07 * e; });
    },
    continuo(c, dt) {
      for (let n = espera(c, dt, 'a', .06); n--;) c.P.solta(1, () => { const p = c.P.contorno(c.ret, Math.random(), sorte(2, 40) * c.u); return { x: p.x, y: p.y, vx: p.nx * sorte(6, 46) * c.u, vy: p.ny * sorte(6, 36) * c.u - sorte(4, 26) * c.u, onda: 14 * c.u, vida: sorte(1.4, 3.2), tam: sorte(1.4, 4.2) * c.u, cor: prisma[Math.random() * 5 | 0], alfa: .8 }; });
      for (let n = espera(c, dt, 'b', .32); n--;) c.P.solta(1, () => { const p = c.P.contorno(c.ret, Math.random(), sorte(10, 70) * c.u); return { x: p.x, y: p.y, vx: p.nx * sorte(10, 40) * c.u, vy: p.ny * sorte(10, 40) * c.u, vida: sorte(1.6, 3), tam: sorte(3, 9) * c.u, tipo: 'caco', gr: sorte(-2, 2), cor: claro[Math.random() * 3 | 0], alfa: .6 }; });
      for (let n = espera(c, dt, 's', .55); n--;) c.P.solta(1, () => { const p = c.P.contorno(c.ret, Math.random(), sorte(-8, 4) * c.u); return { x: p.x, y: p.y, tipo: 'estrela', tam: sorte(22, 62) * c.u, vida: sorte(.5, .9), cor: '#ffffff' }; });
    }
  });
}
