/* Coleção salva: grava na hora neste aparelho e, com a pessoa conectada, também na conta dela.
   Tudo aqui só cresce (cópias obtidas, cópias fundidas, cristais gastos): juntar dois aparelhos nunca devolve o que já foi usado. */
App.armazem = (() => {
  const vazio = () => ({ versao: 2, pacotes: 0, gasto: 0, fusoes: 0, usados: {}, cartas: {}, banners: {} }), n0 = x => Math.max(0, +x || 0);
  let dados = vazio(), chave = null, doc = null, base = 0, presente = { cristais: 0, pacotes: {} }, sorte = { cristais: 0, pacotes: {} }, relogio = 0, gravando = false, sujo = false;
  let mudo = false;
  const ouvintes = new Set(), avisa = () => mudo || ouvintes.forEach(f => f(dados)), aoSalvar = new Set();
  const valido = d => d && typeof d === 'object' && d.cartas && typeof d.cartas === 'object';
  const local = () => { if (chave) try { localStorage.setItem(chave, JSON.stringify(dados)); } catch { } };
  const le = k => { try { const d = JSON.parse(localStorage.getItem(k)); return valido(d) ? d : null; } catch { return null; } };
  const junta = d => {
    for (const [id, c] of Object.entries(d.cartas)) { const m = dados.cartas[id], t = Date.now(); dados.cartas[id] = { copias: Math.max(m?.copias || 0, n0(c.copias) || 1), fundidas: Math.max(m?.fundidas || 0, n0(c.fundidas)), primeira: Math.min(m?.primeira || t, +c.primeira || t), ultima: Math.max(m?.ultima || 0, n0(c.ultima)) }; }
    dados.banners ||= {}; for (const [k, v] of Object.entries(d.banners || {})) dados.banners[k] = Math.max(n0(dados.banners[k]), n0(v));
    for (const k of ['pacotes', 'gasto', 'fusoes']) dados[k] = Math.max(n0(dados[k]), n0(d[k])); for (const [k, v] of Object.entries(d.usados || {})) dados.usados[k] = Math.max(n0(dados.usados[k]), n0(v));
  };
  const conta = async () => {
    if (!doc) return; if (gravando) { sujo = true; return; } gravando = true;
    try { await doc.set(JSON.parse(JSON.stringify(dados))); } catch { }
    gravando = false; for (const f of aoSalvar) f(); if (sujo) { sujo = false; conta(); }
  };
  const salva = () => { if (mudo) return; local(); clearTimeout(relogio); relogio = setTimeout(conta, 600); };
  /* cartas exclusivas não ficam nos dados da pessoa: quem diz de quem são é o ADM (js/segredo.js) */
  let posse = {}, posseOk = false, presenteOk = false, tiradas = {};  // tiradas: cópias que o ADM trocou por uma carta exclusiva (presentes/<id>.tiradas)
  const secreta = id => !!App.carta(id)?.secreta;
  /* o card exclusivo da roleta é um vale: cada carta exclusiva que o ADM manda depois dele consome um. Se o ADM pegar a carta de volta, o vale volta */
  const vales = c => Object.values(posse).reduce((s, p) => s + (p.quando > 1 && p.quando > n0(c.primeira) ? n0(p.n) : 0), 0);
  const copias = id => { if (secreta(id)) return n0(posse[id]?.n); const c = dados.cartas[id]; if (c && id === EXCLUSIVO.carta) return Math.max(0, c.copias - vales(c)); return c ? Math.max(tiradas[id] ? 0 : 1, c.copias - n0(c.fundidas) - n0(tiradas[id])) : 0; };
  const guarda = ids => ids.map(id => { const c = dados.cartas[id], t = Date.now(), tinha = copias(id) > 0; if (c) { c.copias++; c.ultima = t; } else dados.cartas[id] = { copias: 1, fundidas: 0, primeira: t, ultima: t }; return { id, nova: !tinha, copias: copias(id) }; });
  const gratis = p => Math.max(0, n0(presente.pacotes?.[p]) + n0(sorte.pacotes[p]) - n0(dados.usados[p]));
  return {
    get dados() { return dados; }, copias, gratis, get cristais() { return Math.max(0, base + (+presente.cristais || 0) + sorte.cristais - n0(dados.gasto)); },
    tem: id => secreta(id) ? posse[id]?.n ? { copias: posse[id].n, fundidas: 0, primeira: posse[id].quando > 1 ? posse[id].quando : 0, ultima: posse[id].quando } : undefined : copias(id) > 0 ? dados.cartas[id] : undefined,
    posse(m) { posse = m; posseOk = true; avisa(); }, get posseOk() { return posseOk; }, get presenteOk() { return presenteOk; }, ouvir: f => ouvintes.add(f), aoSalvar: f => aoSalvar.add(f),
    /* começa a usar a coleção de uma pessoa: chave local dela, cristais iniciais e, se houver, o documento da conta */
    async usa(o) {
      dados = vazio(); chave = o.chave; doc = null; base = o.base; const l = le(chave), velho = o.herda && le(o.herda); if (l) junta(l); if (velho) junta(velho); avisa();
      if (!o.doc) { local(); return; } const s = await o.doc.get(); if (s.metadata?.fromCache) throw { code: 'unavailable' }; const r = s.exists ? s.data() : null; if (valido(r)) junta(r); doc = o.doc; local(); avisa(); if (Object.keys(dados.cartas).length && JSON.stringify(r) !== JSON.stringify(dados)) salva();
    },
    presente(p, certo) { presente = { cristais: +p?.cristais || 0, pacotes: p?.pacotes || {}, banners: p?.banners || {} }; presenteOk ||= !!certo; tiradas = { ...p?.tiradas }; avisa(); },
    /* tudo que já foi ganho na roleta */
    roleta(p) { sorte = { cristais: n0(p?.cristais), pacotes: { ...p?.pacotes } }; avisa(); }, get sorte() { return sorte; },
    /* paga (ou usa um pacote ganho) e guarda as cartas, tudo de uma vez; devolve quais são novas */
    receber(ids, preco = 0, pacote) { if (pacote && gratis(pacote)) dados.usados[pacote] = n0(dados.usados[pacote]) + 1; else dados.gasto = n0(dados.gasto) + preco; dados.pacotes++; const r = guarda(ids); salva(); avisa(); return r; },
    /* quantos pacotes iguais dá para abrir agora: primeiro os ganhos, depois os que os cristais pagam */
    cabem(p) { return gratis(p.id) + (p.exclusivo || !p.preco ? 0 : Math.floor(this.cristais / p.preco)); },
    /* várias mudanças de uma vez: salva e avisa a tela só no fim */
    lote(f) { mudo = true; try { return f(); } finally { mudo = false; salva(); avisa(); } },
    /* giro comprado da roleta */
    cobra(n) { if (this.cristais < n) return false; dados.gasto = n0(dados.gasto) + n; salva(); avisa(); return true; },
    /* prêmio que o servidor diz que é da pessoa: fica com exatamente essa quantidade (ou mais, nunca menos) */
    premio(id, n) { const c = dados.cartas[id], falta = n - (c?.copias || 0); if (falta < 1) return null; const [r] = guarda(Array(falta).fill(id)).slice(-1); salva(); avisa(); return { ...r, nova: !c }; },
    /* banners do perfil: o primeiro todo mundo tem */
    temBanner(id) { const b = BANNERS.find(x => x.id === id); if (b?.carta) return n0(posse[b.carta]?.n) > 0; return this.copiasBanner(id) > 0; },
    /* os que saíram em pacote, mais os que o ADM deu (presentes/<id>.banners) */
    copiasBanner: id => n0(dados.banners?.[id]) + n0(presente.banners?.[id]?.n) + (id === BANNER_INICIAL ? 1 : 0),
    ganhaBanner(id) { const nova = !this.temBanner(id); (dados.banners ||= {})[id] = n0(dados.banners[id]) + 1; salva(); avisa(); return { id, nova, copias: this.copiasBanner(id) }; },
    /* repetidas de uma raridade: a última cópia de cada carta nunca entra */
    repetidas: rar => CARTAS.filter(c => c.raridade === rar).map(c => ({ carta: c, sobra: Math.max(0, copias(c.id) - 1) })).filter(x => x.sobra),
    /* funde "quantas" repetidas (começa pelas que mais sobram) e entrega uma carta */
    fundir(rar, quantas, ganha) { const l = this.repetidas(rar), usadas = []; if (l.reduce((s, x) => s + x.sobra, 0) < quantas) return null; for (let i = 0; i < quantas; i++) { l.sort((a, b) => b.sobra - a.sobra); l[0].sobra--; usadas.push(l[0].carta); const c = dados.cartas[l[0].carta.id]; c.fundidas = n0(c.fundidas) + 1; } dados.fusoes = n0(dados.fusoes) + 1; const [registro] = guarda([ganha]); salva(); avisa(); return { usadas, registro }; }
  };
})();
