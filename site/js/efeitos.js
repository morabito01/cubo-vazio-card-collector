/* EFEITOS DE REVELAÇÃO: um por raridade, cada um com comportamento próprio.
   A entrada e a virada são iguais para todas as cartas; estes efeitos só começam com a carta aberta, para ser surpresa.
   App.efeitos.registrar(nome, {
     aura      GLSL: recebe d (distância até a moldura), q (posição), dir (direção), r (raio), t (tempo), k (carga 0..1) e devolve vec3
     carga     tensão com a carta já virada, antes do impacto (async)
     giro      duração, voltas extras da carta no impacto e salto
     cinematica (opcional) substitui a virada comum: recebe (ctx, api) e precisa chamar api.mostraFrente()
     impacto   o instante em que a arte aparece
     continuo  o que fica acontecendo em volta da carta
     brilho    segundos por passada do brilho metálico na borda (0 = sem) })
   ctx = { ret, el, cor, clara, escura, u (escala), P (partículas), F (cenário), tremer, clarao } */
App.efeitos = (() => {
  const { sorte } = App, TAU = Math.PI * 2, reg = {};
  const registrar = (nome, def) => { def.indice = App.fundo.novaAura ? App.fundo.novaAura(def.aura) : 0; reg[nome] = def; };
  const espera = (c, dt, chave, cada) => { c[chave] = (c[chave] || 0) + dt; let n = 0; while (c[chave] > cada) { c[chave] -= cada; n++; } return n; };

  const cinzaS = '#d9c8d2';
  /* COMUM: poeira e uma luz calma. Nada explode. */
  registrar('comum', {
    sons: ['comum'],
    aura: 'return vec3(.72,.76,.82)*(exp(-d*2.6)*.42+exp(-d*9.)*.35)*(.92+.08*sin(t*1.2));',
    forca: .75, escuro: .62, brilho: 0,
    carga: async () => { },
    giro: { dur: .5, voltas: 0 },
    impacto(c) {
      c.P.solta(26, () => { const p = c.P.contorno(c.ret, Math.random(), 2); return { x: p.x, y: p.y, vx: p.nx * sorte(8, 46) * c.u, vy: p.ny * sorte(8, 40) * c.u - 6, ar: .9, g: 7, vida: sorte(1.4, 2.8), tam: sorte(1.6, 3.6) * c.u, cor: c.cor, alfa: .75 }; });
    },
    continuo(c, dt) { for (let n = espera(c, dt, 'a', .34); n--;) c.P.solta(1, () => { const p = c.P.contorno(c.ret, Math.random(), sorte(4, 46) * c.u); return { x: p.x, y: p.y, vx: sorte(-6, 6), vy: sorte(4, 14), onda: 6, vida: sorte(2.4, 4), tam: sorte(1.2, 2.6) * c.u, cor: c.cor, alfa: .5 }; }); }
  });

  /* INCOMUM: energia viva que sobe como trepadeira pela moldura, com esporos flutuando. */
  const cipo = (c, dt, vel, alfa) => { c.f = (c.f || 0) + dt * vel; for (let i = 0; i < 3; i++)for (let j = 0; j < 2; j++) { const s = c.f - j * dt * vel * .5 + i / 3, o = (5 + Math.sin(s * 46 + i * 2) * 11) * c.u, p = c.P.contorno(c.ret, s, o); c.P.solta(1, () => ({ x: p.x, y: p.y, vx: p.nx * 6, vy: p.ny * 6 - 9, vida: 1.05, tam: 6.5 * c.u, cor: j ? c.clara : c.cor, alfa: alfa * (j ? .5 : .8) })); } };
  registrar('incomum', {
    sons: ['incomum'],
    aura: `float n=fbm(vec2(q.x*3.+sin(q.y*1.6+t)*.35,q.y*2.1+t*2.2)*1.7);float l=exp(-d*(3.8-2.9*n));l*=smoothstep(.22,.75,n+.22*exp(-d*3.));
      return vec3(.06,.95,.14)*l*1.25+vec3(.55,1.,.40)*exp(-d*11.)*.6;`,
    forca: 1, escuro: .68, brilho: 0,
    async carga(c) { await App.animar(.45, (e, k) => { c.F.carga = k; c.el.style.setProperty('--rz', Math.sin(k * 9) * 2.4 * (1 - k * .3) + 'deg'); if (k < 1) cipo(c, .016, 1.1, .7); }); c.el.style.setProperty('--rz', '0deg'); },
    giro: { dur: 1, voltas: 0, salto: 34 },
    impacto(c) {
      c.clarao([.02, .20, .03], .5); const R = c.ret;
      for (let k = 0; k < 90; k++) c.P.solta(1, () => { const h = k / 90, l = k % 2 ? 1 : -1; return { x: R.x + l * (R.l + sorte(2, 16) * c.u), y: R.y + R.a - h * R.a * 2, vx: l * sorte(10, 80) * c.u, vy: -sorte(30, 130) * c.u, ar: 1.3, g: -14, onda: 26 * c.u, vida: sorte(1.2, 2.6), tam: sorte(3, 7) * c.u, tipo: k % 3 ? 'ponto' : 'folha', gr: sorte(-4, 4), cor: k % 4 ? c.cor : c.clara, t: 0, alfa: .95 }; });
      c.P.anel({ x: R.x, y: R.y + R.a, de: R.l * .6, ate: R.l * 2 + 150 * c.u, achata: .26, larg: 16 * c.u, vida: .95, cor: c.cor });
    },
    continuo(c, dt) { cipo(c, dt, .13, .42); for (let n = espera(c, dt, 'a', .10); n--;) c.P.solta(1, () => { const l = Math.random() < .5 ? 1 : -1; return { x: c.ret.x + l * (c.ret.l + sorte(4, 90) * c.u), y: c.ret.y + sorte(-.4, 1) * c.ret.a, vy: -sorte(18, 48) * c.u, onda: 22 * c.u, vida: sorte(2, 3.6), tam: sorte(2, 4.6) * c.u, cor: Math.random() < .3 ? c.clara : c.cor, alfa: .8 }; }); }
  });

  /* RARA (pronta para quando houver cartas): gelo que cristaliza e estilhaça devagar. */
  registrar('rara', {
    sons: ['rara'],
    aura: 'float n=N(floor(dir*9.)*3.+7.);float e=exp(-d*(1.5+3.*n));return vec3(.10,.42,1.)*e*(.7+.3*sin(t*1.6+n*6.))+vec3(.7,.9,1.)*exp(-d*12.)*.7;',
    forca: 1, escuro: .6, brilho: 6,
    async carga(c) { await App.animar(.6, (e, k) => { c.F.carga = k; if (Math.random() < .5) c.P.solta(1, () => { const p = c.P.contorno(c.ret, Math.random(), 6); return { ...p, tipo: 'estrela', tam: sorte(14, 34) * c.u, vida: .5, cor: c.clara }; }); }); },
    giro: { dur: .9, voltas: 0, salto: 20 },
    impacto(c) { c.clarao([.04, .12, .30], .5); c.P.solta(70, () => { const p = c.P.contorno(c.ret, Math.random(), 4); return { x: p.x, y: p.y, vx: p.nx * sorte(60, 330) * c.u, vy: p.ny * sorte(60, 330) * c.u, ar: 3.4, vida: sorte(1.2, 2.4), tam: sorte(4, 11) * c.u, tipo: 'caco', gr: sorte(-2, 2), cor: Math.random() < .4 ? c.clara : c.cor }; }); c.P.anel({ ret: c.ret, ate: 120 * c.u, vida: .8, cor: c.cor, larg: 12 * c.u }); },
    continuo(c, dt) { for (let n = espera(c, dt, 'a', .22); n--;) c.P.solta(1, () => { const p = c.P.contorno(c.ret, Math.random(), sorte(4, 60) * c.u); return { x: p.x, y: p.y, vy: 10, tipo: Math.random() < .4 ? 'estrela' : 'caco', gr: 1, tam: sorte(4, 14) * c.u, vida: sorte(1, 2), cor: c.clara, alfa: .7 }; }); }
  });

  /* ÉPICA: implosão, relâmpagos circulando a moldura e explosão de energia. */
  const relampago = (c, s, comp, amp, larg = 1.5) => { const n = 9, pts = []; for (let i = 0; i <= n; i++) { const p = c.P.contorno(c.ret, s + comp * i / n, sorte(-2, amp) * c.u); pts.push(p); } c.P.raio({ pts, cor: c.cor, larg: larg * c.u, vida: sorte(.07, .15) }); };
  registrar('epica', {
    sons: ['epica', 'epica-carga'],
    aura: `float p=.72+.28*sin(t*3.1);float n=N(dir*13.+vec2(t*1.7,-t*1.1))*.6+N(dir*31.-t*2.6)*.4;float v=pow(1.-abs(2.*n-1.),9.);
      return vec3(.50,.09,1.)*(exp(-d*(2.5-p*.9))*1.05*p+v*exp(-d*1.5)*(.42+k*1.3))+vec3(.93,.75,1.)*(exp(-d*13.)*.65*p+v*exp(-d*3.6)*.55);`,
    forca: 1.15, escuro: .74, brilho: 5.5,
    async carga(c) {
      const e0 = c.F.escuro; await App.animar(1.15, (e, k) => {
        c.F.forca = k * 1.55; c.F.carga = k; c.F.escuro = App.mistura(e0, .96, k); const a = k * k * 7 * c.u; c.el.style.setProperty('--tx', sorte(-a, a) + 'px'); c.el.style.setProperty('--ty', sorte(-a, a) + 'px'); c.el.style.setProperty('--zoom', 1 - k * .07);
        c.P.solta(3, () => { const an = sorte(TAU), d = sorte(260, 520) * c.u; return { x: c.ret.x + Math.cos(an) * d, y: c.ret.y + Math.sin(an) * d, vx: -Math.sin(an) * 210 * c.u, vy: Math.cos(an) * 210 * c.u, puxa: c.ret, forca: 1500 * c.u, vida: .85, tam: sorte(3, 6.5) * c.u, cor: Math.random() < .3 ? c.clara : c.cor }; });
        if (Math.random() < .25 + k * .6) relampago(c, Math.random(), sorte(.06, .16), 10 + k * 26);
      }, App.E.linear);
      c.el.style.setProperty('--tx', '0px'); c.el.style.setProperty('--ty', '0px');
    },
    giro: { dur: 1.35, voltas: 1 },
    impacto(c) {
      const R = c.ret; c.clarao([.52, .20, .95], .75); c.tremer(13, .6); App.animar(1, e => { c.F.escuro = .96 - .22 * e; });
      c.P.solta(130, i => { const p = c.P.contorno(R, Math.random(), 4), an = Math.atan2(p.y - R.y, p.x - R.x) + sorte(-.35, .35), v = sorte(150, 980) * c.u; return { x: p.x, y: p.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, ar: 2.6, vida: sorte(.7, 1.9), tam: sorte(3, 13) * c.u, tipo: i % 3 ? 'caco' : 'faisca', ...(i % 3 ? {} : { tam: 2.2 * c.u }), gr: sorte(-9, 9), cor: i % 4 ? c.cor : c.clara }; });
      c.P.anel({ ret: R, de: 0, ate: 330 * c.u, vida: .8, cor: c.cor, larg: 34 * c.u }); c.P.anel({ ret: R, de: 0, ate: 170 * c.u, vida: 1.1, cor: c.clara, larg: 9 * c.u, t: -.1 });
      for (let i = 0; i < 11; i++) { const an = i / 11 * TAU + sorte(-.2, .2), a = c.P.contorno(R, i / 11, 4), l = sorte(170, 360) * c.u; c.P.raio({ pts: c.P.quebrado(a, { x: R.x + (a.x - R.x) + Math.cos(an) * l, y: a.y + Math.sin(an) * l }, 24 * c.u, 8), cor: c.cor, larg: 2.2 * c.u, vida: sorte(.18, .34) }); }
    },
    continuo(c, dt) {
      c.f = (c.f || 0) + dt * .24; for (let n = espera(c, dt, 'b', .05); n--;) { relampago(c, c.f, .13, 13, 1.25); relampago(c, c.f + .5, .13, 13, 1.25); if (Math.random() < .10) relampago(c, Math.random(), .1, 34, 1.7); }
      for (let n = espera(c, dt, 'a', .09); n--;) c.P.solta(1, () => { const p = c.P.contorno(c.ret, Math.random(), sorte(2, 26) * c.u); return { x: p.x, y: p.y, vx: p.nx * sorte(10, 60) * c.u, vy: p.ny * sorte(10, 60) * c.u, ar: 1, vida: sorte(.8, 1.8), tam: sorte(2, 7) * c.u, tipo: Math.random() < .35 ? 'caco' : 'ponto', gr: sorte(-3, 3), cor: Math.random() < .3 ? c.clara : c.cor, alfa: .85 }; });
    }
  });

  /* LENDÁRIA: o mundo apaga, a luz vaza por trás da carta e tudo explode em ouro. */
  const ouro = ['#ffb81f', '#ffe08a', '#fff3c4', '#ff9d0a'];
  registrar('lendaria', {
    sons: ['lendaria', 'lendaria-carga'],
    aura: `float a1=N(dir*10.+vec2(t*.34,t*.21)),a2=N(dir*25.-vec2(t*.42,-t*.3)+50.);float ra=pow(a1*a2*2.5,2.1);float pu=.88+.12*sin(t*2.3);
      vec3 o=vec3(1.,.60,.11),b=vec3(1.,.90,.62);return o*(ra*exp(-d*.40)*(.85+k*1.5)+exp(-d*1.5)*.85*pu+.10*exp(-d*.35))+b*(exp(-d*8.)*.95*pu+ra*exp(-d*1.5)*.75);`,
    forca: 1.12, escuro: .72, brilho: 2.8,
    async carga(c) {
      const el = c.el.style, e0 = c.F.escuro;
      await App.animar(2.3, (e, k) => {
        c.F.escuro = App.mistura(e0, 1, Math.min(1, k * 2.4)); c.F.forca = k * k * 1.9; c.F.carga = k * k; const a = Math.max(0, k - .45) ** 2 * 26 * c.u; el.setProperty('--tx', sorte(-a, a) + 'px'); el.setProperty('--ty', sorte(-a, a) - k * 16 * c.u + 'px'); el.setProperty('--zoom', 1 + k * .10);
        c.P.solta(k < .8 ? 2 : 0, () => { const an = sorte(TAU), d = sorte(300, 700) * c.u; return { x: c.ret.x + Math.cos(an) * d, y: c.ret.y + Math.sin(an) * d, puxa: c.ret, forca: 760 * c.u, vida: 1.5, tam: sorte(2, 6) * c.u, cor: ouro[Math.random() * 4 | 0] }; });
        if (Math.random() < k * .30) c.P.solta(1, () => { const p = c.P.contorno(c.ret, Math.random(), 0); return { x: p.x, y: p.y, tipo: 'estrela', tam: sorte(26, 80) * c.u * k, vida: .4, cor: '#fff3c4' }; });
      }, App.E.linear);
      await App.animar(.16, e => { c.F.forca = 1.8 * (1 - e); c.F.escuro = 1; });
      el.setProperty('--tx', '0px'); el.setProperty('--ty', '0px');
    },
    giro: { dur: 2.2, voltas: 2 },
    impacto(c) {
      const R = c.ret, u = c.u; c.clarao([1.25, 1.02, .60], 1.25); c.tremer(26, 1.15); c.F.forca = 2.6;
      c.P.anel({ x: R.x, y: R.y, de: 20, ate: 1100 * u, vida: 1.25, cor: '#ffb81f', larg: 60 * u }); c.P.anel({ x: R.x, y: R.y, de: 0, ate: 720 * u, vida: 1.5, cor: '#fff3c4', larg: 16 * u, t: -.14 }); c.P.anel({ ret: R, de: 0, ate: 260 * u, vida: 1.6, cor: '#ffe08a', larg: 20 * u, t: -.3 });
      c.P.solta(230, i => { const an = sorte(TAU), v = sorte(260, 1500) * u, p = c.P.contorno(R, Math.random(), 2); return { x: p.x, y: p.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 160 * u, ar: 1.7, g: 520 * u, vida: sorte(1, 2.6), tam: sorte(1.3, 3.2) * u, tipo: 'faisca', cor: ouro[i % 4] }; });
      c.P.solta(120, i => ({ x: R.x + sorte(-1, 1) * innerWidth * .5, y: R.y - R.a - sorte(40, 500) * u, vx: sorte(-14, 14), vy: sorte(40, 130) * u, onda: 30 * u, vida: sorte(2.6, 5.5), tam: sorte(3, 7.5) * u, tipo: 'lasca', gr: sorte(-5, 5), cor: ouro[i % 4], t: 0 }));
      for (const s of [0, .25, .5, .75, .12, .62]) c.P.solta(1, () => { const p = c.P.contorno(R, s, 0); return { x: p.x, y: p.y, tipo: 'estrela', tam: sorte(120, 230) * u, vida: 1.1, cor: '#fff3c4' }; });
      App.animar(1.6, e => { c.F.forca = 2.6 - 1.48 * e; c.F.escuro = 1 - .28 * e; });
    },
    continuo(c, dt) {
      for (let n = espera(c, dt, 'a', .055); n--;) c.P.solta(1, i => { const p = c.P.contorno(c.ret, Math.random(), sorte(0, 14) * c.u); return { x: p.x, y: p.y, vx: p.nx * sorte(20, 120) * c.u + sorte(-20, 20), vy: p.ny * sorte(20, 100) * c.u - sorte(10, 60) * c.u, ar: .9, g: 26 * c.u, vida: sorte(1, 2.4), tam: sorte(2, 6) * c.u, cor: ouro[Math.random() * 4 | 0] }; });
      for (let n = espera(c, dt, 'b', .13); n--;) c.P.solta(1, () => ({ x: c.ret.x + sorte(-1, 1) * (c.ret.l + 260 * c.u), y: c.ret.y - c.ret.a - sorte(0, 80) * c.u, vx: sorte(-10, 10), vy: sorte(30, 80) * c.u, onda: 24 * c.u, vida: sorte(3, 5), tam: sorte(2.5, 5.5) * c.u, tipo: 'lasca', gr: sorte(-4, 4), cor: ouro[Math.random() * 4 | 0], alfa: .9 }));
      for (let n = espera(c, dt, 's', .42); n--;) c.P.solta(1, () => { const p = c.P.contorno(c.ret, Math.random(), 0); return { x: p.x, y: p.y, tipo: 'estrela', tam: sorte(24, 70) * c.u, vida: sorte(.5, .9), cor: '#fff3c4' }; });
    }
  });

  /* MÍTICA (pronta para quando houver cartas): chamas carmesins, espiral e estrelas. */
  registrar('mitica', {
    sons: ['lendaria', 'lendaria-carga'],
    aura: 'float n=fbm(vec2(q.x*2.,q.y*2.+t*2.6)*1.8);float ra=pow(N(dir*14.+t*.6)*N(dir*30.-t*.5)*2.4,2.);return vec3(1.,.08,.16)*(exp(-d*(2.8-2.2*n))*1.5+ra*exp(-d*.45)*1.5)+vec3(1.,.8,.86)*(exp(-d*9.)+ra*exp(-d*1.8));',
    forca: 1.5, escuro: .97, brilho: 2, carga: c => reg.lendaria.carga(c), giro: { dur: 2.4, voltas: 3 },
    impacto(c) { c.clarao([1.2, .35, .45], 1.3); c.tremer(30, 1.3); c.P.solta(260, i => { const an = i * .21, v = 200 + i * 5; return { x: c.ret.x, y: c.ret.y, vx: Math.cos(an) * v * c.u, vy: Math.sin(an) * v * c.u, ar: 1.4, vida: sorte(1.2, 2.6), tam: sorte(2, 9) * c.u, tipo: i % 2 ? 'caco' : 'ponto', gr: 5, cor: i % 3 ? c.cor : c.clara }; }); for (let i = 0; i < 3; i++) c.P.anel({ x: c.ret.x, y: c.ret.y, ate: (500 + i * 260) * c.u, vida: 1.4, t: -i * .16, cor: i % 2 ? c.clara : c.cor, larg: 40 * c.u }); },
    continuo(c, dt) { reg.epica.continuo(c, dt); for (let n = espera(c, dt, 'm', .3); n--;) c.P.solta(1, () => { const p = c.P.contorno(c.ret, Math.random(), 0); return { x: p.x, y: p.y, tipo: 'estrela', tam: sorte(30, 80) * c.u, vida: .8, cor: c.clara }; }); }
  });

  /* falas do Nero: gravações de um dublador japonês (créditos em dados/creditos.js). "boca" é o volume da fala, 25 vezes por segundo, para os lábios acompanharem */
  const FALAS_NERO = [
    { som: 'nero-voz-1', ja: '相手をしてやろう。', pt: 'Eu serei o seu adversário.', boca: '489996006977422004787756320' },
    { som: 'nero-voz-2', ja: '少しは楽しませてもらえるのだろうな。', pt: 'Espero que você consiga me divertir, ao menos um pouco.', boca: '000000069823377980039958872355990262275356669998746443045533322022220' },
    { som: 'nero-voz-3', ja: 'ま、こんなものか。', pt: 'Bem... é só isso.', boca: '29952200000000000000379644598488672322' }
  ];
  const falaNero = async (n, S, folga = .45) => {
    const f = FALAS_NERO[n], el = App.$('#nero-fala'), dur = f.boca.length / 25; App.$('b', el).textContent = f.ja; App.$('span', el).textContent = f.pt; el.classList.add('sobe'); App.fx(f.som, 1);
    await App.animar(dur, (e, k) => { const q = k * (f.boca.length - 1), i = q | 0, v = c => +(f.boca[c] || 0) / 9; S.boca = App.mistura(v(i), v(i + 1), q - i) * .95; }, App.E.linear); S.boca = 0; await App.esperar(folga); el.classList.remove('sobe');
  };

  /* NERO, O DEUS DAS LÂMINAS: a tela azula, centenas de cortes quebram a tela inteira, o Nero em 3D aparece parado encarando, some num golpe, e a carta surge. */
  registrar('nero-laminas', {
    sons: ['corte-1', 'corte-2', 'corte-3', 'vidro-trinca', 'vidro-quebra', 'nero-surge', 'nero-some', 'nero-voz-1', 'nero-voz-2', 'nero-voz-3'],
    prepara: () => App.nero3d.prepara(),
    aura: `float n=fbm(vec2(q.x*2.2,q.y*2.+t*2.4)*1.8);float ra=pow(N(dir*13.+t*.5)*N(dir*31.-t*.45)*2.45,2.2);float pu=.85+.15*sin(t*2.7);
      return vec3(.07,.30,1.)*(exp(-d*(2.7-2.1*n))*1.25*pu+ra*exp(-d*.42)*(1.25+k)+exp(-d*.5)*.12)+vec3(.72,.88,1.)*(exp(-d*10.)*.8*pu+ra*exp(-d*1.9)*.8);`,
    forca: 1.25, escuro: .60, brilho: 2.2, giro: { dur: .1, voltas: 0 }, carga: async () => { }, impacto() { },
    async cinematica(c, api) {
      const V = App.vidro, Z = App.nero3d, S = Z.est, M = App.mistura, E = App.E, P = c.P, F = c.F, W = innerWidth, H = innerHeight, D = Math.hypot(W, H), R = c.ret, u = c.u, el = c.el.style, azul = '#2f8dff', gelo = '#dff0ff';
      const risco = (px, py, a, meia, larg, vida, cor = azul) => { const dx = Math.cos(a) * meia, dy = Math.sin(a) * meia, s = Math.random() < .5 ? 1 : -1; P.corte({ x0: px - dx * s, y0: py - dy * s, x1: px + dx * s, y1: py + dy * s, larg, vida, cor }); };
      const golpe = (gr, x, y, abre, larg, tremor, vol = .8) => {
        const a = gr * Math.PI / 180, px = x * W, py = y * H; if (vol) App.fx('corte-' + (1 + (Math.random() * 3 | 0)), vol, sorte(.88, 1.18)); V.corta(px, py, a, abre * u, abre * u * sorte(-1.7, 1.7)); risco(px, py, a, D, larg * u, .5); if (tremor) App.tremer(tremor, .24);
        P.solta(Math.round(8 + larg * .8), () => { const k = sorte(-.5, .5) * D, v = sorte(120, 900) * u, b = a + (Math.random() < .5 ? 0 : Math.PI) + sorte(-.5, .5); return { x: px + Math.cos(a) * k, y: py + Math.sin(a) * k, vx: Math.cos(b) * v, vy: Math.sin(b) * v, ar: 2.4, g: 260, vida: sorte(.3, .9), tam: sorte(1, 2.4), tipo: 'faisca', cor: Math.random() < .4 ? '#ffffff' : azul }; });
      };
      /* a tela congela e vai ficando azulada */
      const pronto = await Z.abre(); V.fotografa(api.carta); V.tingir([.40, .78, 1.55], [.06, .34, 1]); P.limpa(); el.visibility = 'hidden'; api.mostraFrente(); App.som?.abaixa(.12, .4); F.aura = c.indice; F.forca = 0; F.tom = [.10, .34, 1]; F.tinge = .95; F.escuro = 1;
      await App.animar(.85, e => { V.apagar(e * .80); }, E.sai);
      /* três golpes que deixam respirar */
      golpe(-34, .5, .47, 6, 17, 11, 1); await App.animar(.50, e => V.brilhar(1 - .5 * e)); golpe(41, .46, .53, 6, 17, 12, 1); await App.animar(.36, e => V.brilhar(1 - .5 * e)); golpe(-79, .57, .5, 6, 16, 13, 1); await App.esperar(.24);
      /* centenas de cortes pela tela inteira, acelerando */
      const total = W < 700 ? 190 : 280, lim = W < 700 ? 260 : 460; let feitos = 0, som = 0, t = 0;
      await App.animar(2.5, (e, k) => {
        const alvo = Math.round(total * (.10 * k + .90 * k ** 2.6)); t += 1; for (let n = 0; feitos < alvo && n < 14; feitos++, n++) {
          const gr = sorte(180), x = sorte(-.02, 1.02), y = sorte(-.02, 1.02); if (V.pedacos < lim && feitos % (k < .5 ? 1 : 4) === 0) golpe(gr, x, y, sorte(1.2, 3.6), sorte(6, 13), 0, 0); else risco(x * W, y * H, gr * Math.PI / 180, sorte(.10, .5) * D, sorte(3, 10) * u, sorte(.25, .8), Math.random() < .25 ? gelo : azul);
        }
        if (k > som) { App.fx('corte-' + (1 + (Math.random() * 3 | 0)), sorte(.5, .85), sorte(.85, 1.3)); App.tremer(5 + 17 * k, .2); som = k + M(.10, .035, k); }
        V.brilhar(.55 + .45 * k); V.apagar(.80 + .06 * k); if (k > .7 && Math.random() < .10) App.clarao([.10, .30, .75], .18);
      }, E.linear);
      golpe(-31, .5, .5, 9, 34, 26, 1); golpe(33, .5, .5, 9, 34, 26, 1); App.clarao([.20, .50, 1.1], .35);
      /* silêncio: tudo trincado */
      App.fx('vidro-trinca', 1); V.trinca(W < 700 ? 330 : 560); await App.animar(.6, (e, k) => { V.brilhar(.6 + .4 * k); V.apagar(.86 + .10 * k); }, E.linear);
      /* a tela inteira quebra; atrás dela só o escuro, a lua azul e dois olhos acesos */
      S.fundo = .35; S.olho = 1; S.giro = -.20; S.sobe = -.10; S.cab = .20; S.cabY = .06;
      App.fx('vidro-quebra', 1); App.fx('pacote-explode', .7, .8); V.explode(W / 2, H / 2, 1.05); V.brilhar(1); V.apagar(.62); App.clarao([.45, .75, 1.35], .8); App.tremer(32, 1.2); P.anel({ x: W / 2, y: H / 2, ate: D * .7, vida: 1.1, cor: azul, larg: 60 * u });
      P.solta(150, i => { const a = sorte(TAU), v = sorte(200, 1500) * u; return { x: W / 2 + sorte(-.3, .3) * W, y: H / 2 + sorte(-.3, .3) * H, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ar: 1.7, g: 200, vida: sorte(.8, 2.2), tam: i % 2 ? sorte(1.2, 3) : sorte(4, 11) * u, tipo: i % 2 ? 'faisca' : 'caco', gr: sorte(-9, 9), cor: i % 3 ? azul : gelo }; });
      if (pronto) {
        /* o estouro da tela joga o vento contra ele; a roupa bate forte e vai assentando */
        S.vento = 1.15; await App.animar(.75, e => { S.vento = M(1.15, .95, e); }); App.fx('nero-surge', 1);
        const brasas = (q = .5) => { if (Math.random() < q) P.solta(1, () => ({ x: sorte(W), y: H + 8, vx: sorte(-16, 16) + 260 * S.vento * u, vy: -sorte(30, 120) * u, onda: 26 * u, vida: sorte(2, 4), tam: sorte(1.5, 5) * u, tipo: Math.random() < .3 ? 'caco' : 'ponto', gr: sorte(-3, 3), cor: Math.random() < .3 ? gelo : azul })); };
        /* a luz sobe devagar; ele ergue o rosto, estende a mão e encara a tela */
        await App.animar(2.0, (e, k) => { S.luz = e; S.fundo = M(.35, 1, e); S.vento = M(.95, .14, E.sai(k)); S.cab = M(.16, 0, E.vai(k)); S.cabZ = M(-.06, 0, E.vai(k)); S.giro = M(-.24, -.12, k); S.perto = M(0, .10, k); S.sobe = M(-.08, -.04, k); S.cabY = M(.08, 0, E.vai(k)); S.mao = E.vai(k); brasas(); }, E.sai);
        /* a câmera anda sozinha enquanto ele fala: primeiro de corpo, depois fecha no rosto */
        const camera = (dur, de, para) => App.animar(dur, (e, k) => { for (const c in para) S[c] = M(de[c], para[c], E.vai(k)); S.vento = .14 + .20 * Math.max(0, Math.sin(k * 7 - 1)); brasas(); }, E.linear);
        const c1 = camera(2.0, { giro: -.12, perto: .10, sobe: -.04, olho: 1 }, { giro: .02, perto: .42, sobe: -.02, olho: 1.5 }); await falaNero(0, S, .55); await c1;
        const c2 = camera(3.9, { giro: .02, perto: .42, sobe: -.02, olho: 1.5 }, { giro: .13, perto: 1, sobe: 0, olho: 2.3 }); await App.esperar(.25); await falaNero(1, S, .4); await c2;
        /* antes de sumir: um brilho corre por ele, o corpo se fecha para a frente e o vento volta */
        await App.animar(.62, (e, k) => { S.brilho = k; S.inclina = .10 * e; S.cab = .13 * e; S.cabZ = -.06 * e; S.vento = M(.14, .9, k * k); S.olho = 2.3 + 1.2 * k; S.mao = 1 + .8 * e; S.perto = 1 + .10 * e; brasas(1); }, E.vai); S.brilho = 0;
        App.fx('nero-some', 1); for (let i = 0; i < 9; i++) risco(W * .5 + sorte(-.12, .12) * W, H * (.08 + i * .105), -.40 + sorte(-.05, .05), D * .6, sorte(9, 24) * u, sorte(.3, .55), i % 3 ? azul : '#ffffff'); App.clarao([.12, .26, .55], .16); App.tremer(18, .5);
        await App.animar(.07, e => { S.raio = e * 1.2; }, E.linear); P.solta(110, i => ({ x: W / 2 + sorte(-.22, .22) * W, y: sorte(H), vx: (i % 2 ? 1 : -1) * sorte(300, 1500) * u, vy: (i % 2 ? -1 : 1) * sorte(120, 560) * u, ar: 2.2, vida: sorte(.4, 1.2), tam: i % 3 ? sorte(1.2, 3) : sorte(4, 10) * u, tipo: i % 3 ? 'faisca' : 'caco', gr: sorte(-9, 9), cor: i % 4 ? azul : gelo }));
        await App.animar(.50, (e, k) => { S.some = k; S.vento = .9 + k; S.raio = 1.2 * (1 - k); }, E.linear); S.alfa = 0; await App.esperar(.30); await falaNero(2, S, .15);
      } else await App.esperar(.9);
      /* a carta surge no lugar dele */
      el.visibility = ''; App.fx('pacote-explode', .8, 1.1); App.som?.abaixa(1, .6); App.clarao([.42, .72, 1.3], .85); App.tremer(24, .9); F.tom = [.10, .34, 1]; F.tinge = .9; F.forca = 3; F.escuro = 1;
      P.anel({ x: R.x, y: R.y, ate: D * .6, vida: 1.1, cor: azul, larg: 60 * u }); P.anel({ ret: R, ate: 280 * u, vida: 1.5, cor: gelo, larg: 20 * u, t: -.12 });
      P.solta(190, i => { const a = sorte(TAU), v = sorte(200, 1400) * u, p = P.contorno(R, Math.random(), 2); return { x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ar: 1.9, g: 160, vida: sorte(.9, 2.4), tam: i % 2 ? sorte(1.2, 3) : sorte(4, 13) * u, tipo: i % 2 ? 'faisca' : 'caco', gr: sorte(-9, 9), cor: i % 4 ? azul : gelo }; });
      App.animar(.55, e => { S.fundo = 1 - e; }, E.sai).then(() => Z.fecha()); App.animar(1.5, e => { F.forca = 3 - 1.75 * e; F.escuro = 1 - .4 * e; }); await App.animar(1.5, e => { el.setProperty('--zoom', 1.30 - .30 * e); }, E.saiForte);
    },
    continuo(c, dt) {
      const R = c.ret;
      for (let n = espera(c, dt, 'a', .05); n--;) c.P.solta(1, () => { const l = Math.random() < .5 ? 1 : -1; return { x: R.x + l * (R.l + sorte(0, 60) * c.u), y: R.y + sorte(-.7, 1) * R.a, vx: l * sorte(4, 30), vy: -sorte(30, 120) * c.u, onda: 26 * c.u, vida: sorte(1.2, 2.8), tam: sorte(2, 6) * c.u, tipo: Math.random() < .3 ? 'caco' : 'ponto', gr: sorte(-4, 4), cor: Math.random() < .2 ? c.clara : c.cor }; });
      for (let n = espera(c, dt, 'k', .75); n--;) { const a = sorte(TAU), p = c.P.contorno(R, Math.random(), sorte(16, 90) * c.u), l = sorte(120, 300) * c.u; c.P.corte({ x0: p.x - Math.cos(a) * l, y0: p.y - Math.sin(a) * l, x1: p.x + Math.cos(a) * l, y1: p.y + Math.sin(a) * l, larg: sorte(3, 7) * c.u, vida: .5, cor: c.cor }); }
    }
  });

  /* SHINIGAMI: fumaça preta toma a tela, um buraco negro abre atrás da carta, racha, engole e devolve a carta revelada. */
  registrar('shinigami-abismo', {
    sons: ['abismo-fumaca', 'abismo-buraco', 'abismo-racha', 'abismo-colapso', 'abismo-volta', 'alaric-voz-1', 'alaric-voz-2'],
    aura: `float n=fbm(vec2(q.x*1.7-t*.25,q.y*1.5+t*1.1)*1.9+fbm(q*2.+t*.3)*2.);float an=N(dir*7.+vec2(t*.7,-t*.5));float pu=.8+.2*sin(t*1.6);
      return vec3(.85,.02,.07)*(exp(-d*(3.6-3.1*n))*1.1*pu+pow(an,3.)*exp(-d*.8)*.9)+vec3(.95,.82,.90)*exp(-d*12.)*.65*pu+vec3(.30,.05,.16)*smoothstep(.45,.8,n)*exp(-d*.6)*.7;`,
    forca: 1.2, escuro: .84, brilho: 3.4, giro: { dur: .1, voltas: 0 }, carga: async () => { }, impacto() { },
    async cinematica(c, api) {
      const V = App.vidro, A = App.abismo, S = A.est, P = c.P, F = c.F, R = c.ret, u = c.u, el = c.el.style, M = App.mistura, E = App.E, D = Math.hypot(innerWidth, innerHeight), verm = '#ff2338', cinza = '#d9c8d2';
      V.fotografa(api.carta, true); V.brilhar(0); P.limpa(); c.el.style.visibility = 'hidden'; A.abre(R.x, R.y); api.mostraFrente(); App.som?.abaixa(.15, 1.2); F.aura = c.indice; F.forca = 0; F.tom = [.85, .10, .20]; F.tinge = .92; F.escuro = 1;
      const suga = (q, d0, d1) => P.solta(q, () => { const a = sorte(TAU), d = sorte(d0, d1) * u; return { x: R.x + Math.cos(a) * d, y: R.y + Math.sin(a) * d, vx: -Math.sin(a) * 260 * u, vy: Math.cos(a) * 260 * u, puxa: { x: R.x, y: R.y }, forca: 900 * u, vida: 1.3, tam: sorte(1.2, 4) * u, cor: Math.random() < .3 ? cinza : verm, alfa: .85 }; });
      /* a voz do abismo: a legenda aparece e a fumaça acende devagar com a fala (sem piscar) */
      const leg = App.$('#nero-fala'), fala = async (som, ja, pt, b) => {
        App.fx(som, 1); App.$('b', leg).textContent = ja; App.$('span', leg).textContent = pt; leg.classList.add('sombria', 'sobe'); let v = 0;
        await App.animar(b.length / 25, (e, k) => { v += ((+b[k * (b.length - 1) | 0]) / 9 - v) * .10; S.voz = v; }, E.linear); leg.classList.remove('sobe'); App.animar(.8, e => { S.voz = v * (1 - e); });
      };
      /* 1. a fumaça chega pelas bordas até sobrar só a carta */
      App.fx('abismo-fumaca', .9); await App.animar(2.1, (e, k) => { S.fumaca = k; S.gira = k * .35; V.apagar(.35 * k); }, E.linear);
      /* ele fala: primeiro só a voz na fumaça; no meio da frase, o buraco negro se abre. As vozes dele e do Alaric foram trocadas entre si a pedido (os nomes dos arquivos ficaram os antigos) */
      const reza = fala('alaric-voz-1', '来るがいい、脆弱なる者よ。', 'Venha... ser frágil.', '47877877886689976645322320000000000477999967996477579986588778887653222111'); await App.animar(1.3, (e, k) => { S.gira = .35 + .10 * k; }, E.linear);
      /* 2. o buraco negro abre atrás da carta */
      App.fx('abismo-buraco', .95); App.tremer(8, .6); await App.animar(2.1, (e, k) => { S.buraco = .13 * e; S.disco = e; S.gira = .45 + e * .8; suga(2, 420, 760); if (k > .5) App.tremer(3, .1); }, E.vai); await reza;
      /* 3. a gravidade racha a carta em três pulsos */
      for (const [q, f, b, z] of [[7, 9, .15, .34], [26, 13, .17, .30], [80, 18, .195, .42]]) { V.trinca(q); V.empurra(R.x, R.y, f * .55 * u); App.fx('abismo-racha', .9, sorte(.85, 1.1)); V.brilhar(1); App.tremer(f, .35); const b0 = S.buraco; await App.animar(z, e => { S.buraco = M(b0, b, e); V.brilhar(1 - .4 * e); suga(2, 380, 700); }, E.sai); }
      /* 4. engole os cacos em espiral */
      V.engole(R.x, R.y, 2); V.brilhar(.55); await App.animar(2, (e, k) => { S.buraco = .195 + .055 * e; S.disco = 1 + .5 * e; S.gira = 1.25 + 1.5 * e; suga(4, 380, 820); if (Math.random() < .3) App.tremer(4 + 7 * k, .12); }, E.linear);
      /* 5. colapso e silêncio */
      App.fx('abismo-colapso', 1); App.som?.abaixa(0, .3); await App.animar(.5, e => { S.buraco = .25 * (1 - e); S.disco = 1.5 + e * 1.5; S.gira = 2.75 + 2 * e; }, E.entra); S.buraco = S.disco = 0; P.limpa(); await App.esperar(.45);
      /* no escuro total, a sentença */
      await fala('alaric-voz-2', '我が力の前に、ひれ伏すがいい。', 'Curve-se diante do meu poder.', '02599987446874024464679999876459976535432455688763222338758999846653233200000'); await App.esperar(.5); leg.classList.remove('sombria');
      /* 6. o abismo devolve a carta */
      App.fx('abismo-volta', 1); c.el.style.visibility = ''; App.som?.abaixa(1, .8); App.tremer(34, 1.4); App.clarao([1.05, .22, .30], .8);
      P.anel({ x: R.x, y: R.y, ate: D * .7, vida: 1.2, cor: verm, larg: 66 * u }); P.anel({ x: R.x, y: R.y, ate: D * .46, vida: 1.5, cor: cinza, larg: 12 * u, t: -.12 });
      P.solta(210, i => { const a = i * .19 + sorte(-.15, .15), v = sorte(180, 1250) * u; return { x: R.x + Math.cos(a) * 20, y: R.y + Math.sin(a) * 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ar: 1.7, onda: 20, vida: sorte(1, 3), tam: i % 3 ? sorte(2, 7) * u : 2.2 * u, tipo: ['ponto', 'folha', 'faisca'][i % 3], gr: sorte(-5, 5), cor: i % 4 ? verm : cinza }; });
      App.animar(1.9, (e, k) => { const q = Math.max(0, (k - .28) / .72); F.forca = 1.2 * Math.min(1, q * 2.5) + .7 * Math.sin(Math.PI * q); F.escuro = 1 - .16 * e; }); App.animar(1.2, e => { S.clarao = .5 * (1 - e); });
      App.animar(2.3, e => { S.abre = Math.max(.001, e); }, E.linear).then(A.fecha);
      const k = api.carta; await App.animar(1.9, e => { k.s.esc = M(.10, 1, e); k.pinta(); el.setProperty('--rz', M(-38, 0, e) + 'deg'); }, E.saiForte); el.setProperty('--rz', '0deg');
    },
    continuo(c, dt) { /* cinzas orbitam e são puxadas para a moldura */
      for (let n = espera(c, dt, 'a', .055); n--;) c.P.solta(1, () => { const a = sorte(TAU), l = Math.max(c.ret.l, c.ret.a) + sorte(60, 260) * c.u, v = sorte(60, 150) * c.u; return { x: c.ret.x + Math.cos(a) * l, y: c.ret.y + Math.sin(a) * l, vx: -Math.sin(a) * v, vy: Math.cos(a) * v, puxa: c.ret, forca: 90 * c.u, vida: sorte(1.6, 3), tam: sorte(1.6, 5) * c.u, tipo: Math.random() < .35 ? 'folha' : 'ponto', gr: sorte(-3, 3), cor: Math.random() < .35 ? cinzaS : c.cor, alfa: .8 }; });
      for (let n = espera(c, dt, 'k', 1.7); n--;) c.P.anel({ ret: c.ret, de: 90 * c.u, ate: 0, vida: 1.1, cor: c.cor, larg: 5 * c.u, alfa: .7 });
    }
  });

  /* ALARIC DEMÔNIO: avisos piscando em vermelho e preto, risadas, sangue que derrete a carta e escoa mostrando quem estava embaixo.
     As trocas de fundo ficam abaixo de 3 por segundo, para não fazer mal a quem tem sensibilidade a luz piscante. */
  registrar('alaric-sangue', {
    sons: ['aviso-1', 'aviso-2', 'risada', 'sangue', 'susto', 'sangue-escoa', 'shinigami-voz-1', 'shinigami-voz-2'],
    aura: `float n=fbm(vec2(q.x*2.6,q.y*.9-t*.9)*1.9);float g=N(vec2(q.x*9.,q.y*.8-t*1.3));float pu=.78+.22*sin(t*2.1);
      return vec3(.92,.0,.03)*(exp(-d*(3.4-3.*n))*1.15*pu+pow(g,4.)*exp(-d*.7)*1.1)+vec3(1.,.35,.28)*exp(-d*13.)*.7*pu;`,
    forca: 1.2, escuro: .82, brilho: 3, giro: { dur: .1, voltas: 0 }, carga: async () => { }, impacto() { },
    async cinematica(c, api) {
      const G = App.sangue, S = G.est, P = c.P, F = c.F, R = c.ret, u = c.u, E = App.E, el = c.el.style, som = App.som, dorme = App.esperar, verm = '#ff1522';
      G.comeca(api.carta); P.limpa(); som?.abaixa(.1, .5); await dorme(.35);
      const A = 'preto', B = 'vermelho', T = 'Cuidado ao andar na floresta'; const diz = async (t, m, s, k, tr = 5) => { App.fx(m === A ? 'aviso-1' : 'aviso-2', .75, sorte(.92, 1.08)); G.frase(t, m, k); App.tremer(tr, .2); await dorme(s); };
      /* 1. os avisos */
      await diz('Cuidado', A, .55, 'grande'); await diz('Cuidado ao andar', B, .55); await diz(T, A, .75); await diz(T, B, .42); await diz(T, A, .55);
      App.fx('risada', 1); G.risada(7, B); App.tremer(12, .4); await dorme(.45); G.risada(12, A); App.tremer(12, .4); await dorme(.6);
      await diz(T, B, .5); App.fx('risada', 1, .85); await diz('Ha ha ha ha ha', A, .5, 'grande', 14); await diz('Ha ha ha ha ha', B, .42, 'grande', 16); G.risada(18, A); App.tremer(18, .5); await dorme(.5); G.cala(); await dorme(.3);
      /* 2. o sangue desce e derrete a carta */
      App.fx('sangue', 1); let ha = 0; await App.animar(3.1, (e, k) => { S.cobre = e * 1.06; S.derrete = Math.max(0, k - .18) / .82; if (k > .25 + ha * .17 && ha < 4) { ha++; G.risada(3, 'solto'); App.tremer(6 + ha * 2, .3); } if (k > .92) G.cala(); }, k => k * k * (3 - 2 * k) * .55 + k * .45);
      /* 3. alguém abre os olhos no escuro */
      api.mostraFrente(); F.aura = c.indice; F.forca = 0; F.tom = [1, .04, .08]; F.tinge = .95; F.escuro = 1; S.cobre = 1.3; G.soltaFoto(); som?.abaixa(0, .3); await dorme(.45);
      App.fx('susto', 1); G.rosto(); App.tremer(10, .5); await dorme(.95);
      /* o rosto fala com voz de demônio (duas vozes juntas): a boca abre com a fala e a tela treme */
      const FALAS = [['shinigami-voz-1', '哀れなる亡者たちよ、せめて安らかに眠りなさい。', 'Pobres almas mortas... ao menos descansem em paz.', '399897897585366534345899996278226515522111000000000000000013338659604879997214889425847658974675687872248510010001'], ['shinigami-voz-2', '悪しき魂は…ただ滅するのみ。', 'Às almas perversas... resta apenas perecer.', '799823550332114696652346431111111111000000002899299844799433234396969975520001']], leg = App.$('#nero-fala'); leg.classList.add('rubra');
      for (const [s, ja, pt, b] of FALAS) { App.$('b', leg).textContent = ja; App.$('span', leg).textContent = pt; leg.classList.add('sobe'); App.fx(s, 1); let u0 = 0; await App.animar(b.length / 25, (e, k) => { const q = k * (b.length - 1), i = q | 0, v = App.mistura(+b[i] / 9, +(b[i + 1] || 0) / 9, q - i); G.fala(v); if (v > .55 && k - u0 > .07) { u0 = k; App.tremer(4 + 7 * v, .2); } }, E.linear); G.fala(0); leg.classList.remove('sobe'); await dorme(.45); }
      leg.classList.remove('rubra'); App.fx('risada', 1, .78); G.risada(9, 'solto', true); App.tremer(22, .7); await dorme(.6); G.cala();
      /* 4. o sangue escoa e a carta estava embaixo */
      App.fx('sangue-escoa', .9); App.fx('abismo-volta', .7, 1.1); som?.abaixa(1, .8); App.tremer(30, 1.2); App.clarao([.95, .10, .12], .8); P.anel({ x: R.x, y: R.y, ate: Math.hypot(innerWidth, innerHeight) * .6, vida: 1.2, cor: verm, larg: 50 * u });
      P.solta(150, i => { const a = sorte(TAU), v = sorte(120, 900) * u; return { x: R.x + Math.cos(a) * R.l, y: R.y + Math.sin(a) * R.a * .8, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 240 * u, ar: .8, g: 1100 * u, vida: sorte(.8, 2), tam: sorte(3, 9) * u, tipo: i % 3 ? 'ponto' : 'faisca', ...(i % 3 ? {} : { tam: 2.4 * u }), cor: i % 5 ? verm : '#ff7a6a' }; });
      App.animar(2, (e, k) => { F.forca = 1.2 * Math.min(1, k * 1.4) + .7 * Math.sin(Math.PI * k); F.escuro = 1 - .18 * e; }); App.animar(2, e => { el.setProperty('--zoom', 1.1 - .1 * e); }, E.sai);
      await App.animar(2, e => { S.escoa = Math.max(.001, e); }, k => k * k * .6 + k * .4); G.fecha();
    },
    continuo(c, dt) { /* pingos caem da moldura */
      const R = c.ret; for (let n = espera(c, dt, 'a', .10); n--;) c.P.solta(1, () => ({ x: R.x + sorte(-1, 1) * R.l, y: R.y + R.a + 2, vy: sorte(5, 40), g: 520 * c.u, vida: sorte(.7, 1.3), tam: sorte(2, 5) * c.u, tipo: Math.random() < .5 ? 'faisca' : 'ponto', cor: c.cor }));
      for (let n = espera(c, dt, 'k', .07); n--;) c.P.solta(1, () => { const l = Math.random() < .5 ? 1 : -1; return { x: R.x + l * (R.l + sorte(0, 50) * c.u), y: R.y + sorte(-.8, 1) * R.a, vx: l * sorte(4, 24), vy: -sorte(20, 90) * c.u, onda: 22 * c.u, vida: sorte(1.2, 2.6), tam: sorte(2, 5) * c.u, cor: Math.random() < .2 ? c.clara : c.cor, alfa: .8 }; });
    }
  });

  /* HELIOS: a carta racha em luz roxa, um portal arcano abre e um dragão chinês em 3D sai dele, serpenteia, ruge na cara da câmera e engole a tela. */
  /* ELIAS: fadinhas trazem purpurina, um livro roxo em 3D aparece, abre e folheia sozinho, o círculo de transmutação se desenha e tudo explode em roxo. */
  registrar('elias-grimorio', {
    prepara: () => App.elias.prepara(),
    sons: ['elias-fadas', 'elias-voz-1', 'elias-voz-2', 'elias-livro', 'elias-abre', 'elias-paginas', 'elias-circulo', 'elias-explode'],
    aura: `float n=fbm(vec2(q.x*2.+t*.2,q.y*1.6+t*.9)*1.7);float a=atan(dir.y,dir.x);float es=pow(max(cos(a*4.+t*.3),0.),70.)*exp(-r*.24);float pu=.84+.16*sin(t*1.9);
      return vec3(.50,.10,1.)*(exp(-d*(3.4-2.9*n))*1.1*pu+exp(-pow((d-.95)/.018,2.))*.40)+vec3(1.,.72,.34)*(exp(-d*11.)*.75*pu+es*.55*smoothstep(0.,.3,d));`,
    forca: 1.2, escuro: .82, brilho: 2.8, giro: { dur: .1, voltas: 0 }, carga: async () => { }, impacto() { },
    async cinematica(c, api) {
      const L = App.elias, S = L.est, P = c.P, F = c.F, R = c.ret, u = c.u, el = c.el.style, som = App.som, M = App.mistura, E = App.E, D = Math.hypot(innerWidth, innerHeight), dorme = App.esperar, roxo = '#a23bff', lilas = '#ecd0ff', ouro = '#ffd27a', calmo = k => k * k * (3 - 2 * k), e0 = F.escuro, f0 = F.forca;
      const chuva = n => L.purpurina(n, () => ({ x: sorte(-.5, .5) * innerWidth, y: sorte(-.1, .55) * innerHeight, z: sorte(-60, 60), vx: sorte(-14, 14), vy: sorte(-30, 10), vida: sorte(1.4, 2.8) })), sobe = (n, v) => L.purpurina(n, () => ({ x: sorte(-.5, .5) * S.S * 1.3, y: S.oy + sorte(-.2, .2) * S.S, z: S.S * .3, vx: sorte(-1, 1) * v * S.k, vy: sorte(.4, 1.3) * v * S.k, vida: sorte(.8, 1.7), ar: 1.6 }));
      L.abre(R.x, R.y); P.limpa(); som?.abaixa(.14, 1.2); F.aura = c.indice; F.tom = [.55, .18, 1];
      /* 1. as fadinhas chegam espalhando purpurina em volta da carta */
      App.fx('elias-fadas', 1); await App.animar(3.3, (e, k) => { S.fada = Math.min(1, k * 1.5); S.noite = .55 * calmo(k); F.tinge = .95 * e; F.escuro = M(e0, .9, e); F.forca = M(f0, .5, e); chuva(Math.random() < .75 ? 3 : 1); }, E.linear);
      /* 2. juntam-se na frente da carta e, da luz, o livro aparece */
      await App.animar(.85, e => { S.junta = e; S.halo = .9 * e * e; }, E.entra); App.fx('elias-livro', 1); App.tremer(6, .35); P.anel({ x: R.x, y: R.y, ate: D * .28, vida: .8, cor: roxo, larg: 18 * u }); sobe(60, 420);
      App.animar(1.6, e => { S.junta = 1 - e; }, calmo); await App.animar(1.5, (e, k) => { S.livro = Math.min(1, k * 1.15); S.ry = M(-2.1, -.38, E.sai(k)); S.rx = -.10; S.esc = M(.72, 1, E.sai(k)); S.halo = .9 - .35 * e; S.brilho = .5 * e; }, E.linear); S.livro = 1;
      /* 3. flutua e vai acendendo; a voz divina fala e o livro brilha junto com ela */
      const leg = App.$('#nero-fala'), diz = (som, ja, pt) => { App.fx(som, 1); App.$('b', leg).textContent = ja; App.$('span', leg).textContent = pt; leg.classList.add('dourada', 'sobe'); }, VOZ = '5766899334744554335530569976544211';
      diz('elias-voz-1', '癒しの光よ…', 'Ó luz que cura...'); dorme(2.3).then(() => leg.classList.remove('sobe'));
      await App.animar(1.55, (e, k) => { S.brilho = .5 + .7 * e + .09 * (+VOZ[Math.min(33, k * 38 | 0)] || 0); S.halo = .55 + .7 * e; S.ry = M(-.38, .10, e); S.oy = 10 * u * Math.sin(k * 3.1); if (Math.random() < .6) sobe(2, 260); }, calmo);
      /* 4. abre */
      App.fx('elias-abre', 1); await App.animar(1.05, (e, k) => { S.abre = e; S.rx = M(-.10, -.52, e); S.ry = M(.10, 0, e); S.brilho = 1.4 - .4 * e; if (k > .35) sobe(3, 520); }, E.vai);
      /* 5. as páginas passam cada vez mais rápido; no meio, a noite roxa fecha e o círculo começa a se desenhar */
      App.fx('elias-paginas', 1); let circ = false; await App.animar(4, (e, k) => { S.ritmo = 2.5 + 30 * k * k; S.vira = .05 + .80 * k * k; S.noite = .55 + .45 * Math.min(1, k * 1.5); S.brilho = 1 + .35 * k; S.halo = 1.1 + .3 * k; S.oy = -8 * u * k; S.treme = 1.6 * k * k; S.esc = 1 - .12 * calmo(Math.max(0, k - .6) / .4); if (k > .3) sobe(k > .7 ? 4 : 2, 420 + 500 * k); if (k > .62) { if (!circ) { circ = true; App.fx('elias-circulo', 1); } S.circ = .55 * (k - .62) / .38; S.circG = .25; } if (k > .8) el.visibility = 'hidden'; }, E.linear);
      /* 6. o círculo de transmutação se completa, gira e carrega */
      api.mostraFrente(); F.forca = 0; F.escuro = 1; let bate = 0; await App.animar(1.55, (e, k) => { S.circ = .55 + .45 * k; S.circG = .25 + .75 * e; S.giraV = .3 + 3.2 * k * k; S.ritmo = 34; S.vira = .85 + .08 * k; S.esc = M(.88, .74, e); S.treme = 1.6 + 2.4 * k; if (k * 4 > bate) { bate++; App.tremer(4 + bate * 1.5, .2); P.anel({ x: R.x, y: R.y, de: D * .34, ate: 30, vida: .5, cor: bate % 2 ? roxo : lilas, larg: 14 * u, alfa: .7 }); } sobe(3, 700); }, E.linear);
      await App.animar(.6, (e, k) => { S.circE = 1 - .62 * e; S.esc = .74 - .40 * e; S.circG = 1 + 1.6 * e; S.halo = 1.4 + 2.4 * e; S.brilho = 1.35 + 1.5 * e; S.giraV = 3.5 + 9 * k; S.treme = 4 + 8 * k; S.clarao = .25 * e * e; }, E.entra);
      /* 7. explode em roxo e a carta aparece */
      App.fx('elias-explode', 1); L.explode(); el.visibility = ''; som?.abaixa(1, .9); App.tremer(38, 1.4); S.treme = 0; S.noite = 1;
      P.anel({ x: R.x, y: R.y, ate: D * .72, vida: 1.2, cor: roxo, larg: 66 * u }); P.anel({ x: R.x, y: R.y, ate: D * .48, vida: 1.5, cor: ouro, larg: 10 * u, t: -.12 });
      P.solta(190, i => { const a = sorte(TAU), v = sorte(160, 1250) * u; return { x: R.x + Math.cos(a) * 24, y: R.y + Math.sin(a) * 24, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ar: 1.6, onda: 18, vida: sorte(1, 2.8), tam: i % 3 ? sorte(2, 7) * u : 2.2 * u, tipo: ['ponto', 'estrela', 'faisca'][i % 3], ...(i % 3 === 1 ? { tam: sorte(8, 26) * u } : {}), gr: sorte(-6, 6), cor: i % 5 === 0 ? ouro : i % 3 ? roxo : lilas }; });
      App.animar(1.9, (e, k) => { const q = Math.max(0, (k - .2) / .8); F.forca = 1.2 * Math.min(1, q * 2.5) + .7 * Math.sin(Math.PI * q); F.escuro = 1 - .18 * e; });
      App.animar(.7, e => { S.clarao = .92 * (1 - e) * (1 - e); }, E.sai); App.animar(1.5, e => { S.foge = e * e; }, E.linear); App.animar(1.7, (e, k) => { S.expl = Math.max(.001, k); }, E.linear); App.animar(2.4, (e, k) => { S.abreCeu = Math.max(.001, Math.min(1, k * 1.6)); }, E.linear).then(() => L.fecha());
      const fim = dorme(1.2).then(async () => { diz('elias-voz-2', '皆さん…無事ですか…？', 'Pessoal... estão todos bem?'); await dorme(2.5); leg.classList.remove('sobe'); await dorme(.4); leg.classList.remove('dourada'); });
      const k = api.carta; await App.animar(1.6, e => { k.s.esc = M(.30, 1, e); k.pinta(); el.setProperty('--rz', M(-12, 0, e) + 'deg'); }, E.saiForte); el.setProperty('--rz', '0deg'); await fim;
    },
    continuo(c, dt) { /* purpurina roxa e dourada caindo em volta */
      const R = c.ret; for (let n = espera(c, dt, 'a', .05); n--;) c.P.solta(1, () => { const p = c.P.contorno(R, Math.random(), sorte(0, 60) * c.u); return { x: p.x, y: p.y, vx: p.nx * sorte(4, 26) * c.u, vy: sorte(-40, 30) * c.u, onda: 24 * c.u, vida: sorte(1.2, 2.6), tam: sorte(1.6, 5) * c.u, cor: Math.random() < .3 ? '#ffd27a' : Math.random() < .4 ? '#ecd0ff' : '#a23bff', alfa: .8 }; });
      for (let n = espera(c, dt, 'k', .16); n--;) c.P.solta(1, () => { const p = c.P.contorno(R, Math.random(), sorte(10, 170) * c.u); return { x: p.x, y: p.y, vy: 8, vida: sorte(.6, 1.3), tam: sorte(8, 26) * c.u, tipo: 'estrela', cor: Math.random() < .45 ? '#ffd27a' : '#d9a8ff', alfa: .9 }; });
    }
  });
  registrar('loki-trapaca', {
    prepara: () => App.loki.prepara(),
    sons: ['abismo-fumaca', 'loki-cosmos', 'loki-olhos', 'loki-voz-1', 'loki-voz-2', 'loki-correntes', 'loki-explode'],
    aura: `float n=fbm(vec2(q.x*2.1+t*.2,q.y*1.4+t*1.2)*1.8+fbm(q*2.2-t*.25)*1.9);float w=N(dir*8.+vec2(-t*.6,t*.5));float pu=.82+.18*sin(t*1.7);
      return vec3(.05,.80,.20)*(exp(-d*(3.5-3.1*n))*1.15*pu+pow(w,3.)*exp(-d*.8)*.95)+vec3(.72,1.,.62)*exp(-d*12.)*.65*pu+vec3(.0,.22,.16)*smoothstep(.45,.8,n)*exp(-d*.6)*.8;`,
    forca: 1.2, escuro: .84, brilho: 3.2, giro: { dur: .1, voltas: 0 }, carga: async () => { }, impacto() { },
    async cinematica(c, api) {
      const L = App.loki, S = L.est, P = c.P, F = c.F, R = c.ret, u = c.u, el = c.el.style, som = App.som, M = App.mistura, E = App.E, D = Math.hypot(innerWidth, innerHeight), dorme = App.esperar, verde = '#2dff63', claro = '#d5ffd2', ouro = '#e6b84a';
      const poeira = q => P.solta(q, () => { const a = sorte(TAU), d = sorte(.1, .75) * D * .6; return { x: R.x + Math.cos(a) * d, y: R.y + Math.sin(a) * d, vx: -Math.sin(a) * 40 * u, vy: Math.cos(a) * 40 * u, onda: 16 * u, vida: sorte(1.4, 2.8), tam: sorte(1.4, 4.5) * u, cor: Math.random() < .12 ? ouro : Math.random() < .3 ? claro : verde, alfa: .7 }; });
      /* 1. a tela vai ficando preta, das bordas para o meio, até a carta sumir */
      L.abre(R.x, R.y); P.limpa(); som?.abaixa(.12, 1.6); App.fx('abismo-fumaca', .8, .9); await App.animar(2.3, e => { S.noite = e; }, k => k * k * (3 - 2 * k)); S.noite = 1; el.visibility = 'hidden'; api.mostraFrente(); F.aura = c.indice; F.forca = 0; F.tom = [.10, .85, .28]; F.tinge = .95; F.escuro = 1; await dorme(.35);
      /* 2. a névoa verde vira um cosmos */
      App.fx('loki-cosmos', .95); await App.animar(2.7, (e, k) => { S.cosmo = e; S.chifre = Math.max(0, k - .55) / .45 * .8; if (k > .3 && Math.random() < .5) poeira(1); }, k => k * k * (3 - 2 * k));
      /* 3. dois olhos se abrem no escuro: primeiro uma fresta, depois de uma vez */
      App.fx('loki-olhos', 1); await App.animar(.55, e => { S.olho = .14 * e; S.brilho = .5 * e; }, E.sai); await dorme(.28); App.tremer(9, .4); await App.animar(.3, e => { S.olho = M(.14, 1, e); S.brilho = M(.5, 1.3, e); S.chifre = M(.8, 1, e); }, E.saiForte); await App.animar(.65, e => { S.brilho = M(1.3, .25, e); poeira(1); }, E.sai);
      await App.animar(.09, e => { S.olho = 1 - .92 * e; }, E.linear); await App.animar(.15, e => { S.olho = .08 + .92 * e; }, E.sai); await dorme(.2);
      /* 4. e um sorriso embaixo deles */
      const leg = App.$('#nero-fala'), diz = (ja, pt) => { App.$('b', leg).textContent = ja; App.$('span', leg).textContent = pt; leg.classList.add('sobe'); }, fala = (b, extra) => App.animar(b.length / 25, (e, k) => { const q = k * (b.length - 1), i = q | 0; S.fala = M(+b[i] / 9, +(b[i + 1] || 0) / 9, q - i); S.brilho = .25 + .35 * S.fala; extra?.(k); }, E.linear); leg.classList.add('verde');
      await App.animar(.6, e => { S.riso = e; S.olho = 1 - .28 * e; S.treme = 1.2 * e * (1 - e); }, E.saiForte);
      /* a voz debocha: risadinha, a fala com a cabeça tombando de um lado para o outro, uma piscada e a gargalhada */
      App.fx('loki-voz-1', 1); diz('フフフ…', 'Hu hu hu...'); dorme(1.2).then(() => diz('クズなりに、努力はしたようだな。', 'Pra um lixo... até que você se esforçou!'));
      await fala('00000002650008511017610078520034785578999987789562000000229998993699996417997889778686310000', k => { S.tomba = .13 * Math.sin(k * 8.5) * Math.min(1, k * 5); S.olho = .72 + .20 * Math.max(0, Math.sin(k * 11)); if (Math.random() < .3) poeira(1); });
      const t1 = S.tomba; await App.animar(.16, e => { S.pisca = .94 * e; S.tomba = M(t1, .10, e); }, E.sai); await dorme(.2); await App.animar(.18, e => { S.pisca = .94 * (1 - e); }, E.sai);
      App.fx('loki-voz-2', 1); diz('ハッハッハッハッハ！', 'Ha ha ha ha ha!'); const gargalha = fala('00000000056857998169983499956999339992237941008601000', k => { S.tomba = (.10 + .05 * Math.sin(k * 40)) * (1 - k); S.treme = 2.6 * S.fala; S.olho = .55 + .2 * k; if (S.fala > .8 && Math.random() < .3) App.tremer(6, .15); }); await dorme(1.45);
      /* 5. correntes de todos os lados, cada vez mais */
      App.fx('loki-correntes', 1); L.correntes(24, 1.7); gargalha.then(() => { S.fala = S.treme = S.tomba = 0; leg.classList.remove('sobe'); dorme(.5).then(() => leg.classList.remove('verde')); }); let bate = 0; await App.animar(2, (e, k) => { if (k * 9 > bate) { bate++; App.tremer(3 + bate * 1.3, .16); } S.brilho = .4 + .4 * k; }, E.linear);
      await App.animar(.75, (e, k) => { L.aperta(e); S.brilho = .8 + 1.6 * e; S.luz = 1.1 * e; S.treme = 5 * e; if (Math.random() < .5) App.tremer(5 + 13 * k, .12); }, E.entra);
      /* 6. tudo explode e a carta aparece */
      App.fx('loki-explode', 1); L.explode(); el.visibility = ''; som?.abaixa(1, .9); App.tremer(38, 1.4); App.clarao([.45, 1.15, .55], .8); S.treme = S.olho = S.riso = 0;
      P.anel({ x: R.x, y: R.y, ate: D * .72, vida: 1.2, cor: verde, larg: 66 * u }); P.anel({ x: R.x, y: R.y, ate: D * .48, vida: 1.5, cor: claro, larg: 12 * u, t: -.12 });
      P.solta(200, i => { const a = sorte(TAU), v = sorte(160, 1250) * u; return { x: R.x + Math.cos(a) * 24, y: R.y + Math.sin(a) * 24, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ar: 1.6, onda: 18, vida: sorte(1, 2.8), tam: i % 3 ? sorte(2, 7) * u : 2.2 * u, tipo: ['ponto', 'caco', 'faisca'][i % 3], gr: sorte(-6, 6), cor: i % 7 === 0 ? ouro : i % 4 ? verde : claro }; });
      App.animar(1.9, (e, k) => { const q = Math.max(0, (k - .2) / .8); F.forca = 1.2 * Math.min(1, q * 2.5) + .7 * Math.sin(Math.PI * q); F.escuro = 1 - .16 * e; S.luz = 1.1 * (1 - e); });
      App.animar(2.2, e => { S.abre = Math.max(.001, e); }, E.linear).then(L.fecha);
      const k = api.carta; await App.animar(1.6, e => { k.s.esc = M(.30, 1, e); k.pinta(); el.setProperty('--rz', M(14, 0, e) + 'deg'); }, E.saiForte); el.setProperty('--rz', '0deg');
    },
    continuo(c, dt) { /* chama verde sobe da moldura e estrelas piscam em volta */
      const R = c.ret; for (let n = espera(c, dt, 'a', .045); n--;) c.P.solta(1, () => { const p = c.P.contorno(R, Math.random(), sorte(0, 26) * c.u); return { x: p.x, y: p.y, vx: p.nx * sorte(6, 34) * c.u, vy: -sorte(26, 110) * c.u, onda: 26 * c.u, vida: sorte(1, 2.3), tam: sorte(2, 6.5) * c.u, tipo: Math.random() < .25 ? 'folha' : 'ponto', gr: sorte(-3, 3), cor: Math.random() < .25 ? '#d5ffd2' : '#2dff63', alfa: .75 }; });
      for (let n = espera(c, dt, 'k', .32); n--;) c.P.solta(1, () => { const p = c.P.contorno(R, Math.random(), sorte(20, 170) * c.u); return { x: p.x, y: p.y, vida: sorte(.6, 1.2), tam: sorte(9, 24) * c.u, tipo: 'estrela', cor: Math.random() < .3 ? '#e6b84a' : '#a8ffb0', alfa: .85 }; });
    }
  });
  /* FÉRIAS DE VERÃO: a onda cobre a tela, a praia aparece e a carta chega surfando (js/praia.js) */
  const mar = ['#ffffff', '#bff6ff', '#2fd0dc', '#ffd66b'];
  registrar('verao-praia', {
    prepara: () => App.praia.prepara(),
    sons: ['praia-onda', 'praia-volta', 'praia-musica', 'praia-gaivota', 'praia-surfe', 'praia-splash'],
    aura: `float a=atan(dir.y,dir.x);float ra=pow(max(sin(a*9.+t*.35),0.),3.)*(.55+.45*N(dir*5.+t*.3));float n=fbm(vec2(q.x*2.4+t*.35,q.y*2.4-t*.5)*1.6);float on=.5+.5*sin(d*9.-t*2.6+n*4.);
      return vec3(1.,.68,.22)*(ra*exp(-d*.75)*.75+exp(-d*2.2)*.55)+vec3(.05,.72,.84)*on*exp(-d*1.25)*smoothstep(.35,.75,n)*1.1+vec3(1.,.95,.80)*exp(-d*11.)*.75;`,
    forca: 1.1, escuro: .66, brilho: 2.6, giro: { dur: .1, voltas: 0 }, carga: async () => { }, impacto() { },
    async cinematica(c, api) {
      const Q = App.praia, S = Q.est, P = c.P, F = c.F, R = c.ret, u = c.u, el = c.el.style, som = App.som, A = App.mistura, E = App.E, W = innerWidth, H = innerHeight, k = api.carta, cx = k.s.x, cy = k.s.y, dorme = App.esperar, suave = v => v * v * (3 - 2 * v);
      const espuma = (q, x, y, v, larg = 30) => P.solta(q, i => { const a = -Math.PI / 2 + sorte(-1.25, 1.25), z = sorte(.25, 1) * v * u; return { x: x + sorte(-larg, larg) * u, y, vx: Math.cos(a) * z, vy: Math.sin(a) * z, g: 900 * u, ar: .7, vida: sorte(.6, 1.6), tam: i % 3 ? sorte(3, 10) * u : sorte(1.5, 3) * u, tipo: i % 3 ? 'ponto' : 'faisca', cor: mar[i % 4 === 3 ? 2 : i % 2] }; });
      /* 1. uma onda sobe e cobre tudo */
      Q.abre(); P.limpa(); som?.abaixa(.08, 1.2); App.fx('praia-onda', 1); App.tremer(5, 1.3); await App.animar(1.45, e => { S.onda = A(-.2, 1.32, e); }, suave);
      el.visibility = 'hidden'; F.aura = c.indice; F.forca = 0; F.tom = [1, .78, .34]; F.tinge = .8; F.escuro = 1; S.br = 1; S.dia = 1; S.palmas = .001; S.sol = .35;
      /* 2. ela recua e a praia está lá: sol, coqueiros, gaivotas */
      App.fx('praia-musica', .95); App.fx('praia-volta', .7); App.animar(1.7, e => { S.palmas = Math.max(.001, e); }, E.saiForte); App.animar(2.6, e => { S.sol = A(.35, 1, e); }, E.sai); App.animar(3.6, e => { S.bola = e; }, E.sai); await App.animar(1.7, e => { S.volta = Math.min(1, e * 4); S.onda = A(1.32, -.3, e); }, suave);
      App.fx('praia-gaivota', .75); await dorme(.75);
      /* 3. a carta vem surfando, ainda de costas */
      App.fx('praia-surfe', .9); el.visibility = ''; k.s.giro = 0; const e1 = Math.min(1, W / 900), mar0 = H * .66; let ult = 0;
      await App.animar(2.15, (e, q) => { const x = A(-W * .22 - k.larg * .4, cx, e), bal = Math.sin(q * 9) * (1 - q), y = A(mar0, cy + k.alt * .10, e * e) + bal * 26 * u - Math.sin(q * Math.PI) * 40 * u, esc = A(.34, .62, e); Object.assign(k.s, { x, y, esc, incl: 12 * Math.cos(q * 7) * (1 - q * .6) - 5, giro: Math.sin(q * 6) * 22 }); k.pinta(); S.px = x; S.py = y + k.alt * esc * .53; S.pa = -.10 + .13 * Math.cos(q * 7); S.prancha = Math.min(1, q * 6); S.crista = Math.min(1, q * 4) * (.75 + .25 * e); if (q > ult) { ult = q + .018; espuma(4, S.px - 210 * u * e1, S.py + 34 * u, 520); espuma(2, S.px + 250 * u * e1, S.py - 40 * u, 380); } }, k => 1 - (1 - k) ** 1.9);
      /* 4. salta da prancha, gira no ar e se mostra num esguicho */
      const s0 = { ...k.s }, px = S.px, py = S.py, pa = S.pa; App.fx('carta-sobe', .6); App.animar(1.2, e => { S.px = px + e * W * .95; S.py = py + e * e * H * .12; S.pa = pa + e * .5; S.crista = Math.max(0, 1 - e * 1.1); S.prancha = 1 - Math.max(0, e - .7) / .3; }, E.entra).then(() => { S.prancha = S.crista = 0; });
      await App.animar(.95, (e, q) => { Object.assign(k.s, { x: A(s0.x, cx, e), y: A(s0.y, cy, e) - Math.sin(q * Math.PI) * H * .13, esc: A(s0.esc, 1, e), incl: A(s0.incl, 0, e), giro: A(s0.giro, 540, e) }); k.pinta(); }, E.vai);
      k.s.giro = 180; k.pinta(); api.mostraFrente(); App.fx('praia-splash', 1); App.tremer(20, .9); App.clarao([1.1, 1, .72], .8);
      P.anel({ x: cx, y: cy, ate: Math.hypot(W, H) * .5, vida: 1.1, cor: '#bff6ff', larg: 46 * u }); P.anel({ x: cx, y: cy, ate: H * .42, vida: 1.3, cor: '#ffd66b', larg: 14 * u, t: -.1 });
      P.solta(190, i => { const a = sorte(TAU), v = sorte(220, 1350) * u, p = P.contorno(R, Math.random(), 2); return { x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260 * u, g: 760 * u, ar: 1.3, vida: sorte(.9, 2.3), tam: i % 3 ? sorte(3, 11) * u : sorte(1.4, 3) * u, tipo: i % 3 ? 'ponto' : 'faisca', cor: mar[i % 4] }; });
      F.forca = 1.4; App.animar(1.2, e => { F.forca = 1.4 - .3 * e; }); await dorme(2.1);
      /* 5. outra onda lava a praia e fica só a carta */
      som?.abaixa(1, 2.4); App.fx('praia-onda', .75, 1.12); S.volta = 0; await App.animar(1.15, e => { S.onda = A(-.2, 1.32, e); }, suave); if (Q.fica) S.br = .8; else { S.dia = 0; S.palmas = 0; } F.escuro = .66; F.forca = 1.1; App.fx('praia-volta', .6); await App.animar(1.35, e => { S.volta = Math.min(1, e * 4); S.onda = A(1.32, -.3, e); }, suave); Q.fecha();
    },
    continuo(c, dt) { /* respingos, brilhos de sol e bolhas subindo */
      const R = c.ret; for (let n = espera(c, dt, 'a', .10); n--;) c.P.solta(1, () => { const p = c.P.contorno(R, Math.random(), sorte(2, 40) * c.u); return { x: p.x, y: p.y, vx: p.nx * sorte(8, 40) * c.u, vy: -sorte(20, 80) * c.u, onda: 20 * c.u, vida: sorte(1.2, 2.6), tam: sorte(2, 7) * c.u, cor: mar[Math.random() * 4 | 0], alfa: .8 }; });
      for (let n = espera(c, dt, 's', .38); n--;) c.P.solta(1, () => { const p = c.P.contorno(R, Math.random(), 0); return { x: p.x, y: p.y, tipo: 'estrela', tam: sorte(24, 66) * c.u, vida: sorte(.5, .9), cor: '#ffe9a8' }; });
    }
  });
  registrar('helios-dragao', {
    prepara: () => App.dragao.prepara(),
    sons: ['dragao-racha', 'dragao-portal', 'dragao-voo', 'dragao-rugido', 'dragao-engole', 'dragao-carta', 'vidro-quebra', 'helios-voz'],
    aura: `float n=fbm(vec2(q.x*2.1+sin(q.y*1.4+t)*.4,q.y*1.8+t*1.7)*1.8);float a=atan(dir.y,dir.x)+t*.35;float es=pow(max(cos(a*4.),0.),60.)*exp(-r*.20)+pow(max(cos(a*4.+3.1416),0.),90.)*exp(-r*.42)*.6;float pu=.82+.18*sin(t*2.4);
      return vec3(.52,.08,1.)*(exp(-d*(3.3-2.8*n))*1.15*pu+exp(-pow((d-1.05-.05*sin(t))/.022,2.))*.55+exp(-pow((d-1.3)/.012,2.))*.35)+vec3(.80,.55,1.)*(es*.75*smoothstep(0.,.3,d)+exp(-d*12.)*.75*pu);`,
    forca: 1.2, escuro: .82, brilho: 2.6, giro: { dur: .1, voltas: 0 }, carga: async () => { }, impacto() { },
    async cinematica(c, api) {
      const V = App.vidro, G = App.dragao, S = G.est, P = c.P, F = c.F, R = c.ret, u = c.u, E = App.E, M = App.mistura, st = c.el.style, som = App.som, roxo = '#a23bff', lilas = '#ecd0ff', W = innerWidth, H = innerHeight;
      const poeira = (q, x, y, v) => P.solta(q, i => { const a = sorte(TAU), k = sorte(.2, 1) * v * u; return { x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, ar: 1.8, vida: sorte(.5, 1.7), tam: i % 3 ? sorte(3, 9) * u : 2 * u, tipo: ['ponto', 'caco', 'faisca'][i % 3], gr: sorte(-7, 7), cor: i % 4 ? roxo : lilas }; });
      /* 1. a carta racha e a luz roxa vaza por dentro */
      V.fotografa(api.carta, true); V.brilhar(0); P.limpa(); st.visibility = 'hidden'; api.mostraFrente(); som?.abaixa(.2, .5); F.aura = c.indice; const e0 = F.escuro, f0 = F.forca; F.tom = [.62, .22, 1];
      App.animar(1.2, e => { F.tinge = M(F.tinge, .95, e); F.escuro = M(e0, .72, e); F.forca = M(f0, .5, e); });
      for (const [q, f, z] of [[3, 7, .62], [9, 10, .50], [26, 14, .40], [70, 19, .55]]) { App.fx('dragao-racha', .9, sorte(.85, 1.15)); V.trinca(q); V.empurra(R.x, R.y, f * .42 * u); V.brilhar(1); App.tremer(f, .3); poeira(12 + q / 3, R.x + sorte(-.6, .6) * R.l, R.y + sorte(-.6, .6) * R.a, 420); const g0 = F.forca; await App.animar(z, e => { V.brilhar(1 - .35 * e); F.forca = g0 + .3 * (1 - e); }, E.sai); }
      await G.prepara(); const tem = G.abre(R.x, R.y); App.animar(.8, e => { F.forca = .9 * (1 - e); F.escuro = M(.72, .88, e); });
      /* 2. o portal abre e a carta estoura */
      App.fx('dragao-portal', .8); App.tremer(10, .8);
      /* o Helios grita o feitiço (só a voz, ele não aparece); no fim do grito a carta estoura e o dragão sai */
      { const el = App.$('#nero-fala'); App.fx('helios-voz', 1); App.$('b', el).textContent = '闇の炎に抱かれて消えろ！！'; App.$('span', el).textContent = 'Seja abraçado pelas chamas das trevas... e desapareça!!'; el.classList.add('roxa', 'sobe'); App.esperar(2.9).then(async () => { el.classList.remove('sobe'); await App.esperar(.5); el.classList.remove('roxa'); }); }
      await App.animar(1.55, (e, k) => { S.portal = e; V.brilhar(.65 + .35 * k); if (Math.random() < .12) App.tremer(4 + 10 * k, .22); if (Math.random() < .35) poeira(3, R.x + sorte(-.8, .8) * R.l, R.y + sorte(-.8, .8) * R.a, 500); }, E.passa);
      App.fx('vidro-quebra', .6, 1.15); V.explode(R.x, R.y, .62); App.clarao([.62, .25, 1.05], .7); App.tremer(20, .7); P.anel({ x: R.x, y: R.y, ate: H * .7, vida: 1, cor: roxo, larg: 40 * u }); poeira(110, R.x, R.y, 1100);
      if (tem) {
        /* 3. ele sai do portal e serpenteia em volta */
        const alvo = G.arcoEm(-6.5); App.fx('dragao-voo', .9); let som2 = false;
        await App.animar(4.3, (e, k) => { S.h = M(-2.4, alvo, e); S.boca = .10 + .10 * Math.sin(k * 21) + (k > .10 && k < .24 ? .35 * Math.sin((k - .10) / .14 * Math.PI) : 0); S.encara = Math.max(0, (k - .74) / .26) ** 2 * (3 - 2 * Math.max(0, (k - .74) / .26)); if (Math.random() < .5) P.solta(1, () => ({ x: sorte(W), y: H + 8, vx: sorte(-40, 40), vy: -sorte(80, 260), onda: 40, vida: sorte(1.5, 3), tam: sorte(2, 6) * u, cor: Math.random() < .3 ? lilas : roxo })); if (!som2 && k > .45) { som2 = true; App.fx('dragao-voo', .8, .82); } if (Math.random() < .05) App.tremer(5, .25); }, k => k < .5 ? k * (.8 + .4 * k) : 1 - (1 - k) * (1.2 - .4 * k) * (k > .5 ? 1 : 1));
        /* 4. recua, puxa o ar e ruge na cara da tela */
        som?.abaixa(.04, .3); await App.animar(.42, e => { S.h = alvo - .55 * e; S.boca = .18 * (1 - e); S.brasa = e * .5; });
        App.fx('dragao-rugido', 1); let n = 0; await App.animar(.24, e => { S.h = M(alvo - .55, alvo + .35, e); S.boca = e; S.brasa = .5 + e * .7; }, E.sai); App.clarao([.55, .22, .95], .6);
        await App.animar(2, (e, k) => { S.boca = 1 - .10 * Math.abs(Math.sin(k * 38)); S.brasa = 1.2 - .4 * k; if (k * 2 > n * .22) { n++; P.anel({ x: W / 2, y: H * .60, de: 30, ate: H * (.55 + .25 * Math.random()), vida: .75, cor: n % 2 ? roxo : lilas, larg: 26 * u, alfa: .55 }); App.tremer(24 * (1 - k * .55), .3); poeira(16, W / 2, H * .62, 1500); } }, E.linear);
        /* 5. o bote: a boca engole a câmera */
        App.fx('dragao-engole', 1); const h1 = S.h; await App.animar(.46, (e, k) => { S.h = M(h1, G.arcoEm(-1.1), e); S.mergulho = Math.min(1, k * 1.5); S.boca = 1; S.luz = 1 - .85 * k * k; }, E.entra);
      }
      F.escuro = 1; F.forca = 0; V.fim(); P.limpa(); G.fecha(); await App.esperar(.42);
      /* 6. do escuro, a carta */
      st.visibility = ''; App.fx('dragao-carta', 1); som?.abaixa(1, .9); App.clarao([.85, .45, 1.25], .95); App.tremer(28, 1.1);
      P.anel({ x: R.x, y: R.y, ate: Math.hypot(W, H) * .6, vida: 1.2, cor: roxo, larg: 60 * u }); P.anel({ ret: R, ate: 260 * u, vida: 1.5, cor: lilas, larg: 14 * u, t: -.15 }); poeira(190, R.x, R.y, 1500);
      App.animar(1.7, (e, k) => { F.forca = 1.2 * Math.min(1, k * 2.4) + .9 * Math.sin(Math.PI * k); F.escuro = 1 - .18 * e; }); const k0 = api.carta; await App.animar(1.6, e => { k0.s.esc = M(1.7, 1, e); k0.s.alfa = Math.min(1, e * 1.6); k0.pinta(); }, E.saiForte); k0.s.alfa = 1; k0.pinta();
    },
    continuo(c, dt) { /* energia arcana subindo e estrelas de quatro pontas */
      const R = c.ret; for (let n = espera(c, dt, 'a', .05); n--;) c.P.solta(1, () => { const l = Math.random() < .5 ? 1 : -1; return { x: R.x + l * (R.l + sorte(0, 70) * c.u), y: R.y + sorte(-.6, 1) * R.a, vy: -sorte(30, 120) * c.u, onda: 46 * c.u, vida: sorte(1.3, 2.8), tam: sorte(2, 6) * c.u, cor: Math.random() < .25 ? '#ecd0ff' : '#a23bff', alfa: .85 }; });
      for (let n = espera(c, dt, 's', .5); n--;) c.P.solta(1, () => { const p = c.P.contorno(R, Math.random(), sorte(0, 60) * c.u); return { x: p.x, y: p.y, tipo: 'estrela', tam: sorte(24, 64) * c.u, vida: sorte(.6, 1), cor: '#d9a8ff' }; });
    }
  });

  return { registrar, de: carta => reg[carta.efeito] || reg[App.raridade(carta.raridade).efeito] || reg.comum };
})();
