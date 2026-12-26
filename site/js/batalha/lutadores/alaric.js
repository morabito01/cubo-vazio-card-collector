/* ALARIC, o demônio do capuz */
App.batalha.lutador({
  id: 'alaric', nome: 'Alaric', titulo: 'Demônio', cartas: ['alaric-mitica'], fx: 'golpeRubro', selo: 'seloRubro',
  cores: { principal: '#ff2b3c', clara: '#ffb09a', escura: '#5a0a12' },
  atributos: { vida: 1010, anda: 2.35, recua: 1.8, pulo: 8.1, forca: 1.02 }, barras: { Força: 5, Velocidade: 3, Vida: 5, Magia: 4 },
  passos: { hab2: 14, hab3: 17 },
  habilidades: [
    { nome: 'Fúria Sombria', texto: 'Uma onda vermelha e negra corta a arena à frente.', anim: 'hab1', custo: 25, recarga: 4, ia: [80, 340], icone: 'onda',
      comeca(p, l) { App.fx('carta-tensao', .7, .8); l.fx('cargaRubro', p.x - p.lado * 16, -62, { vida: 24, gira: 3, esc: .7 }); },
      quadros: { 7(p, l) {
        App.fx('corte-2', .9, .8); l.tremer(4, 10); l.fx('garraRubro', p.x + p.lado * 34, -48, { lado: p.lado, vida: 14, esc: .55 }); l.fx('anelRubro', p.x + p.lado * 16, -4, { vida: 18, esc: .5 });
        l.ent({ dono: p, tipo: 'onda', x: p.x + p.lado * 34, y: -40, lado: p.lado, vx: p.lado * 5.2, vida: 84,
          passo(e, l) { const r = p.rival; if (e.t % 6 === 2) l.fx('chamaRubra', e.x - e.lado * 10, -14, { vida: 34, gira: 3, tras: 1 }); if (e.t % 2) l.part({ x: e.x - e.lado * 20, y: -Math.random() * 78, vx: -e.lado * Math.random() * 1.5, vy: -.4, vida: 20, cor: Math.random() < .5 ? '#ff2b3c' : '#a01ec8', tam: 1 + (Math.random() < .3) }); const c = [e.lado > 0 ? e.x - 6 : e.x - 28, -72, 34, 66]; if (r.corpo && App.batalha.motor.toca(c, r.corpo)) { if (r.recebe({ dano: 95, trava: 28, guarda: 20, empurra: 7, para: 10, especial: 1, fx: 'golpeRubro', som: 'golpe-forte' }, p, e.x - e.lado * 30) !== 'nada') { e.fim = true; l.fx('anelRubro', r.x, -4, { vida: 20, esc: .6 }); l.fx('garraRubro', r.x, -52, { lado: e.lado, vida: 14, esc: .6 }); } } if (e.x < -40 || e.x > 680) e.fim = true; } });
      } } },
    { nome: 'Correntes Infernais', texto: 'Correntes brotam do chão, prendem e puxam o rival.', anim: 'hab2', custo: 35, recarga: 6, ia: [60, 230], icone: 'corrente',
      comeca(p, l) { App.fx('carta-sobe', .7, .8); l.fx('cargaRubro', p.x, -92, { vida: 24, gira: 3, esc: .6 }); },
      quadros: { 6(p, l) {
        App.fx('dragao-racha', .9); App.fx('loki-correntes', .7, 1.35); l.tremer(7, 16); l.fx('rachaRubro', p.x + p.lado * 26, 2, { vida: 70, tras: 1 }); l.fx('anelRubro', p.x + p.lado * 26, -4, { vida: 20, esc: .5 }); l.fx('poeira', p.x + p.lado * 26, -4, { esc: 1.6 });
        l.ent({ dono: p, tipo: 'correntes', x: p.x + p.lado * 44, x0: p.x, lado: p.lado, vida: 100, brotos: [], pego: null,
          passo(e, l) { const r = p.rival;
            if (!e.pego && e.t % 5 === 1 && e.brotos.length < 7) { const x = e.x0 + e.lado * (46 + e.brotos.length * 34); if (x > 6 && x < 634) { e.x = x; e.brotos.push({ x, t: 0 }); l.fx('pilarRubro', x, -40, { vida: 18, esc: .33, tras: 1 }); l.fx('poeira', x, -4); l.tremer(3, 5); for (let i = 0; i < 6; i++) l.part({ x, y: -2, vx: (Math.random() - .5) * 3, vy: -Math.random() * 4, g: .2, vida: 26, cor: i % 2 ? '#ff2b3c' : '#55456e', tam: 1 + i % 2 }); } else e.perigo = false; }
            for (const b of e.brotos) { b.t++; if (!e.pego && !e.usou && b.t > 3 && b.t < 13 && r.corpo && App.batalha.motor.toca([b.x - 15, -78, 30, 78], r.corpo)) { const k = r.recebe({ dano: 60, trava: 24, guarda: 20, empurra: 1, para: 9, especial: 1, fx: 'golpeRubro', som: 'loki-correntes' }, p, e.x0); if (k === 'acertou') { e.usou = true; if (!r.fora) { e.pego = r; e.t = 0; e.vida = 40; r.y = 0; r.vai('dano', 'dano'); r.preso = { t: 32 }; } } else if (k === 'bloqueou') e.usou = true; } }
            if (e.pego) { const a = e.x0 + e.lado * 52; r.x += (a - r.x) * .14; if (e.t === 31) { r.preso = null; r.recebe({ dano: 70, quebra: 1, trava: 30, empurra: 1.5, para: 9, peso: 1, especial: 1, fx: 'golpeRubro', som: 'golpe-forte' }, p, e.x0); e.pego = null; e.fim = true; } }
            if (!e.pego && e.brotos.length && e.brotos.at(-1).t > 24) e.fim = true; } });
      } } },
    { nome: 'Explosão Demoníaca', texto: 'Concentra energia no corpo e explode tudo em volta.', anim: 'hab3', custo: 60, recarga: 12, ia: [0, 86], pausa: 24, icone: 'explosao',
      comeca(p, l) { App.fx('lendaria-carga', .8, 1.7); p.armadura = 26; l.fx('cargaRubro', p.x, -54, { vida: 38, gira: 3, esc: 1.2 }); },
      sempre(p, l, q) { if (q < 9 && p.t % 2 === 0) { const a = Math.random() * 6.28, d = 40 + Math.random() * 40; l.part({ x: p.x + Math.cos(a) * d, y: -44 + Math.sin(a) * d * .8, vx: -Math.cos(a) * d / 15, vy: -Math.sin(a) * d * .8 / 15, vida: 15, cor: Math.random() < .3 ? '#ffe0c8' : '#ff2b3c', tam: 1 + (Math.random() < .4) }); } },
      quadros: { 9(p, l) {
        App.fx('abismo-volta', 1, 1.15); App.fx('dragao-rugido', .5, 1.2); l.tremer(13, 34); l.clarao = { cor: '#ff3040', t: 0, vida: 10 }; l.fx('explosao', p.x, -77, { vida: 46, esc: 1.25, frente: 1 }); l.fx('anelRubro', p.x, -4, { vida: 30, esc: 1.1 }); l.fx('rachaRubro', p.x, 2, { vida: 80, tras: 1 }); l.fx('pilarRubro', p.x, -115, { vida: 30, esc: .95, tras: 1 }); l.parar(5); for (let i = 0; i < 46; i++) { const a = Math.random() * 6.28, v = 1 + Math.random() * 6; l.part({ x: p.x, y: -46, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: .12, vida: 30 + Math.random() * 30, cor: ['#ff2b3c', '#ff7a5a', '#fff0dc', '#1a0610'][i % 4], tam: 1 + i % 3 }); }
        const r = p.rival; if (r.corpo && App.batalha.motor.toca([p.x - 104, -124, 208, 130], r.corpo)) r.recebe({ dano: 185, trava: 34, guarda: 26, empurra: 8, para: 14, peso: 1, especial: 1, lanca: 6.6, fx: 'golpeRubro', som: 'pacote-explode' }, p, p.x);
      } } }
  ],
  ultimate: { nome: 'Julgamento da Lua de Sangue', texto: 'Correntes crucificam o rival e o demônio colossal o rasga sob a lua vermelha.', anim: 'ult', icone: 'demonio', grito: ['risada', 'dragao-rugido'],
    quadros: {
      1(p, l) { l.fx('cargaRubro', p.x, -58, { vida: 30, gira: 3 }); App.fx('sangue-escoa', .7); },
      7(p, l) { l.fx('raioRubro', p.x, -128, { vida: 16, tras: 1 }); l.fx('anelRubro', p.x, -4, { vida: 24, esc: .8 }); l.tremer(6, 14); App.fx('dragao-racha', .8); },
      13(p, l) { App.fx('abismo-racha', 1, .8); l.tremer(8, 20); l.fx('rachaRubro', p.x + p.lado * 24, 2, { vida: 80, tras: 1 }); l.fx('anelRubro', p.x + p.lado * 20, -4, { vida: 24, esc: .8 }); l.ent({ dono: p, tipo: 'ultAlaric', fase: 'corre', x: p.x + p.lado * 26, lado: p.lado, vida: 90, passo: (e, l) => p.def.ultimate.cena(e, l, p) }); }
    },
    cena(e, l, p) {
      const r = p.rival, { toca } = App.batalha.motor, T = e.t;
      if (e.fase === 'corre') {
        e.x += e.lado * 9.5; if (T % 3 === 0) { l.fx('pilarRubro', e.x, -46, { vida: 20, esc: .38 }); l.fx('poeira', e.x, -3); l.tremer(3, 5); } if (e.x < -30 || e.x > 670) e.fim = true;
        if (r.corpo && toca([e.x - 20, -48, 40, 48], r.corpo)) { const k = r.recebe({ dano: 45, trava: 30, guarda: 30, empurra: 4, para: 12, especial: 1, fx: 'golpeRubro', som: 'loki-correntes' }, p, e.x - e.lado * 22); if (k !== 'acertou' || r.fora) { e.fim = true; return; } Object.assign(e, { fase: 'cena', t: 0, vida: 999 }); l.ult = { n: 'lua', t: 0, vida: 178, fundo: '#0a0105', foco: r }; p.segura = 172; p.invulneravel = 196; r.sofridosV = 0; r.vai('dano', 'dano'); App.fx('loki-correntes', 1, .8); App.fx('abismo-buraco', .7, 1.4); } return;
      }
      if (T < 146) { r.preso = { t: 3 }; r.y = -46 * (1 - (1 - Math.min(1, T / 26)) ** 3) + Math.sin(T * .16) * 1.6; } if (T === 30) App.fx('risada', 1, .9); if (T > 10 && T < 56 && T % 6 === 0) l.tremer(3, 6);
      [[62, 1], [80, -1], [98, 1]].forEach(([q, s], i) => { if (T === q - 5) { l.fx('garraRubro', r.x, r.y - 48, { lado: s, vida: 18, esc: 1.05 }); if (i === 2) l.fx('garraRubro', r.x, r.y - 48, { lado: -s, vida: 18, esc: 1.05 }); App.fx(['corte-1', 'corte-2', 'corte-3'][i], 1, .85); } if (T === q) { l.dreno(r, i === 2 ? 52 : 40, p, '#ff7a5a', 'golpe-forte'); l.fx('golpeRubro', r.x, r.y - 50, { vida: 18, esc: 1.2 }); l.tremer(7, 14); l.parar(5); for (let n = 0; n < 12; n++) l.part({ x: r.x, y: r.y - 50, vx: s * Math.random() * 6, vy: -4 + Math.random() * 6, g: .18, vida: 34, cor: n % 3 ? '#e01e30' : '#ff7a5a', tam: 1 + n % 2 }); } });
      if (T === 112) { App.fx('dragao-rugido', 1, .85); l.tremer(7, 30); l.fx('rachaRubro', r.x, 2, { vida: 70, tras: 1 }); } if (T === 122) { l.fx('pilarRubro', r.x, -132, { vida: 34, esc: 1.1 }); App.fx('abismo-volta', .9); } if (T > 122 && T < 144 && T % 5 === 0) l.dreno(r, 13, p, '#ffb09a', 'golpe-fraco');
      if (T === 146) { r.preso = null; l.clarao = { cor: '#ff5a5a', t: 0, vida: 12 }; r.recebe({ dano: 190, quebra: 1, empurra: 6, lanca: 8.4, para: 20, peso: 1, especial: 1, fx: 'golpeRubro', som: 'pacote-explode' }, p, r.x - e.lado); App.fx('ko', .8); l.tremer(9, 40); l.fx('explosao', r.x, -84, { vida: 52, esc: 1.45 }); l.fx('anelRubro', r.x, -4, { vida: 34, esc: 1.25 }); for (let i = 0; i < 44; i++) { const q = Math.random() * 6.28, v = 1 + Math.random() * 7; l.part({ x: r.x, y: -60, vx: Math.cos(q) * v, vy: Math.sin(q) * v - 1, g: .14, vida: 30 + Math.random() * 30, cor: ['#ff2b3c', '#ff7a5a', '#fff0dc', '#1a0610'][i % 4], tam: 1 + i % 3 }); } }
      e.boca = T > 108 ? 1 : 0; if (T > 172) e.fim = true;
    }
  }
});
{
  const { magias, efeito, corrente, CHAO } = App.batalha.palco;
  magias.ultAlaric = (e, X, frente) => {
    if (e.fase !== 'cena') return; const g = App.batalha.palco.g, T = e.t, r = e.dono.rival; if (!frente) { const k = Math.min(1, Math.max(0, (T - 12) / 40)), a = Math.min(1, k * 1.4, (172 - T) / 20); if (a > 0) { g.globalAlpha = a; efeito('demonio', e.boca, 240 + (X(r.x) - 240) * .5, CHAO - 122 + 150 * (1 - k) ** 3 + Math.sin(T * .09) * 3, 1, 1); g.globalAlpha = 1; } }
    if (T < 146) { const x = X(r.x), y = CHAO + r.y - 48, k = Math.min(1, T / 12); for (const [dx, dy] of frente ? [[-170, 60], [170, 60]] : [[-190, -170], [190, -170]]) { const ax = x + dx, ay = y + dy; corrente(ax, ay, ax + (x + Math.sign(dx) * 9 - ax) * k, ay + (y + Math.sign(dy) * 8 - ay) * k, T); } if (frente && k === 1) for (let v = 0; v < 2; v++) corrente(x - 17, y - 8 + v * 22, x + 17, y - 4 + v * 22, T, 1); }
  }; magias.ultAlaric.duas = true;
}
