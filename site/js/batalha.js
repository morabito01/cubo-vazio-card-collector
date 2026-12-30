/* MODO BATALHA: só este arquivo pequeno abre junto com o jogo. O resto (js/batalha/*, img/batalha/*) é baixado quando a pessoa entra no modo.
   Um lutador novo = uma folha de sprites em img/batalha, os quadros em js/batalha/quadros.js e um arquivo em js/batalha/lutadores/ chamando App.batalha.lutador({...}). */
App.batalha = {
  lista: [], quadros: {}, partes: ['quadros', 'motor', 'palco', 'controles', 'ia', 'lutadores/loki', 'lutadores/alaric', 'lutadores/nero', 'tela'],
  lutador(d) { this.lista.push(d); },
  /* quem possui a carta possui o lutador: consulta direto a coleção do jogador, sem outro cadastro */
  carta(d) { return d.cartas.find(id => App.armazem.tem(id)) || null; },
  possui(d) { return !!this.carta(d) || this.livre; },
  livre: false,
  carrega() {
    return this.carga ||= (async () => {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = App.versao('css/batalha.css'); const css = new Promise(ok => { l.onload = ok; l.onerror = ok; }); document.head.append(l);
      for (const p of this.partes) await App.script(`js/batalha/${p}.js`); await css; await this.palco.carrega();
    })().catch(e => { this.carga = null; throw e; });
  },
  async mostra() {
    const av = App.$('#batalha-carga'); av.hidden = false; av.textContent = 'Preparando a arena…';
    try { await this.carrega(); av.hidden = true; if (this.livre && this.pede) this.tela.est.eu = this.pede; this.pede = null; if (document.body.dataset.cena === 'batalha') this.tela.selecao(); } catch (e) { console.warn('Batalha', e); av.textContent = 'Não consegui baixar a arena. Confira a internet e entre de novo.'; }
  },
  /* botão do Painel ADM: todos os lutadores liberados, só para o ADM */
  testa(quem) { if (!App.conta.est.adm) return; this.livre = true; this.pede = quem; App.vai('batalha'); },
  sai() { this.livre = false; this.tela?.fecha(); }
};
App.$('#batalha-teste').onclick = () => App.batalha.testa();
App.$('#nero-teste').onclick = () => App.batalha.testa('nero');
