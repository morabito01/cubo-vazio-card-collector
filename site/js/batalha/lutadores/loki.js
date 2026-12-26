/* LOKI, o Deus da Trapaça. Habilidades: quadros = { quadro da animação: o que acontece nele } */
App.batalha.lutador({
  id: 'loki', nome: 'Loki', titulo: 'Deus da Trapaça', cartas: ['loki-mitica'], fx: 'golpeVerde', selo: 'seloVerde',
  cores: { principal: '#2dff63', clara: '#b8ffc4', escura: '#0b5a26' },
  atributos: { vida: 1010, anda: 2.75, recua: 2.1, pulo: 8.5, forca: 1 }, barras: { Força: 3, Velocidade: 5, Vida: 3, Magia: 5 },
  habilidades: [
    { nome: 'Ilusão Arcana', texto: 'Uma cópia avança e golpeia no lugar dele.', anim: 'hab1', custo: 25, recarga: 4, ia: [90, 330], icone: 'copia',
      comeca(p, l) { App.fx('nero-some', .7, 1.2); l.fx('cargaVerde', p.x + p.lado * 12, -56, { vida: 24, gira: 3, esc: .6 }); },
      quadros: { 9(p, l) { this.lanca(p, l, 50); }, 7(p, l) { this.lanca(p, l, 60); } },
      lanca(p, l, dano) { {
        App.fx('loki-olhos', .6, 1.3); l.fx('sopro', p.x + p.lado * 18, -46, { vida: 24 });
        l.ent({ dono: p, tipo: 'ilusao', x: p.x + p.lado * 20, lado: p.lado, vx: p.lado * 4.8, vida: 95, anim: 'corre', q: 0, alt: p.alt,
          passo(e, l) { const r = p.rival, d = Math.abs(r.x - e.x);
            if (e.anim === 'corre') { e.q = (e.t / 2 | 0) % App.batalha.quadros.loki.corre.length; if (e.t % 3 === 0) l.fantasma({ def: p.def, alt: p.alt, visual: [e.anim, e.q], x: e.x, y: 0, lado: e.lado }, '#2dff63'); if (d < 44 && r.corpo && (r.x - e.x) * e.lado > -10) { e.anim = 'forte'; e.t2 = 0; e.vx = e.lado * 1.4; App.fx('golpe-ar', .5); } if (r.ataque && App.batalha.motor.toca(r.ataque, [e.x - 13, -80, 26, 80])) { r.acertou = true; e.fim = true; } if (e.x < 10 || e.x > 630) e.fim = true; }
            else { e.t2++; e.vx *= .9; e.q = Math.min(15, 3 + (e.t2 / 1.8 | 0)); if (e.q >= 7 && !e.bateu) { e.bateu = true; const c = [e.lado > 0 ? e.x + 6 : e.x - 58, -72, 52, 60]; if (r.corpo && App.batalha.motor.toca(c, r.corpo)) r.recebe({ dano, trava: 28, guarda: 18, empurra: 4, para: 9, especial: 1, fx: 'golpeVerde', som: 'golpe-forte' }, p, e.x); } if (e.t2 > 22) e.fim = true; } },
          some(e, l) { l.fx('sopro', e.x, -46, { vida: 26 }); l.fx('anelVerde', e.x, -4, { vida: 16, esc: .35 }); App.fx('nero-some', .5, 1.4); } });
      } } },
    { nome: 'Golpe da Trapaça', texto: 'Some e reaparece colado no rival com um golpe mágico.', anim: 'hab2', custo: 35, recarga: 6, ia: [60, 400], icone: 'soco',
      comeca: () => App.fx('loki-olhos', .5, 1.5),
      quadros: {
        4(p, l) { l.fx('sopro', p.x, -46, { vida: 26 }); App.fx('nero-some', .8); p.some = 15; p.invulneravel = 17; },
        6(p, l) { const r = p.rival, atras = r.x - r.lado * 40, x = atras > 30 && atras < 610 ? atras : r.x + r.lado * 40; p.x = Math.max(24, Math.min(616, x)); p.lado = r.x >= p.x ? 1 : -1; p.some = 0; l.fx('sopro', p.x, -46, { vida: 24 }); App.fx('nero-surge', .6, 1.3); p.sombraT = 14; l.fx('raioVerde', p.x, -128, { vida: 12, tras: 1 }); },
        7(p, l) { l.fx('garraVerde', p.x + p.lado * 36, -50, { lado: p.lado, vida: 14, esc: .6 }); p.vx = p.lado * 5.5; p.acertou = false; p.golpe = { nome: 'trapaca', ativo: [7, 9], caixa: [6, -64, 48, 40], dano: 135, trava: 30, guarda: 18, empurra: 6, para: 12, peso: 1, especial: 1, lanca: 5.2, fx: 'golpeVerde', som: 'golpe-forte', aoAcertar(p, r, l) { l.fx('explosaoVerde', r.x, -58, { vida: 30, esc: .6, tras: 1 }); l.fx('anelVerde', r.x, -4, { vida: 20, esc: .6 }); } }; },
        10(p) { p.golpe = null; }
      } },
    { nome: 'Serpente de Engano', texto: 'Uma serpente verde alcança, enrola e esmaga o rival.', anim: 'hab3', custo: 60, recarga: 12, ia: [50, 260], pausa: 22, icone: 'serpente',
      comeca(p, l) { App.fx('loki-cosmos', .9, 1.6); l.fx('cargaVerde', p.x + p.lado * 4, -88, { vida: 34, gira: 3, esc: .8 }); },
      quadros: { 8(p, l) {
        App.fx('dragao-voo', .8, 1.4); l.tremer(4, 12); l.fx('anelVerde', p.x + p.lado * 20, -4, { vida: 20, esc: .5 }); l.fx('rachaVerde', p.x, 2, { vida: 44, esc: .6, tras: 1 }); l.clarao = { cor: '#2dff63', t: 0, vida: 6 };
        l.ent({ dono: p, tipo: 'serpente', x: p.x + p.lado * 26, y: -52, lado: p.lado, vx: p.lado * 5.6, vida: 150, trilha: [], fase: 'voa',
          passo(e, l) { const r = p.rival;
            if (e.fase === 'voa') { e.y = -44 + Math.sin(e.t * .24) * 13; e.trilha.unshift([e.x, e.y]); if (e.trilha.length > 44) e.trilha.pop(); if (e.t % 2) l.part({ x: e.x, y: e.y + (Math.random() - .5) * 18, vx: -e.lado * Math.random(), vy: -.3, vida: 22, cor: '#7dff93' });
              if (r.corpo && App.batalha.motor.toca([e.x - 16, e.y - 14, 32, 28], r.corpo)) { const k = r.recebe({ dano: 45, trava: 20, guarda: 22, empurra: 2, para: 10, especial: 1, fx: 'golpeVerde', som: 'dragao-engole' }, p, e.x - e.lado * 20); if (k === 'acertou' && !r.fora) { e.fase = 'enrola'; e.vx = 0; e.t = 0; e.vida = 96; r.y = 0; r.vai('dano', 'dano'); r.preso = { t: 80 }; } else if (k !== 'nada') e.fim = true; } else if (e.x < -30 || e.x > 670) e.fim = true; }
            else { e.x = r.x; if (e.t % 13 === 0 && e.t < 78 && !r.fora) { r.vida = Math.max(0, r.vida - 24); r.danoCombo += 24; r.brilha = 4; r.corBrilho = '#7dff93'; l.numero(r.x + (Math.random() - .5) * 24, -96, 24, '#7dff93'); App.fx('golpe-fraco', .5, .8); l.tremer(2, 6); l.avisa('dano', { quem: r }); if (r.fora) r.preso = null; }
              if (e.t === 80) { r.preso = null; r.recebe({ dano: 95, guarda: 0, quebra: 1, empurra: 5, para: 12, especial: 1, lanca: 6, fx: 'golpeVerde', som: 'loki-explode' }, p, r.x - e.lado); l.fx('explosaoVerde', r.x, -58, { vida: 36, esc: .95 }); l.fx('pilarVerde', r.x, -85, { vida: 26, esc: .7, tras: 1 }); l.fx('anelVerde', r.x, -4, { vida: 24, esc: .8 }); l.tremer(7, 18); e.fim = true; } } } });
      } } }
  ],
  /* a serpente do mundo, filha de Loki no mito nórdico */
  ultimate: { nome: 'Ira de Jormungandr', texto: 'Ilusões cercam o rival e a serpente do mundo sobe do chão para devorá-lo.', anim: 'ult', icone: 'circulo', grito: ['loki-cosmos', 'dragao-rugido'],
    quadros: {
      1(p, l) { l.fx('cargaVerde', p.x, -58, { vida: 30, gira: 3 }); App.fx('loki-olhos', .8); },
      8(p, l) { l.fx('raioVerde', p.x, -128, { vida: 16, tras: 1 }); l.fx('anelVerde', p.x, -4, { vida: 24, esc: .8 }); l.fx('rachaVerde', p.x, 2, { vida: 60, tras: 1 }); l.tremer(6, 14); App.fx('dragao-racha', .8, 1.2); },
      14(p, l) { App.fx('nero-surge', .8, 1.3); l.ent({ dono: p, tipo: 'ultLoki', fase: 'voa', x: p.x + p.lado * 22, lado: p.lado, vida: 90, clones: [], alt: p.alt, passo: (e, l) => App.batalha.lista.find(d => d.id === 'loki').ultimate.cena(e, l, p) }); }
    },
    cena(e, l, p) {
      const r = p.rival, { toca } = App.batalha.motor, T = e.t;
      if (e.fase === 'voa') {
        e.x += e.lado * 11; if (T % 2) l.fantasma({ def: p.def, alt: p.alt, visual: ['corre', T % 11], x: e.x, y: 0, lado: e.lado }, '#2dff63'); if (e.x < -30 || e.x > 670) e.fim = true;
        if (r.corpo && toca([e.x - 20, -54, 40, 54], r.corpo)) { const k = r.recebe({ dano: 45, trava: 30, guarda: 30, empurra: 4, para: 12, especial: 1, fx: 'golpeVerde', som: 'golpe-forte' }, p, e.x - e.lado * 22); l.fx('anelVerde', r.x, -4, { vida: 20, esc: .6 }); if (k !== 'acertou' || r.fora) { e.fim = true; return; }
          Object.assign(e, { fase: 'cena', t: 0, vida: 999, X0: r.x + e.lado * 66 }); if (e.X0 < 40 || e.X0 > 600) e.X0 = r.x - e.lado * 66; e.l2 = Math.sign(r.x - e.X0); l.ult = { n: 'circulo', t: 0, vida: 158, fundo: '#010805', foco: r }; p.segura = 150; p.invulneravel = 176; r.sofridosV = 0; r.vai('dano', 'dano'); App.fx('loki-cosmos', .8, 1.3); } return;
      }
      if (T < 126) { r.preso = { t: 3 }; r.y = -24 * Math.min(1, T / 18) + Math.sin(T * .2) * 2; }
      const L = [[-50, 0], [52, 0], [-46, -30], [48, -34], [-54, 0], [50, -26], [-44, -40], [46, 0]]; L.forEach(([x, y], i) => { if (T === 6 + i * 7) { e.clones.push({ x: r.x + x, y, lado: x < 0 ? 1 : -1, anim: y ? 'aereo' : i % 3 ? 'chute' : 'forte', q0: y ? 2 : 5, t: 0 }); l.fx('sopro', r.x + x, y - 46, { vida: 18, esc: .8, tras: 1 }); App.fx('golpe-ar', .5, 1.2); } if (T === 11 + i * 7) { l.dreno(r, 22, p, '#7dff93', 'golpe-fraco'); l.fx('golpeVerde', r.x - Math.sign(x) * -8, r.y - 58 + (i % 3 - 1) * 14, { vida: 14, esc: .8 }); l.tremer(3, 6); } }); for (const c of e.clones) c.t++; e.clones = e.clones.filter(c => c.t < 17);
      if (T === 66) { l.fx('rachaVerde', e.X0, 2, { vida: 80, tras: 1 }); l.tremer(7, 40); App.fx('dragao-racha', 1, .8); } if (T > 66 && T < 100 && T % 5 === 0) { l.fx('poeira', e.X0 + (Math.random() - .5) * 50, -3, { esc: 1.4 }); l.part({ x: e.X0, y: -4, vx: (Math.random() - .5) * 5, vy: -5 * Math.random() - 1, g: .2, vida: 40, cor: '#7dff93', tam: 2 }); }
      if (T === 74) { l.fx('anelVerde', e.X0, -4, { vida: 26, esc: .8 }); App.fx('dragao-voo', .9, .8); } if (T === 92) { App.fx('dragao-rugido', 1, 1.15); l.tremer(6, 24); }
      /* cabeça: sobe, encara, mergulha e morde */
      const s = k => 1 - (1 - k) ** 3, a = Math.max(0, Math.min(1, (T - 72) / 24)), m = Math.max(0, Math.min(1, (T - 114) / 11)); e.sy = T < 72 ? null : m ? -136 + (80 * m * m) : 90 - 226 * s(a) + Math.sin(T * .14) * 4 * a; e.sx = e.X0 - e.l2 * 16 * a + (r.x - e.X0 + e.l2 * 6) * m * m + (m ? 0 : Math.sin(T * .1) * 7 * a); e.sq = T < 88 ? 0 : T < 112 ? 1 : T < 125 ? 2 : 3; if (T > 128) e.sy += (T - 128) * 9;
      if (T === 126) { r.preso = null; l.clarao = { cor: '#a8ffb8', t: 0, vida: 12 }; r.recebe({ dano: 215, quebra: 1, empurra: 6, lanca: 8.4, para: 20, peso: 1, especial: 1, fx: 'golpeVerde', som: 'loki-explode' }, p, r.x - e.lado); App.fx('dragao-engole', 1); App.fx('ko', .7, 1.1); l.tremer(9, 40); l.fx('explosaoVerde', r.x, -66, { vida: 48, esc: 1.35 }); l.fx('pilarVerde', r.x, -121, { vida: 34, tras: 1 }); l.fx('anelVerde', r.x, -4, { vida: 34, esc: 1.2 }); l.fx('rachaVerde', r.x, 2, { vida: 70, tras: 1 }); for (let i = 0; i < 40; i++) { const q = Math.random() * 6.28, v = 1 + Math.random() * 7; l.part({ x: r.x, y: -50, vx: Math.cos(q) * v, vy: Math.sin(q) * v - 1, g: .14, vida: 30 + Math.random() * 30, cor: ['#2dff63', '#7dff93', '#f0fff0'][i % 3], tam: 1 + i % 3 }); } }
      if (T > 150) e.fim = true;
    }
  }
});
{
  const { magias, efeito, lutador, CHAO } = App.batalha.palco;
  magias.ultLoki = (e, X, frente, l) => {
    const g = App.batalha.palco.g; if (e.fase === 'voa') { if (frente) { g.globalAlpha = .9; lutador('loki', 'corre', (e.t / 2 | 0) % 11, X(e.x), CHAO, e.lado, e.alt); g.globalAlpha = .55; lutador('loki', 'corre', (e.t / 2 | 0) % 11, X(e.x), CHAO, e.lado, e.alt, '#1fc452'); g.globalAlpha = 1; } return; }
    if (frente) for (const c of e.clones) { const q = c.q0 + (c.t / 2 | 0), a = Math.min(1, c.t / 3, (17 - c.t) / 6), x = X(c.x) + (c.t < 5 ? c.lado * (c.t - 5) * 5 : 0); g.globalAlpha = a; lutador('loki', c.anim, q, x, CHAO + c.y, c.lado, e.alt); g.globalAlpha = a * .5; lutador('loki', c.anim, q, x, CHAO + c.y, c.lado, e.alt, '#1fc452'); g.globalAlpha = 1; }
    if (e.sy === null || e.sy === undefined || frente !== e.t >= 112) return; const bx = e.X0, by = 26, N = 11, hx = e.sx - e.l2 * (e.sq > 1 ? 40 : 14), hy = e.sy + (e.sq > 1 ? -44 : 52); if (hy < by) for (let i = 0; i <= N; i++) { const k = i / N, j = 1 - k, cx = bx + (e.sq > 1 ? -e.l2 * 46 : e.l2 * -34) , cy = Math.min(hy, by) - (e.sq > 1 ? 70 : -30), x = j * j * bx + 2 * j * k * cx + k * k * hx + Math.sin(e.t * .16 - i * .7) * 3, y = j * j * by + 2 * j * k * cy + k * k * hy; if (y < 22) efeito('escamona', 0, X(x), CHAO + y, e.l2, 1.05 - k * .2); } efeito('serpentona', e.sq, X(e.sx), CHAO + e.sy, e.l2, 1);
  }; magias.ultLoki.duas = true;
}
