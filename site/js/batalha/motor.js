/* Motor da luta: 60 passos fixos por segundo. Não conhece nenhum personagem; tudo que é de um lutador vem da definição dele. */
App.batalha.motor = (() => {
  const B = App.batalha, CHAO = 246, MUNDO = 640, BORDA = 24, { sorte } = App;
  /* passos por quadro de cada animação */
  const TK = { parado: 7, frente: 5, tras: 6, pulo: 4, queda: 6, abaixa: 2, abaixado: 9, levanta: 2, fraco: 3, forte: 2.6, chute: 2.6, aereo: 4, bloqueia: 3, bloqbaixo: 3, lancado: 5, caido: 8, levantar: 4, saida: 4, recuo: 2, vitoria: 7, derrota: 6, entra: 8, hab1: 3.4, hab2: 3.4, hab3: 3.8, ult: 2 }, REPETE = { parado: 1, frente: 1, tras: 1, queda: 1, abaixado: 1 };
  /* contas da luta (quando acerta, quanto dura) usam estes quadros; o desenho tem muito mais quadros e segue o relógio (ver visual) */
  const NQ = { parado: 8, frente: 8, tras: 8, pulo: 5, queda: 3, abaixa: 3, abaixado: 4, levanta: 3, fraco: 6, forte: 10, chute: 10, aereo: 6, dano: 4, impacto: 5, bloqueia: 3, bloqbaixo: 3, lancado: 6, caido: 2, levantar: 6, derrota: 10, entra: 10, vitoria: 12, hab1: 13, hab2: 13, hab3: 15, ult: 32, saida: 1, recuo: 10 }, PULOS = { curto: 7.1, normal: 10.2, alto: 11.8 }, GRAV = .62;
  /* golpes comuns: caixa = [x, y, largura, altura] a partir dos pés, olhando para a direita; ativo = quadros que acertam */
  const GOLPES = {
    fraco: { anim: 'fraco', ativo: [2, 2], caixa: [10, -72, 36, 18], dano: 35, trava: 15, guarda: 10, empurra: 3, para: 8, ar: 3, som: 'golpe-fraco', cancela: ['fraco', 'forte', 'chute', 'hab'], avanca: { 1: 1.6 } },
    forte: { anim: 'forte', ativo: [5, 5], caixa: [8, -76, 46, 32], dano: 75, trava: 17, guarda: 14, empurra: 5, para: 12, ar: 6, peso: 1, som: 'golpe-forte', cancela: ['hab'], avanca: { 4: 4.4 } },
    chute: { anim: 'chute', ativo: [5, 5], caixa: [10, -88, 48, 44], dano: 60, trava: 16, guarda: 11, empurra: 6.2, para: 10, ar: 5, peso: 1, som: 'golpe-forte', cancela: ['hab'], avanca: { 3: 2 } },
    aereo: { anim: 'aereo', ativo: [2, 4], caixa: [-8, -48, 54, 44], dano: 55, trava: 20, guarda: 12, empurra: 4, para: 9, ar: 5, som: 'golpe-forte', cancela: [] }
  };
  const toca = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];

  class Lutador {
    constructor(def, ctrl, x, lado, luta, alt) { Object.assign(this, { def, ctrl, luta, alt, x0: x, lado0: lado, vitorias: 0, furia: 0, golpes: { ...GOLPES, ...def.golpes } }); this.at = { vida: 1000, anda: 2.5, recua: 1.9, pulo: 8.3, forca: 1, defesa: 1, ...def.atributos }; this.energia = 35; this.nova(); }
    nova() { Object.assign(this, { x: this.x0, y: 0, vx: 0, vy: 0, lado: this.lado0, vida: this.at.vida, t: 0, estado: 'parado', anim: 'parado', trava: 0, invulneravel: 0, some: 0, combo: 0, comboT: 0, sofridos: 0, danoCombo: 0, noAr: 15, corre: 0, correu: 0, gt: 0, pt: 0, t0: 0, baixou: -99, trans: null, pousou: false, golpe: null, hab: null, acertou: false, usado: 0, brilha: 0, corBrilho: null, sombraT: 0, recargas: [0, 0, 0], armadura: 0, preso: null, segura: 0, sofridosV: 0 }); this.energia = Math.max(35, this.energia * .5); if (B.livre) this.furia = 100; this.ctrl.zera(); }
    get rival() { return this.luta.a === this ? this.luta.b : this.luta.a; }
    get chao() { return this.y >= 0; }
    get fora() { return this.vida <= 0; }
    get pode() { return this.chao && ['parado', 'frente', 'tras', 'abaixa', 'abaixado', 'levanta', 'bloqueia'].includes(this.estado); }
    vai(e, anim = e) {
      /* ao voltar a ficar em pé, o corpo termina o movimento anterior em vez de pular para a pose parada */
      const de = this.estado, a = this.anim, P = B.quadros.passos[this.def.id]; if (e === 'parado' && de !== 'parado') { const f = de === 'frente' ? this.correu ? 'freia' : 'para' + (this.gt / P.frente[1] % 1 < .5 ? 0 : 1) : de === 'tras' ? 'paraT' : de === 'levanta' ? this.pousou ? 'pouso' : 'levanta' : a, t = ['frente', 'tras'].includes(de) ? 0 : de === 'dano' || de === 'levanta' ? Math.min(this.t, P[f][1]) : P[f]?.[1]; this.trans = P[f] && t < B.quadros[this.def.id][f].length * P[f][0] ? { a: f, t } : null; if (f === 'freia') { this.luta.fx('poeira', this.x + this.lado * 14, -4); App.fx('pulo', .3, .8); } } else this.trans = null;
      if (e !== 'levanta') this.pousou = false; if (e === 'frente' || e === 'tras') this.gt = 0; if (e !== 'frente') this.correu = 0; this.pt = 0; this.estado = e; this.anim = anim; this.t = 0;
    }
    get n() { return this.def.passos?.[this.anim] || NQ[this.anim]; }
    /* o que desenhar agora: [animação, quadro] */
    get visual() {
      const Q = B.quadros[this.def.id], P = B.quadros.passos[this.def.id], em = (a, t) => [a, Math.max(0, Math.min(Q[a].length - 1, t / P[a][0] | 0))], gira = (a, t) => [a, (t / P[a][0] | 0) % Q[a].length], a = this.anim;
      if (this.trans) return em(this.trans.a, this.trans.t); if (this.segura && this.t >= P[a][1]) return em(a, P[a][1] - 2); if (a === 'pulo' || a === 'queda') return ['ar', Math.max(0, Math.min(Q.ar.length - 1, Math.round((this.vy / PULOS.normal + 1) / 2 * (Q.ar.length - 1))))];
      if (a === 'frente') { const m = this.corre ? 'corre' : 'frente'; return this.gt < P[m][1] ? em(m + 'I', this.gt) : gira(m, this.gt); } if (a === 'tras') return gira(a, this.gt); if (a === 'parado') return gira(a, this.pt || 0); if (a === 'abaixado') return gira(a, this.t); if (a === 'levanta' && this.pousou) return em('pouso', this.t);
      if ((a === 'dano' || a === 'impacto') && this.trava) return em(a, Math.min(.98, this.t / this.trava) * P[a][1]); if (a === 'vitoria') { const i = this.t / P[a][0] | 0, n = Q[a].length, v = P[a][2] / P[a][0] | 0; return [a, i < n ? i : v + (i - n) % (n - v)]; } return em(a, this.t);
    }
    get tk() { if (this.corre && this.anim === 'frente') return 3; return this.def.ritmo?.[this.anim] || TK[this.anim] || 4; }
    get quadro() { if (this.trava && (this.anim === 'dano' || this.anim === 'impacto')) return Math.min(this.n - 1, this.t / this.trava * this.n | 0); const i = this.t / this.tk | 0; if (REPETE[this.anim]) return i % this.n; if (this.anim === 'vitoria' && i >= this.n) return 6 + (i - this.n) % (this.n - 6); return Math.min(this.n - 1, i); }
    get acabou() { return this.t >= this.n * this.tk; }
    /* caixas no mundo, já viradas para o lado certo */
    cx([x, y, w, h]) { return [this.lado > 0 ? this.x + x : this.x - x - w, this.y + y, w, h]; }
    get corpo() { if (this.invulneravel || this.some || this.estado === 'caido' || this.estado === 'levantar' || this.fora && this.estado !== 'lancado') return null; const e = this.estado; return this.cx(e === 'abaixado' || e === 'abaixa' || this.anim === 'bloqbaixo' ? [-14, -62, 28, 62] : e === 'lancado' ? [-24, -40, 48, 34] : !this.chao ? [-13, -80, 26, 60] : [-13, -86, 26, 86]); }
    get ataque() { const g = this.golpe; if (!g || this.acertou) return null; const q = this.quadro; return q >= g.ativo[0] && q <= g.ativo[1] ? this.cx(g.caixa) : null; }
    get frente() { return this.lado > 0 ? 'dir' : 'esq'; } get atras() { return this.lado > 0 ? 'esq' : 'dir'; }
    paraTras(x) { return this.ctrl.tem(x >= this.x ? 'esq' : 'dir'); }
    recarga(i) { return this.recargas[i]; }
    podeHab(i) { const h = this.def.habilidades[i]; return h && this.energia >= h.custo && !this.recargas[i]; }
    vira() { const d = this.rival.x - this.x; if (Math.abs(d) > 4) { const n = d > 0 ? 1 : -1; if (n !== this.lado) { this.lado = n; if (this.estado === 'parado') this.trans = { a: 'vira', t: 0 }; } } }
    ganha(q) { this.energia = Math.min(100, this.energia + q); }
    ataca(nome) { const g = this.golpes[nome]; this.vira(); this.golpe = { ...g, nome }; this.acertou = false; this.vai('ataque', g.anim); App.fx(nome === 'fraco' ? 'golpe-ar' : 'golpe-ar', nome === 'fraco' ? .35 : .5, nome === 'fraco' ? 1.25 : .95); }
    /* fúria: enche batendo e apanhando, passa de um assalto para o outro e paga a ultimate */
    enfurece(q) { const v = this.furia; this.furia = Math.min(100, this.furia + q * (B.livre ? 3 : 1)); if (v < 100 && this.furia >= 100) this.luta.avisa('furia', { quem: this }); }
    ultimate() { const h = this.def.ultimate; if (!h) return false; if (this.furia < 100) { if (this.ctrl.humano) this.luta.avisa('negada', { i: 3, motivo: 'furia' }); return false; } this.vira(); this.furia = 0; this.hab = h; this.golpe = null; this.acertou = false; this.feito = new Set(); this.invulneravel = 60; this.vai('habilidade', h.anim); this.luta.cartada(this, h); return true; }
    habilidade(i) { const h = this.def.habilidades[i]; if (!h) return false; if (!this.podeHab(i)) { if (this.ctrl.humano) this.luta.avisa('negada', { i, motivo: this.recargas[i] ? 'recarga' : 'energia' }); return false; } this.vira(); this.energia -= h.custo; this.recargas[i] = Math.round(h.recarga * 60); this.hab = h; this.golpe = null; this.acertou = false; this.feito = new Set(); this.vai('habilidade', h.anim); this.luta.destaque(this, h); h.comeca?.(this, this.luta); return true; }
    /* o que os botões mandam fazer agora; dentro de um golpe só vale o que ele deixa emendar */
    escolhe(so) {
      const c = this.ctrl, da = n => !so || so.includes(n); if (da('hab') && c.quer('ult') && this.ultimate()) return true; if (da('hab')) for (let i = 0; i < 3; i++) if (c.quer('h' + (i + 1)) && this.habilidade(i)) return true;
      for (const n of ['forte', 'chute', 'fraco']) if (da(n) && c.quer(n)) { if (n === 'fraco' && so && ++this.seguidos > 2) { this.seguidos = 0; this.ataca('forte'); } else { if (!so) this.seguidos = 0; this.ataca(n); } return true; } return false;
    }
    passo() {
      const c = this.ctrl, l = this.luta, r = this.rival; c.passo(this, l); this.t++; this.gt++; this.pt++; if (this.trans && ++this.trans.t >= B.quadros[this.def.id][this.trans.a].length * B.quadros.passos[this.def.id][this.trans.a][0]) { this.trans = null; this.pt = 0; } if (c.tem('baixo')) this.baixou = this.t0; this.t0++; if (this.invulneravel) this.invulneravel--; if (this.brilha) this.brilha--; if (this.sombraT) this.sombraT--; if (this.armadura) this.armadura--; if (this.some) this.some--; if (this.segura) this.segura--;
      if (l.fase === 'luta') { this.ganha(.085); for (let i = 0; i < 3; i++) if (this.recargas[i]) this.recargas[i]--; } if (this.comboT && !--this.comboT) this.combo = 0;
      const livre = l.fase === 'luta';
      if (this.preso) { this.anim = 'dano'; this.t = Math.min(this.t, 5); if (--this.preso.t <= 0) this.preso = null; else { this.vx = this.vy = 0; return; } if (!this.fora) { this.trava = 8; this.vai('dano', 'dano'); } }
      switch (this.estado) {
        case 'parado': case 'frente': case 'tras': case 'abaixa': case 'abaixado': case 'levanta': case 'bloqueia': {
          if (!livre) { this.vx *= .7; if (this.estado !== 'parado') this.vai('parado'); break; } this.vira(); if (this.escolhe()) break;
          if (c.quer('cima')) { this.impulso = this.corre || this.t0 - this.baixou < 14; this.corre = 0; this.vai('saida'); break; }
          const tras = c.tem(this.atras), ameaca = tras && l.ameaca(this);
          if (ameaca) { this.vx *= .6; const an = c.tem('baixo') ? 'bloqbaixo' : 'bloqueia'; if (this.anim !== an) this.vai('bloqueia', an); }
          else if (c.tem('baixo')) { this.vx *= .6; if (this.estado === 'abaixa' && this.acabou) this.vai('abaixado'); else if (this.estado !== 'abaixa' && this.estado !== 'abaixado') this.vai('abaixa'); }
          else if (this.estado === 'abaixado' || this.estado === 'abaixa') this.vai('levanta'); else if (this.estado === 'levanta' && !this.acabou) this.vx *= .6;
          else if (tras && c.dois?.(this.atras)) this.vai('recuo'); else { if (c.dois?.(this.frente)) { if (!this.corre) this.gt = 0; this.corre = 1; l.fx('poeira', this.x - this.lado * 12, -4); App.fx('pulo', .25, 1.3); } this.correu = this.corre && this.gt > 8; if (!c.tem(this.frente)) this.corre = 0; const e = c.tem(this.frente) ? 'frente' : tras ? 'tras' : 'parado'; if (this.estado !== e) this.vai(e); this.vx = e === 'frente' ? this.lado * (this.corre ? this.at.anda * 1.8 : this.at.anda) : e === 'tras' ? -this.lado * this.at.recua : this.vx * (this.trans?.a === 'freia' && this.trans.t < 16 ? .87 : .6); const pq = this.corre ? 11 : 0; if (e === 'frente' && pq && this.gt % pq === 5) l.fx('poeira', this.x - this.lado * 10, -3, { esc: .6 }); if (this.trans?.a === 'freia' && this.trans.t === 6) l.fx('poeira', this.x + this.lado * 16, -3, { esc: .9 }); }
          break;
        }
        /* quatro pulos, como nos jogos da SNK: toque curto, segurar, e a versão longa de cada um (depois de abaixar ou correndo) */
        case 'saida': this.vx *= .6; if (this.t >= 4) { const curto = c.humano ? !c.tem('cima') : !c.alto, d = c.tem('dir') - c.tem('esq'); this.vy = -(curto ? PULOS.curto : this.impulso ? PULOS.alto : PULOS.normal) * (this.at.salto || 1); this.y = -.01; this.vx = d * (this.impulso ? 4.2 : 2.8); this.vai('ar', 'pulo'); if (this.impulso) this.sombraT = 16; App.fx('pulo', .45, curto ? 1.2 : 1); l.fx('poeira', this.x, -4, { esc: this.impulso ? 1.3 : .9 }); } break;
        case 'recuo': if (this.t === 3) { this.vx = -this.lado * 5.2; App.fx('pulo', .35, 1.2); l.fx('poeira', this.x, -4, { esc: .8 }); this.sombraT = 9; } else if (this.t > 15) this.vx *= .72; else if (this.t < 3) this.vx *= .5; if (this.t === 16) l.fx('poeira', this.x - this.lado * 8, -3, { esc: .8 }); if (this.t >= 20) this.vai('parado'); break;
        case 'ataque': {
          const g = this.golpe, q = this.quadro; if (g.avanca?.[q] && this.deu !== g) { this.deu = g; this.vx = this.lado * g.avanca[q] * 1.35; } else if (this.chao) this.vx *= .84;
          if (this.acertou && g.cancela?.length && this.escolhe(g.cancela)) { this.riscou = false; break; }
          if (g.nome === 'aereo' ? this.chao : this.acabou) { this.golpe = null; this.riscou = false; const ar = g.nome === 'aereo'; this.vai(this.chao ? ar ? 'levanta' : 'parado' : 'ar', this.chao ? ar ? 'levanta' : 'parado' : 'queda'); if (ar && this.chao) { this.pousou = true; l.fx('poeira', this.x, -3); } }
          break;
        }
        case 'habilidade': { const h = this.hab, q = this.quadro; if (this.chao) this.vx *= .82; for (const [k, f] of Object.entries(h.quadros || {})) if (q >= +k && !this.feito.has(k)) { this.feito.add(k); f.call(h, this, l); } h.sempre?.(this, l, q); if (this.estado === 'habilidade' && this.acabou && !this.segura) { this.hab = null; this.golpe = null; this.vai('parado'); } break; }
        case 'ar': { if (this.anim === 'pulo' && this.vy > .6) this.vai('ar', 'queda'); if (livre) { if (c.quer('forte') || c.quer('chute') || c.quer('fraco')) this.ataca('aereo'); else this.vx += (c.tem('dir') - c.tem('esq')) * .06; } if (this.chao) { this.vai('levanta'); this.pousou = true; l.fx('poeira', this.x, -3); } break; }
        case 'dano': if (this.chao) this.vx *= .86; if (this.t >= this.trava && this.chao) { this.sofridos = this.sofridosV = 0; this.danoCombo = 0; this.noAr = 15; if (this.fora) { this.vai('derrota'); } else this.vai('parado'); } break;
        case 'defendeu': this.vx *= .84; if (this.t >= this.trava) this.vai('parado'); break;
        case 'lancado': if (this.chao && this.vy >= 0 && this.t > 3) { if (this.quica) { this.quica--; this.vy = -2.6; this.y = -.01; this.vx *= .5; } else { this.vai('caido'); App.fx('queda', .7); l.tremer(4, 8); } l.fx('poeira', this.x, -3, { esc: 1.4 }); } break;
        case 'caido': this.vx *= .8; if (!this.fora && this.t > 26) { this.vai('levantar'); this.sofridos = this.sofridosV = 0; this.danoCombo = 0; this.noAr = 15; } break;
        case 'levantar': this.vx = 0; if (this.acabou) { this.vai('parado'); this.invulneravel = 14; } break;
        case 'derrota': case 'vitoria': case 'entra': this.vx *= .8; if (this.estado === 'entra' && this.acabou) this.vai('parado');
      }
      if (!this.chao || this.vy < 0) { this.vy += this.estado === 'lancado' ? .42 : GRAV; this.y += this.vy; if (this.y >= 0) { this.y = 0; if (this.estado !== 'lancado') this.vy = 0; } }
      const bd = l.borda; this.x = Math.max(bd, Math.min(MUNDO - bd, this.x + this.vx));
      if (this.sombraT && l.t % 3 === 0) l.fantasma(this, this.def.cores.principal);
    }
    /* devolve 'nada', 'bloqueou' ou 'acertou' */
    recebe(g, dono, x) {
      const l = this.luta; if (!this.corpo) return 'nada'; if (this.estado === 'lancado' && !this.fora) { const c = g.ar || 7; if (this.noAr < c) return 'nada'; this.noAr -= c; } const dir = x <= this.x ? 1 : -1, meio = this.y - (this.estado === 'abaixado' ? 42 : 60);
      if (this.chao && (this.pode || this.estado === 'defendeu') && this.paraTras(x) && !g.quebra) { this.lado = -dir; this.trava = g.guarda || 12; const an = this.ctrl.tem('baixo') ? 'bloqbaixo' : 'bloqueia'; this.vai('defendeu', an); this.t = 2; this.vx = dir * (g.empurra || 3) * .8; const d = Math.round((g.dano || 0) * (g.especial ? .16 : .06)); this.vida = Math.max(1, this.vida - d); this.enfurece(1.4); this.ganha(2.5); dono.ganha(1.5); l.fx('escudo', this.x + this.lado * 12, this.y - 46, { lado: this.lado, vida: 14 }); App.fx('bloqueio', .7, sorte(.95, 1.08)); l.parar(Math.max(4, (g.para || 6) - 2)); return 'bloqueou'; }
      const esc = Math.max(.3, .86 ** this.sofridos), dano = Math.max(1, Math.round(g.dano * dono.at.forca / this.at.defesa * esc)); this.vida = Math.max(0, this.vida - dano); this.sofridos++; this.danoCombo += dano; dono.combo = this.sofridos + this.sofridosV; dono.comboT = 70; dono.ganha(dano * .075); this.ganha(dano * .055); if (dono.hab !== dono.def.ultimate) dono.enfurece(dano * .075); this.enfurece(dano * .085);
      this.brilha = 5; this.corBrilho = '#ffffff'; this.pisca = 3; l.numero(this.x, meio - 34, dano, g.especial || g.peso ? '#ffe27a' : '#ffffff'); l.fx(g.fx || 'golpe', this.x - dir * 5, meio + sorte(-3, 5), { vida: g.peso || g.especial ? 18 : 13, esc: g.especial ? 1.1 : g.peso ? .85 : .55 }); for (let i = 0; i < (g.peso ? 12 : 6); i++) l.part({ x: this.x - dir * 8, y: meio, vx: dir * sorte(.5, 4.5), vy: sorte(-3.4, 1), g: .16, vida: sorte(12, 28), cor: i % 3 ? dono.def.cores.clara : '#ffffff', tam: i % 4 ? 1 : 2 });
      App.fx(g.som || 'golpe-forte', g.peso ? .9 : .7, sorte(.94, 1.07)); l.parar(g.para || 7); if (g.peso || g.especial) l.tremer(g.especial ? 6 : 4, 10); l.avisa('dano', { quem: this, dano });
      if (this.armadura && !this.fora) return 'acertou'; this.golpe = null; this.hab = null; this.riscou = false; this.some = 0; this.lado = -dir;
      if (this.fora || g.lanca || !this.chao || this.sofridos > 8) { this.vai('lancado'); this.y = Math.min(this.y, -.01); this.vy = -(g.lanca || (this.fora ? 5.4 : 3.8)); this.vx = dir * ((g.empurra || 4) * (g.lanca ? .62 : .5) + (this.fora ? 1.6 : 0)); this.quica = this.fora || g.lanca > 5 ? 1 : 0; }
      else { this.trava = g.trava || 18; this.vai('dano', g.peso || g.especial ? 'impacto' : 'dano'); this.vx = dir * (g.empurra || 3); if (this.x <= l.borda + 2 || this.x >= MUNDO - l.borda - 2) dono.vx -= dir * (g.empurra || 3) * .8; }
      return 'acertou';
    }
  }

  class Luta {
    constructor(o) { Object.assign(this, { t: 0, borda: BORDA, fase: 'nada', tf: 0, assalto: 1, tempo: 60 * 60, para: 0, lento: 0, sobra: 0, tremor: 0, forcaT: 0, clarao: null, escuro: 0, alvoEscuro: 0, ents: [], efeitos: [], pontos: [], numeros: [], fantasmas: [], cam: 80, avisa: o.avisa }); this.a = new Lutador(o.a.def, o.a.ctrl, 236, 1, this, false); this.b = new Lutador(o.b.def, o.b.ctrl, 404, -1, this, o.a.def === o.b.def); this.muda('entra'); }
    muda(f) { this.fase = f; this.tf = 0; if (f === 'entra') { for (const p of [this.a, this.b]) { p.nova(); p.vai('entra'); } this.ents = []; this.ult = null; this.tempo = 60 * 60; } this.avisa('fase', { fase: f }); }
    /* golpe ou magia do rival chegando perto: é quando andar para trás vira defesa */
    ameaca(p) { const r = p.rival, d = Math.abs(r.x - p.x); return !!(r.estado === 'ataque' && r.quadro <= r.golpe.ativo[1] && d < 110 || r.estado === 'habilidade' && d < 130 || this.ents.some(e => e.dono === r && e.perigo && Math.abs(e.x - p.x) < 100)); }
    fx(n, x, y, o = {}) { this.efeitos.push({ n, x, y, t: 0, vida: 20, esc: 1, lado: 1, ...o }); }
    part(p) { if (this.pontos.length < 260) this.pontos.push({ t: 0, g: 0, tam: 1, ar: 1, ...p }); }
    numero(x, y, v, cor) { this.numeros.push({ x, y, v, cor, t: 0 }); }
    fantasma(p, cor) { const [anim, q] = p.visual; this.fantasmas.push({ id: p.def.id, alt: p.alt, anim, q, x: p.x, y: p.y, lado: p.lado, t: 0, cor }); }
    tremer(f, n) { f = Math.min(9, f); if (f >= this.tremor) { this.tremor = f; this.forcaT = n; this.nT = n; } }
    parar(n) { this.para = Math.max(this.para, n); }
    /* a ultimate congela tudo enquanto a carta do lutador entra na tela */
    cartada(p, h) { this.parar(h.corte || 84); this.alvoEscuro = .82; this.tEsc = 100; this.avisa('ultimate', { quem: p, h }); this.fx(p.def.selo, p.x, 0, { vida: 70, abre: 1 }); }
    /* golpe em sequência: tira vida sem soltar o rival e nunca derruba antes do golpe final */
    dreno(r, v, dono, cor, som) { const d = Math.max(1, Math.round(v * dono.at.forca)); r.vida = Math.max(1, r.vida - d); r.danoCombo += d; r.enfurece(d * .03); dono.combo = r.sofridos + ++r.sofridosV; dono.comboT = 60; r.brilha = 4; r.corBrilho = cor; this.numero(r.x + sorte(-16, 16), r.y - 92 + sorte(-8, 8), d, cor); if (som) App.fx(som, .7, sorte(.92, 1.1)); this.avisa('dano', { quem: r }); }
    destaque(p, h) { this.parar(h.pausa ?? 12); this.alvoEscuro = .55; this.tEsc = 26; p.brilha = 10; p.corBrilho = p.def.cores.clara; this.avisa('habilidade', { quem: p, h }); this.fx(p.def.selo, p.x, 0, { vida: 40, abre: 1 }); }
    ent(e) { const o = { t: 0, x: 0, y: 0, vx: 0, lado: 1, vida: 60, perigo: true, ...e }; this.ents.push(o); return o; }
    passo() {
      this.t++; if (this.ult) { this.ult.t++; if (this.ult.t > this.ult.vida) this.ult = null; } if (this.forcaT) { this.forcaT--; this.tremor *= .88; } else this.tremor = 0; if (this.tEsc) this.tEsc--; else this.alvoEscuro = 0; this.escuro += (this.alvoEscuro - this.escuro) * .2; if (this.clarao && ++this.clarao.t > this.clarao.vida) this.clarao = null;
      for (const l of [this.numeros, this.fantasmas]) for (const n of l) n.t++; this.numeros = this.numeros.filter(n => n.t < 46); this.fantasmas = this.fantasmas.filter(n => n.t < 16);
      for (const p of [this.a, this.b]) if (p.pisca) p.pisca--; if (this.para) { this.para--; for (const f of this.efeitos) if (f.t < f.vida * .75) f.t += .7; for (const p of this.pontos) if (this.t % 2) { p.x += p.vx * .5; p.y += p.vy * .5; } return; } if (this.lento) { this.lento--; if (this.t % 3) return; }
      this.tf++; const { a, b } = this; a.passo(); b.passo();
      for (const e of [...this.ents]) { e.t++; e.x += e.vx; e.passo?.(e, this); if (e.fim || e.t > e.vida) { e.some?.(e, this); this.ents.splice(this.ents.indexOf(e), 1); } }
      for (const l of [this.efeitos, this.pontos]) for (let i = l.length - 1; i >= 0; i--) { const p = l[i]; p.t++; if (p.vx !== undefined) { p.vx *= p.ar; p.x += p.vx; p.vy += p.g; p.y += p.vy; if (p.y > 0 && p.g > 0) { p.y = 0; p.vy *= -.4; p.vx *= .6; } } if (p.t >= p.vida) l.splice(i, 1); }
      /* acertos: os dois lados são lidos antes de aplicar, para um golpe trocado valer para os dois */
      if (this.fase === 'luta') { const pares = [[a, b, a.ataque], [b, a, b.ataque]].filter(([, r, c]) => c && r.corpo && toca(c, r.corpo)); for (const [p, r] of pares) { const g = p.golpe; if (!g) continue; p.acertou = true; if (r.recebe(g, p, p.x) === 'acertou') g.aoAcertar?.(p, r, this); } }
      /* corpos não se atravessam */
      if (a.chao && b.chao && !a.some && !b.some && a.estado !== 'caido' && b.estado !== 'caido' && !a.fora && !b.fora) { const d = b.x - a.x, m = 35 - Math.abs(d); if (m > 0) { const s = d >= 0 ? 1 : -1; a.x -= s * m / 2; b.x += s * m / 2; for (const [p, q, z] of [[a, b, -s], [b, a, s]]) { const bd = this.borda; if (p.x < bd) { q.x += bd - p.x; p.x = bd; } if (p.x > MUNDO - bd) { q.x -= p.x - MUNDO + bd; p.x = MUNDO - bd; } } } }
      const foco = this.ult?.foco, alvo = Math.max(0, Math.min(MUNDO - 480, (foco ? foco.x * .7 + foco.rival.x * .3 : (a.x + b.x) / 2) - 240)); this.cam += (alvo - this.cam) * .12; const dist = b.x - a.x; const lim = 468 - 2 * this.borda; if (Math.abs(dist) > lim) { const s = Math.sign(dist), e = Math.abs(dist) - lim; if (a.vx * s < 0) a.x += s * e; if (b.vx * s > 0) b.x -= s * e; }
      this.fluxo();
    }
    fluxo() {
      const { a, b } = this;
      if (this.fase === 'entra' && this.tf > 92) this.muda('aviso'); else if (this.fase === 'aviso' && this.tf > 96) this.muda('luta');
      else if (this.fase === 'luta') { if (this.tempo > 0 && this.tempo !== Infinity) this.tempo--; if (a.fora || b.fora) { this.lento = 80; this.tremer(9, 26); this.clarao = { cor: '#ffffff', t: 0, vida: 8 }; App.fx('ko', 1); this.motivo = 'ko'; this.muda('ko'); } else if (this.tempo <= 0) { this.motivo = 'tempo'; this.muda('ko'); } }
      else if (this.fase === 'ko' && this.tf > 74 && [a, b].every(p => p.chao && !p.preso && ['parado', 'caido', 'derrota', 'frente', 'tras', 'levanta', 'abaixado'].includes(p.estado) || this.tf > 200)) {
        const g = a.vida === b.vida ? null : a.vida > b.vida ? a : b; this.ganhador = g; if (g) { g.vitorias++; g.vira(); g.vai('vitoria'); if (!g.rival.fora) g.rival.vai('derrota'); } this.muda('resultado');
      } else if (this.fase === 'resultado' && this.tf > 170) { if (a.vitorias > 1 || b.vitorias > 1 || this.assalto > 4) this.muda('fim'); else { this.assalto++; this.muda('entra'); } }
    }
  }
  return { Luta, Lutador, CHAO, MUNDO, BORDA, toca, GOLPES };
})();
