/* LOKI, o Deus da Trapaça. Habilidades: quadros = { quadro da animação: o que acontece nele } */
App.batalha.lutador({
  id: 'loki', nome: 'Loki', titulo: 'Deus da Trapaça', cartas: ['loki-mitica'], fx: 'golpeVerde',
  cores: { principal: '#2dff63', clara: '#b8ffc4', escura: '#0b5a26' },
  atributos: { vida: 1010, anda: 2.75, recua: 2.1, pulo: 8.5, forca: 1 }, barras: { Força: 3, Velocidade: 5, Vida: 3, Magia: 5 },
  habilidades: [
    { nome: 'Ilusão Arcana', texto: 'Uma cópia avança e golpeia no lugar dele.', anim: 'hab1', custo: 25, recarga: 4, ia: [90, 330], icone: 'copia',
      comeca: () => App.fx('nero-some', .7, 1.2),
      quadros: { 7(p, l) {
        App.fx('loki-olhos', .6, 1.3); l.fx('sopro', p.x + p.lado * 18, -46, { vida: 24 });
        l.ent({ dono: p, tipo: 'ilusao', x: p.x + p.lado * 20, lado: p.lado, vx: p.lado * 4.8, vida: 95, anim: 'corre', q: 0, alt: p.alt,
          passo(e, l) { const r = p.rival, d = Math.abs(r.x - e.x);
            if (e.anim === 'corre') { e.q = (e.t / 2 | 0) % App.batalha.quadros.loki.corre.length; if (e.t % 3 === 0) l.fantasma({ def: p.def, alt: p.alt, visual: [e.anim, e.q], x: e.x, y: 0, lado: e.lado }, '#2dff63'); if (d < 44 && r.corpo && (r.x - e.x) * e.lado > -10) { e.anim = 'forte'; e.t2 = 0; e.vx = e.lado * 1.4; App.fx('golpe-ar', .5); } if (r.ataque && App.batalha.motor.toca(r.ataque, [e.x - 13, -80, 26, 80])) { r.acertou = true; e.fim = true; } if (e.x < 10 || e.x > 630) e.fim = true; }
            else { e.t2++; e.vx *= .9; e.q = Math.min(15, 3 + (e.t2 / 1.8 | 0)); if (e.q >= 7 && !e.bateu) { e.bateu = true; const c = [e.lado > 0 ? e.x + 6 : e.x - 58, -72, 52, 60]; if (r.corpo && App.batalha.motor.toca(c, r.corpo)) r.recebe({ dano: 105, trava: 28, guarda: 18, empurra: 5.4, para: 9, especial: 1, fx: 'golpeVerde', som: 'golpe-forte' }, p, e.x); } if (e.t2 > 22) e.fim = true; } },
          some(e, l) { l.fx('sopro', e.x, -46, { vida: 26 }); App.fx('nero-some', .5, 1.4); } });
      } } },
    { nome: 'Golpe da Trapaça', texto: 'Some e reaparece colado no rival com um golpe mágico.', anim: 'hab2', custo: 35, recarga: 6, ia: [60, 400], icone: 'soco',
      comeca: () => App.fx('loki-olhos', .5, 1.5),
      quadros: {
        4(p, l) { l.fx('sopro', p.x, -46, { vida: 26 }); App.fx('nero-some', .8); p.some = 15; p.invulneravel = 17; },
        6(p, l) { const r = p.rival, atras = r.x - r.lado * 40, x = atras > 30 && atras < 610 ? atras : r.x + r.lado * 40; p.x = Math.max(24, Math.min(616, x)); p.lado = r.x >= p.x ? 1 : -1; p.some = 0; l.fx('sopro', p.x, -46, { vida: 24 }); App.fx('nero-surge', .6, 1.3); p.sombraT = 14; },
        7(p) { p.vx = p.lado * 5.5; p.acertou = false; p.golpe = { nome: 'trapaca', ativo: [7, 9], caixa: [6, -64, 48, 40], dano: 135, trava: 30, guarda: 18, empurra: 6, para: 12, peso: 1, especial: 1, lanca: 5.2, fx: 'golpeVerde', som: 'golpe-forte' }; },
        10(p) { p.golpe = null; }
      } },
    { nome: 'Serpente de Engano', texto: 'Uma serpente verde alcança, enrola e esmaga o rival.', anim: 'hab3', custo: 60, recarga: 12, ia: [50, 260], pausa: 22, icone: 'serpente',
      comeca: () => App.fx('loki-cosmos', .9, 1.6),
      quadros: { 8(p, l) {
        App.fx('dragao-voo', .8, 1.4); l.tremer(4, 12); l.clarao = { cor: '#2dff63', t: 0, vida: 6 };
        l.ent({ dono: p, tipo: 'serpente', x: p.x + p.lado * 26, y: -52, lado: p.lado, vx: p.lado * 5.6, vida: 150, trilha: [], fase: 'voa',
          passo(e, l) { const r = p.rival;
            if (e.fase === 'voa') { e.y = -44 + Math.sin(e.t * .24) * 13; e.trilha.unshift([e.x, e.y]); if (e.trilha.length > 44) e.trilha.pop(); if (e.t % 2) l.part({ x: e.x, y: e.y + (Math.random() - .5) * 18, vx: -e.lado * Math.random(), vy: -.3, vida: 22, cor: '#7dff93' });
              if (r.corpo && App.batalha.motor.toca([e.x - 16, e.y - 14, 32, 28], r.corpo)) { const k = r.recebe({ dano: 45, trava: 20, guarda: 22, empurra: 2, para: 10, especial: 1, fx: 'golpeVerde', som: 'dragao-engole' }, p, e.x - e.lado * 20); if (k === 'acertou' && !r.fora) { e.fase = 'enrola'; e.vx = 0; e.t = 0; e.vida = 96; r.y = 0; r.vai('dano', 'dano'); r.preso = { t: 80 }; } else if (k !== 'nada') e.fim = true; } else if (e.x < -30 || e.x > 670) e.fim = true; }
            else { e.x = r.x; if (e.t % 13 === 0 && e.t < 78 && !r.fora) { r.vida = Math.max(0, r.vida - 24); r.danoCombo += 24; r.brilha = 4; r.corBrilho = '#7dff93'; l.numero(r.x + (Math.random() - .5) * 24, -96, 24, '#7dff93'); App.fx('golpe-fraco', .5, .8); l.tremer(2, 6); l.avisa('dano', { quem: r }); if (r.fora) r.preso = null; }
              if (e.t === 80) { r.preso = null; r.recebe({ dano: 95, guarda: 0, quebra: 1, empurra: 5, para: 12, especial: 1, lanca: 6, fx: 'golpeVerde', som: 'loki-explode' }, p, r.x - e.lado); l.fx('sopro', r.x, -46, { vida: 26 }); e.fim = true; } } } });
      } } }
  ]
});
