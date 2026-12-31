/* Card exclusivo da roleta: só existem EXCLUSIVO.total no jogo inteiro. O servidor sorteia, conta e guarda quem ganhou; aqui só se pergunta.
   Na versão de teste não há servidor: a contagem fica neste aparelho, só para ver como funciona. */
App.exclusivo = (() => {
  const LOCAL = 'cubo-vazio-exclusivo', ouve = new Set(); let est = { total: EXCLUSIVO.total, restam: null, ganhadores: [] }, eu = null, nome = '', visto = 0; const online = () => !!window.LOGIN_PROPRIO;
  const poe = v => { est = { total: +v.total || EXCLUSIVO.total, restam: Math.max(0, +v.restam || 0), ganhadores: (v.ganhadores || []).map(g => ({ id: String(g.id), nome: String(g.nome || 'Jogador').slice(0, 16), quando: +g.quando || 0 })) }; visto = Date.now(); for (const f of ouve) f(est); const meus = est.ganhadores.filter(g => g.id === eu).length; return meus ? App.armazem.premio(EXCLUSIVO.carta, meus) : null; };
  const local = () => { let g = []; try { g = JSON.parse(localStorage.getItem(LOCAL)) || []; } catch { } return { total: EXCLUSIVO.total, restam: EXCLUSIVO.total - g.length, ganhadores: g }; };
  const fala = async (metodo, corpo) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { const r = await fetch(EXCLUSIVO.servidor + '/exclusivo', { method: metodo, signal: c.signal, headers: { Authorization: 'Bearer ' + await LOGIN_PROPRIO.selo(), ...(corpo ? { 'Content-Type': 'application/json' } : {}) }, body: corpo && JSON.stringify(corpo) }); if (!r.ok) throw Error('servidor'); return await r.json(); } finally { clearTimeout(t); } };
  const ve = async () => { if (!eu) return est; if (est.restam !== null && Date.now() - visto < 6e4) return est; try { poe(online() ? await fala('GET') : local()); } catch { } return est; };
  return {
    get est() { return est; }, ouvir(f) { ouve.add(f); f(est); }, ve, liga(id, n) { eu = id; nome = n; ve(); }, dono: async id => (await ve()).ganhadores.some(g => g.id === id),
    /* um giro: devolve o registro da carta se a pessoa ganhou. Sem resposta do servidor, o giro segue sem o card exclusivo */
    async sorteia(pago) {
      if (!eu || est.restam === 0) return null;
      try { if (online()) { if (pago) await App.conta.publicaJa(); const r = await fala('POST', { pago }), reg = poe(r); return r.ganhou ? reg || { id: EXCLUSIVO.carta, nova: false, copias: App.armazem.copias(EXCLUSIVO.carta) } : null; }
        if (Math.random() * 100 >= ROLETA.find(p => p.exclusivo).chance) return null; const g = [...local().ganhadores, { id: eu, nome, quando: Date.now() }]; localStorage.setItem(LOCAL, JSON.stringify(g)); return poe(local()); } catch { return null; }
    }
  };
})();
