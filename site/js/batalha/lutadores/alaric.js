/* ALARIC, o demônio do capuz */
App.batalha.lutador({
  id: 'alaric', nome: 'Alaric', titulo: 'Demônio', cartas: ['alaric-mitica'], fx: 'golpeRubro',
  cores: { principal: '#ff2b3c', clara: '#ffb09a', escura: '#5a0a12' },
  atributos: { vida: 1010, anda: 2.35, recua: 1.8, pulo: 8.1, forca: 1.02 }, barras: { Força: 5, Velocidade: 3, Vida: 5, Magia: 4 },
  passos: { hab2: 14, hab3: 17 },
  habilidades: [
    { nome: 'Fúria Sombria', texto: 'Uma onda vermelha e negra corta a arena à frente.', anim: 'hab1', custo: 25, recarga: 4, ia: [80, 340], icone: 'onda',
      comeca: () => App.fx('carta-tensao', .7, .8),
      quadros: { 7(p, l) {
        App.fx('corte-2', .9, .8); l.tremer(3, 8);
        l.ent({ dono: p, tipo: 'onda', x: p.x + p.lado * 34, y: -40, lado: p.lado, vx: p.lado * 5.2, vida: 84,
          passo(e, l) { const r = p.rival; if (e.t % 2) l.part({ x: e.x - e.lado * 20, y: -Math.random() * 78, vx: -e.lado * Math.random() * 1.5, vy: -.4, vida: 20, cor: Math.random() < .5 ? '#ff2b3c' : '#a01ec8', tam: 1 + (Math.random() < .3) }); const c = [e.lado > 0 ? e.x - 6 : e.x - 28, -72, 34, 66]; if (r.corpo && App.batalha.motor.toca(c, r.corpo)) { if (r.recebe({ dano: 95, trava: 28, guarda: 20, empurra: 7, para: 10, especial: 1, fx: 'golpeRubro', som: 'golpe-forte' }, p, e.x - e.lado * 30) !== 'nada') e.fim = true; } if (e.x < -40 || e.x > 680) e.fim = true; } });
      } } },
    { nome: 'Correntes Infernais', texto: 'Correntes brotam do chão, prendem e puxam o rival.', anim: 'hab2', custo: 35, recarga: 6, ia: [60, 230], icone: 'corrente',
      comeca: () => App.fx('carta-sobe', .7, .8),
      quadros: { 6(p, l) {
        App.fx('dragao-racha', .9); App.fx('loki-correntes', .7, 1.35); l.tremer(7, 16); l.fx('poeira', p.x + p.lado * 26, -4, { esc: 1.6 });
        l.ent({ dono: p, tipo: 'correntes', x: p.x + p.lado * 44, x0: p.x, lado: p.lado, vida: 100, brotos: [], pego: null,
          passo(e, l) { const r = p.rival;
            if (!e.pego && e.t % 5 === 1 && e.brotos.length < 7) { const x = e.x0 + e.lado * (46 + e.brotos.length * 34); if (x > 6 && x < 634) { e.x = x; e.brotos.push({ x, t: 0 }); l.fx('poeira', x, -4); l.tremer(3, 5); for (let i = 0; i < 6; i++) l.part({ x, y: -2, vx: (Math.random() - .5) * 3, vy: -Math.random() * 4, g: .2, vida: 26, cor: i % 2 ? '#ff2b3c' : '#55456e', tam: 1 + i % 2 }); } else e.perigo = false; }
            for (const b of e.brotos) { b.t++; if (!e.pego && !e.usou && b.t > 3 && b.t < 13 && r.corpo && App.batalha.motor.toca([b.x - 15, -78, 30, 78], r.corpo)) { const k = r.recebe({ dano: 60, trava: 24, guarda: 20, empurra: 1, para: 9, especial: 1, fx: 'golpeRubro', som: 'loki-correntes' }, p, e.x0); if (k === 'acertou') { e.usou = true; if (!r.fora) { e.pego = r; e.t = 0; e.vida = 40; r.y = 0; r.vai('dano', 'dano'); r.preso = { t: 32 }; } } else if (k === 'bloqueou') e.usou = true; } }
            if (e.pego) { const a = e.x0 + e.lado * 52; r.x += (a - r.x) * .14; if (e.t === 31) { r.preso = null; r.recebe({ dano: 70, quebra: 1, trava: 30, empurra: 1.5, para: 9, peso: 1, especial: 1, fx: 'golpeRubro', som: 'golpe-forte' }, p, e.x0); e.pego = null; e.fim = true; } }
            if (!e.pego && e.brotos.length && e.brotos.at(-1).t > 24) e.fim = true; } });
      } } },
    { nome: 'Explosão Demoníaca', texto: 'Concentra energia no corpo e explode tudo em volta.', anim: 'hab3', custo: 60, recarga: 12, ia: [0, 86], pausa: 24, icone: 'explosao',
      comeca(p) { App.fx('lendaria-carga', .8, 1.7); p.armadura = 26; },
      sempre(p, l, q) { if (q < 9 && p.t % 2 === 0) { const a = Math.random() * 6.28, d = 40 + Math.random() * 40; l.part({ x: p.x + Math.cos(a) * d, y: -44 + Math.sin(a) * d * .8, vx: -Math.cos(a) * d / 15, vy: -Math.sin(a) * d * .8 / 15, vida: 15, cor: Math.random() < .3 ? '#ffe0c8' : '#ff2b3c', tam: 1 + (Math.random() < .4) }); } },
      quadros: { 9(p, l) {
        App.fx('abismo-volta', 1, 1.15); App.fx('dragao-rugido', .5, 1.2); l.tremer(13, 34); l.clarao = { cor: '#ff3040', t: 0, vida: 10 }; l.fx('explosao', p.x, -62, { vida: 44, esc: 1.25, frente: 1 }); l.parar(5); for (let i = 0; i < 46; i++) { const a = Math.random() * 6.28, v = 1 + Math.random() * 6; l.part({ x: p.x, y: -46, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: .12, vida: 30 + Math.random() * 30, cor: ['#ff2b3c', '#ff7a5a', '#fff0dc', '#1a0610'][i % 4], tam: 1 + i % 3 }); }
        const r = p.rival; if (r.corpo && App.batalha.motor.toca([p.x - 104, -124, 208, 130], r.corpo)) r.recebe({ dano: 185, trava: 34, guarda: 26, empurra: 8, para: 14, peso: 1, especial: 1, lanca: 6.6, fx: 'golpeRubro', som: 'pacote-explode' }, p, p.x);
      } } }
  ]
});
