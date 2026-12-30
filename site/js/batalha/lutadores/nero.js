/* NERO, o Deus das Lâminas: luta só com a katana, tudo em azul */
{
  const B = App.batalha, G = B.motor.GOLPES, { toca } = B.motor, azul = ['#2f7df0', '#86d0ff', '#f2fbff'], faisca = (l, x, y, n, f = 6) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 1 + Math.random() * f; l.part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: .14, vida: 22 + Math.random() * 26, cor: azul[i % 3], tam: 1 + (i % 4 === 0) }); } };
  B.lutador({
    id: 'nero', nome: 'Nero', titulo: 'O Deus das Lâminas', cartas: ['nero-mitica'], fx: 'golpeAzul', selo: 'seloAzul', alcance: 60,
    cores: { principal: '#2d8bff', clara: '#8fd6ff', escura: '#0a1f52' }, rosto: 'object-position:50% 12%;transform:scale(2.5);transform-origin:84% 30%', faixa: { height: '330%', top: '-38%' },
    atributos: { vida: 935, anda: 2.6, recua: 2, pulo: 8.4, forca: .98 }, barras: { Força: 4, Velocidade: 5, Vida: 3, Magia: 4 },
    passos: { hab2: 13, hab3: 15, embainha: 40 }, ritmo: { embainha: 2 },
    golpes: {
      fraco: { ...G.fraco, caixa: [10, -76, 57, 42], dano: 27, som: 'golpe-fraco', fx: 'golpeAzul', lamina: 1 },
      forte: { ...G.forte, caixa: [2, -100, 74, 100], dano: 66, som: 'golpe-forte', fx: 'golpeAzul', lamina: 1 },
      chute: { ...G.chute, caixa: [2, -116, 66, 104], dano: 49, som: 'golpe-forte', fx: 'golpeAzul', lanca: 4.6, empurra: 4, lamina: 1 },
      aereo: { ...G.aereo, caixa: [-6, -74, 72, 78], dano: 47, fx: 'golpeAzul', lamina: 1 }
    },
    habilidades: [
      { nome: 'Corte Lunar', texto: 'Um corte solta uma lua azul que atravessa a arena.', anim: 'hab1', custo: 25, recarga: 4, ia: [90, 350], icone: 'lua',
        comeca(p, l) { App.fx('nero-surge', .5, 1.5); l.fx('cargaAzul', p.x - p.lado * 20, -30, { vida: 24, gira: 3, esc: .7 }); },
        quadros: { 7(p, l) {
          App.fx('corte-2', 1, .9); App.fx('nero-some', .5, 1.3); l.tremer(4, 10); l.fx('anelAzul', p.x + p.lado * 16, -4, { vida: 18, esc: .5 });
          l.ent({ dono: p, tipo: 'luaCorte', x: p.x + p.lado * 40, lado: p.lado, vx: p.lado * 6.2, vida: 90, passo(e, l) { const r = p.rival; if (e.t % 2) l.part({ x: e.x - e.lado * 14, y: -10 - Math.random() * 90, vx: -e.lado * Math.random() * 2, vy: -.3, vida: 20, cor: azul[e.t % 3], tam: 1 }); const c = [e.lado > 0 ? e.x - 6 : e.x - 26, -98, 32, 90]; if (r.corpo && toca(c, r.corpo) && r.recebe({ dano: 88, trava: 28, guarda: 20, empurra: 7, para: 10, especial: 1, fx: 'golpeAzul', som: 'golpe-forte' }, p, e.x - e.lado * 30) !== 'nada') { e.fim = true; App.fx('corte-1', .7); l.fx('talho2', r.x, -56, { lado: e.lado, vida: 16, esc: .8 }); l.fx('anelAzul', r.x, -4, { vida: 20, esc: .6 }); faisca(l, r.x, -54, 14); } if (e.x < -40 || e.x > 680) e.fim = true; } });
        } } },
      { nome: 'Passo do Relâmpago', texto: 'Guarda a espada, atravessa o rival num piscar e o corte só explode depois.', anim: 'hab2', custo: 35, recarga: 6, ia: [50, 200], icone: 'talho',
        comeca(p, l) { App.fx('carta-tensao', .7, 1.3); l.fx('cargaAzul', p.x + p.lado * 6, -34, { vida: 24, gira: 3, esc: .7 }); },
        quadros: { 7(p, l) {
          const r = p.rival, x0 = p.x, d = (r.x - x0) * p.lado, pega = d > -10 && d < 205; let x = pega ? r.x + p.lado * 62 : x0 + p.lado * 175; x = Math.max(l.borda + 4, Math.min(640 - l.borda - 4, x)); App.fx('nero-some', 1, 1.2); App.fx('corte-3', 1, 1.1); l.tremer(4, 10);
          for (let i = 0; i < 6; i++) { p.x = x0 + (x - x0) * i / 6; l.fantasma(p, i % 2 ? '#2d8bff' : '#8fd6ff'); } p.x = x; p.invulneravel = 16; p.sombraT = 12; l.fx('soproAzul', x0, -46, { vida: 24, tras: 1 }); l.fx('raioAzul', x0, -128, { vida: 12, tras: 1 }); l.fx('talho1', (x0 + x) / 2, -50, { lado: p.lado, vida: 22, esc: Math.min(1.15, .5 + Math.abs(x - x0) / 300) }); l.fx('poeira', x, -3, { esc: 1.2 });
          if (pega) l.ent({ dono: p, tipo: 'espera', x: r.x, vida: 14, perigo: true, passo(e, l) { e.x = r.x; if (e.t === 13 && r.corpo) { const k = r.recebe({ dano: 116, trava: 30, guarda: 20, empurra: 4, para: 14, peso: 1, especial: 1, lanca: 5.4, fx: 'golpeAzul', som: 'golpe-forte' }, p, x0); App.fx('vidro-quebra', .7, 1.3); [0, 1, 2].forEach(i => l.fx('talho' + i, r.x, -56, { lado: i % 2 ? 1 : -1, vida: 18, esc: .85 })); if (k === 'acertou') l.fx('explosaoAzul', r.x, -58, { vida: 30, esc: .6, tras: 1 }); faisca(l, r.x, -54, 22); } } });
        } } },
      { nome: 'Dança das Mil Lâminas', texto: 'Sete katanas de luz surgem no ar e caçam o rival uma a uma.', anim: 'hab3', custo: 60, recarga: 12, ia: [60, 330], pausa: 22, icone: 'espadas',
        comeca(p, l) { App.fx('nero-surge', .9); l.fx('cargaAzul', p.x + p.lado * 8, -96, { vida: 34, gira: 3, esc: .8 }); },
        quadros: { 5(p, l) {
          App.fx('vidro-trinca', .7, 1.2); l.fx('anelAzul', p.x, -4, { vida: 22, esc: .7 }); const E = Array.from({ length: 7 }, (_, i) => { const a = -2.95 + i * .46; return { x: p.x + Math.cos(a) * 62, y: -66 + Math.sin(a) * 58, a: 1.57, i, t: 0 }; });
          l.ent({ dono: p, tipo: 'espadas', x: p.x, vida: 170, lista: E, passo(e, l) { const r = p.rival;
            for (const s of [...e.lista]) { s.t++; if (!s.voa) { const al = Math.atan2(r.y - 50 - s.y, r.x - s.x), k = Math.min(1, s.t / 16); s.a = 1.57 + (((al - 1.57 + 9.42) % 6.28) - 3.14) * k; if (e.t > 24 + s.i * 6) { s.voa = true; s.vx = Math.cos(al) * 11.5; s.vy = Math.sin(al) * 11.5; s.a = al; App.fx('golpe-ar', .7, 1.4); } continue; }
              s.x += s.vx; s.y += s.vy; if (e.t % 2) l.part({ x: s.x, y: s.y, vx: 0, vy: 0, vida: 14, cor: azul[e.t % 3], tam: 1 }); const fim = s.i === 6; e.x = s.x; if (r.corpo && toca([s.x - 12, s.y - 12, 24, 24], r.corpo)) { r.recebe(fim ? { dano: 78, trava: 30, guarda: 20, empurra: 6, para: 12, peso: 1, especial: 1, lanca: 6, fx: 'golpeAzul', som: 'golpe-forte' } : { dano: 24, trava: 18, guarda: 12, empurra: .8, para: 3, ar: 1, especial: 1, fx: 'golpeAzul', som: 'golpe-fraco' }, p, s.x - s.vx * 3); App.fx('corte-1', .5, 1.3); if (fim) { l.fx('explosaoAzul', r.x, -58, { vida: 36, esc: .95 }); l.fx('pilarAzul', r.x, -85, { vida: 26, esc: .7, tras: 1 }); l.fx('anelAzul', r.x, -4, { vida: 24, esc: .8 }); faisca(l, r.x, -56, 26); } e.lista.splice(e.lista.indexOf(s), 1); } else if (s.y > 6 || s.x < -40 || s.x > 680) { if (s.y > 6) { l.fx('poeira', s.x, -3, { esc: .8 }); faisca(l, s.x, -4, 5, 3); } e.lista.splice(e.lista.indexOf(s), 1); } }
            if (!e.lista.length) e.fim = true; } });
        } } }
    ],
    ultimate: { nome: 'Mil Cortes do Luar', texto: 'Some na luz da lua, corta o rival de todos os lados e só guarda a espada quando já acabou.', anim: 'ult', icone: 'luar', grito: ['nero-surge', 'corte-3'],
      quadros: {
        2(p, l) { l.fx('cargaAzul', p.x + p.lado * 6, -34, { vida: 34, gira: 3 }); App.fx('carta-tensao', .9); },
        9(p, l) { l.fx('raioAzul', p.x, -128, { vida: 16, tras: 1 }); l.fx('anelAzul', p.x, -4, { vida: 24, esc: .8 }); l.fx('rachaAzul', p.x, 2, { vida: 60, tras: 1 }); l.tremer(6, 14); App.fx('dragao-racha', .7, 1.3); },
        14(p, l) { App.fx('corte-3', 1, .8); App.fx('nero-some', .9); l.tremer(5, 12); l.ent({ dono: p, tipo: 'ultNero', fase: 'voa', x: p.x + p.lado * 34, lado: p.lado, alt: p.alt, vida: 80, vultos: [], chuva: [], passo: (e, l) => p.def.ultimate.cena(e, l, p) }); }
      },
      cena(e, l, p) {
        const r = p.rival, T = e.t;
        if (e.fase === 'voa') { e.x += e.lado * 12; if (T % 2) l.fantasma({ def: p.def, alt: p.alt, visual: ['ult', 16], x: e.x - e.lado * 20, y: 0, lado: e.lado }, '#2d8bff'); if (e.x < -30 || e.x > 670) e.fim = true;
          if (r.corpo && toca([e.x - 22, -54, 44, 54], r.corpo)) { const k = r.recebe({ dano: 42, trava: 30, guarda: 30, empurra: 4, para: 12, especial: 1, fx: 'golpeAzul', som: 'golpe-forte' }, p, e.x - e.lado * 24); l.fx('talho1', r.x, -52, { lado: e.lado, vida: 16, esc: .9 }); if (k !== 'acertou' || r.fora) { e.fim = true; return; } Object.assign(e, { fase: 'cena', t: 0, vida: 999 }); l.ult = { n: 'luaAzul', t: 0, vida: 196, fundo: '#02040c', luz: '#1d52a4', foco: r }; p.segura = 190; p.invulneravel = 214; p.some = 112; r.sofridosV = 0; r.vai('dano', 'dano'); l.fx('soproAzul', p.x, -46, { vida: 30 }); App.fx('nero-some', 1, .8); App.fx('abismo-fumaca', .6); } return; }
        if (T < 150) { r.preso = { t: 3 }; if (T < 40) r.x += Math.max(-5, Math.min(5, Math.max(130, Math.min(510, r.x)) - r.x)); r.y = -22 * Math.min(1, T / 16) + Math.sin(T * .18) * 1.6; } const cy = r.y - 50;
        /* doze cortes: o Nero só aparece por um instante a cada um */
        if (T >= 8 && T < 80 && (T - 8) % 6 === 0) { const i = (T - 8) / 6, s = i % 2 ? 1 : -1; l.fx('talho' + i % 3, r.x + (i % 5 - 2) * 5, cy + (i % 4 - 1.5) * 9, { lado: s, vida: 18, esc: .82 + (i % 3) * .1 }); l.dreno(r, 13, p, '#8fd6ff', i % 2 ? 'golpe-fraco' : null); App.fx(['corte-1', 'corte-2', 'corte-3'][i % 3], .75, 1 + (i % 4) * .08); l.tremer(3, 5); faisca(l, r.x, cy, 4); e.vultos.push({ x: r.x - s * (44 + i % 3 * 8), y: [0, -34, -10, -48][i % 4], lado: s, anim: ['forte', 'chute', 'fraco', 'aereo'][i % 4], q0: [6, 6, 3, 4][i % 4], t: 0 }); }
        for (const v of e.vultos) v.t++; e.vultos = e.vultos.filter(v => v.t < 13);
        /* chuva de katanas e a colossal */
        if (T >= 80 && T < 100 && T % 3 === 0) e.chuva.push({ x: r.x + (Math.random() - .5) * 190, y: -270, v: 15 + Math.random() * 4 }); for (const c of e.chuva) { if (c.y < -40) { c.y += c.v; if (c.y >= -40) { c.y = -40; l.fx('poeira', c.x, -3); faisca(l, c.x, -4, 5, 3); App.fx('corte-1', .35, 1.5); l.tremer(2, 4); } } }
        if (T >= 92 && T <= 101) e.colossal = -330 + (T - 92) / 9 * 214; if (T === 101) { l.dreno(r, 48, p, '#f2fbff', 'golpe-forte'); l.clarao = { cor: '#cfeaff', t: 0, vida: 9 }; l.tremer(9, 26); App.fx('dragao-racha', 1, 1.1); l.fx('rachaAzul', r.x, 2, { vida: 90, tras: 1 }); l.fx('anelAzul', r.x, -4, { vida: 30, esc: 1.1 }); l.fx('pilarAzul', r.x, -121, { vida: 26, tras: 1 }); faisca(l, r.x, -20, 26); }
        /* reaparece atrás, de costas, guardando a espada */
        if (T === 108) { let x = r.x + e.lado * 74; if (x < l.borda + 6 || x > 634 - l.borda) x = r.x - e.lado * 74; p.x = x; p.lado = x > r.x ? 1 : -1; p.some = 0; p.anim = 'embainha'; p.t = 0; l.fx('soproAzul', x, -46, { vida: 26, tras: 1 }); App.fx('nero-surge', .7, 1.2); }
        if (T === 144) { App.fx('bloqueio', 1, 1.6); App.fx('vidro-trinca', 1); l.parar(16); }
        if (T === 150) { r.preso = null; l.clarao = { cor: '#bfe4ff', t: 0, vida: 12 }; r.recebe({ dano: 196, quebra: 1, empurra: 6, lanca: 8.4, para: 20, peso: 1, especial: 1, fx: 'golpeAzul', som: 'vidro-quebra' }, p, r.x + p.lado); App.fx('ko', .8, 1.1); App.fx('pacote-explode', .8); l.tremer(9, 40); for (let i = 0; i < 6; i++) l.fx('talho' + i % 3, r.x + (i - 2.5) * 12, -58 + (i % 2 ? 12 : -12), { lado: i % 2 ? 1 : -1, vida: 22 + i * 2, esc: 1 }); l.fx('explosaoAzul', r.x, -66, { vida: 48, esc: 1.4, tras: 1 }); l.fx('anelAzul', r.x, -4, { vida: 34, esc: 1.25 }); faisca(l, r.x, -56, 44, 8); e.colossal = null; e.chuva = []; }
        if (T > 190) e.fim = true;
      }
    }
  });
  const { magias, efeito, lutador, CHAO } = B.palco, gira = (n, x, y, a, esc = 1) => { const g = B.palco.g; g.save(); g.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2); g.rotate(a); efeito(n, 0, 0, 0, 1, esc); g.restore(); };
  magias.luaCorte = (e, X, frente) => { const g = B.palco.g, i = e.t / 4 | 0, k = Math.min(1, e.t / 6); if (!frente) return; g.globalAlpha = .3; efeito('luaCorte', i % 6, X(e.x - e.lado * 30), CHAO - 54, e.lado, k * .86); g.globalAlpha = .6; efeito('luaCorte', (i + 2) % 6, X(e.x - e.lado * 15), CHAO - 54, e.lado, k * .94); g.globalAlpha = 1; efeito('luaCorte', i % 6, X(e.x), CHAO - 54, e.lado, k); };
  magias.espadas = (e, X, frente) => { if (!frente) return; const g = B.palco.g; for (const s of e.lista) { const k = Math.min(1, s.t / 8); if (s.voa) { g.globalAlpha = .35; gira('espada', X(s.x - s.vx * 1.6), CHAO + s.y - s.vy * 1.6, s.a - 1.57, .62); } g.globalAlpha = k; gira('espada', X(s.x), CHAO + s.y + (s.voa ? 0 : Math.sin(e.t * .16 + s.i) * 2), s.a - 1.57, .62); g.globalAlpha = 1; } };
  magias.ultNero = (e, X, frente) => {
    const g = B.palco.g; if (e.fase === 'voa') { if (frente) { efeito('luaCorte', (e.t / 3 | 0) % 6, X(e.x), CHAO - 40, e.lado, .78); g.globalAlpha = .8; lutador('nero', 'ult', 16, X(e.x - e.lado * 26), CHAO, e.lado, e.alt); g.globalAlpha = 1; } return; }
    if (!frente) { for (const c of e.chuva) efeito('espada', 0, X(c.x), CHAO + c.y, c.x > e.dono.rival.x ? 1 : -1, .9); return; }
    for (const v of e.vultos) { const a = Math.min(1, v.t / 2, (13 - v.t) / 6); g.globalAlpha = a; lutador('nero', v.anim, v.q0 + (v.t / 3 | 0), X(v.x), CHAO + v.y, v.lado, e.alt); g.globalAlpha = a * .4; lutador('nero', v.anim, v.q0 + (v.t / 3 | 0), X(v.x), CHAO + v.y, v.lado, e.alt, '#2d8bff'); g.globalAlpha = 1; }
    if (e.colossal !== null && e.colossal !== undefined) efeito('espadona', 0, X(e.dono.rival.x), CHAO + e.colossal, 1, 1);
  }; magias.ultNero.duas = true;
}
