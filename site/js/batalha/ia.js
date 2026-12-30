/* Adversário do computador: aperta os mesmos botões que uma pessoa, com tempo de reação e erros conforme a dificuldade */
App.batalha.ia = (() => {
  const NIVEIS = { facil: { nome: 'Fácil', reage: 30, defende: .22, agride: .40, hab: .25, emenda: .25, erro: .30 }, normal: { nome: 'Normal', reage: 20, defende: .50, agride: .62, hab: .55, emenda: .6, erro: .12 }, dificil: { nome: 'Difícil', reage: 13, defende: .74, agride: .84, hab: .85, emenda: .9, erro: .03 } }, { Botoes } = App.batalha.controles, chance = p => Math.random() < p, entre = (a, b) => a + Math.random() * (b - a);
  class Ia extends Botoes {
    constructor(n) { super(false); this.n = NIVEIS[n] || NIVEIS.normal; this.plano = null; this.fim = 0; this.def = 0; this.viu = null; }
    zera() { super.zera(); this.plano = null; this.fim = 0; this.def = 0; }
    segura(l) { for (const b of ['esq', 'dir', 'baixo', 'cima']) if (!l.includes(b)) this.solta(b); for (const b of l) this.ap[b] = true; }
    toque(b) { this.fila[b] = this.t; }
    passo(p, l) {
      super.passo(); const r = p.rival, n = this.n, d = Math.abs(r.x - p.x), f = p.lado > 0 ? 'dir' : 'esq', a = p.lado > 0 ? 'esq' : 'dir'; if (l.fase !== 'luta' || p.fora) { this.segura([]); return; }
      /* percebe um ataque só depois do tempo de reação, e nem sempre decide defender */
      const risco = r.estado === 'ataque' && d < 92 ? r.golpe : r.estado === 'habilidade' && d < 210 ? r.hab : l.ents.find(e => e.dono === r && e.perigo && Math.abs(e.x - p.x) < 130); if (risco && risco !== this.viu) { this.viu = risco; this.quando = this.t + n.reage * entre(.25, .8); this.vaiDef = chance(n.defende); this.pula = !r.estado.startsWith('ataque') && chance(.3); } if (!risco) this.viu = null;
      if (risco && this.vaiDef && this.t >= this.quando && p.pode) { if (this.pula && !this.pulou) { this.pulou = true; this.toque('cima'); this.segura([f]); } else this.segura([a]); this.fim = Math.min(this.fim, this.t + 6); return; } this.pulou = false;
      /* emenda o que acertou */
      if (p.estado === 'ataque' && p.acertou) { if (this.emendou !== p.golpe) { this.emendou = p.golpe; if (!chance(n.emenda) || r.estado === 'defendeu' && chance(.6)) return; const hs = [0, 1, 2].filter(i => p.podeHab(i) && d >= p.def.habilidades[i].ia[0] && d <= p.def.habilidades[i].ia[1]); this.toque(hs.length && chance(n.hab * .6) ? 'h' + (hs[Math.random() * hs.length | 0] + 1) : p.golpe.nome === 'fraco' ? chance(.55) ? 'fraco' : chance(.5) ? 'forte' : 'chute' : 'chute'); } return; }
      if (p.estado === 'ar') { if (d < 54 && p.vy > .5 && !this.bateuAr) { this.bateuAr = true; if (chance(n.agride)) this.toque('chute'); } return; }
      this.bateuAr = false; if (!p.pode) return;
      if (this.t >= this.fim) {
        const caido = r.estado === 'caido' || r.estado === 'levantar', hs = [0, 1, 2].filter(i => p.podeHab(i) && d >= p.def.habilidades[i].ia[0] && d <= p.def.habilidades[i].ia[1]);
        if (p.furia >= 100 && !caido && d < 300 && chance(n.hab * .5)) { this.toque('ult'); this.plano = 'espera'; } else if (chance(n.erro)) this.plano = 'espera'; else if (caido) this.plano = chance(.6) ? 'espera' : 'chega'; else if (hs.length && chance(n.hab * .42)) { this.toque('h' + (hs[Math.random() * hs.length | 0] + 1)); this.plano = 'espera'; } else if (d < (p.def.alcance || 46) + 6) this.plano = chance(n.agride) ? 'bate' : chance(.5) ? 'recua' : 'agacha'; else if (d < 150) this.plano = chance(n.agride) ? chance(.16) ? 'salta' : 'chega' : chance(.5) ? 'recua' : 'espera'; else this.plano = chance(.8) ? 'chega' : 'salta'; if (this.plano === 'chega' && d > 190 && chance(n.agride)) p.corre = 1;
        this.fim = this.t + entre(n.reage * .7, n.reage * 2); if (this.plano === 'bate') this.toque(chance(.5) ? 'fraco' : chance(.5) ? 'forte' : 'chute'); this.alto = chance(.6); if (this.plano === 'recua' && chance(.35 + n.agride * .2)) this.duplo = a; if (this.plano === 'salta') this.toque('cima');
      }
      const m = { chega: [f], salta: [f], recua: [a], agacha: ['baixo'] }[this.plano] || []; this.segura(this.plano === 'chega' && d < (p.def.alcance || 46) - 6 ? [] : m); if (this.plano === 'chega' && d < (p.def.alcance || 46) + 4) this.fim = Math.min(this.fim, this.t + 3);
    }
  }
  return { Ia, NIVEIS };
})();
