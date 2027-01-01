/* "Fulano tirou tal carta": aviso para todo mundo quando sai carta mítica ou de verão.
   No oficial, o servidor confere a coleção de quem ganhou e escreve em novidades/ultimas; cada jogo escuta esse documento.
   Na versão de teste não há servidor: a pessoa vê só os avisos dela mesma. */
App.novidades = (() => {
  const { $, cria, sorte } = App, vale = id => { const c = App.carta(id); return !!c && (c.raridade === 'mitica' || c.colecao === 'verao'); }, fila = []; let meu = '', ate = null, mostrando = false;
  const el = cria('div', '', $('#aviso').parentNode); el.id = 'novidade'; el.setAttribute('role', 'status'); const borda = cria('div', '', $('#aviso').parentNode); borda.id = 'novidade-borda'; borda.setAttribute('aria-hidden', 'true');
  /* não aparece por cima de pacote abrindo, luta ou janela aberta: espera na fila */
  const ocupado = () => document.hidden || ['vindo', 'pronto', 'abrindo', 'carta', 'fim'].includes(App.abertura?.fase) || ['abertura', 'batalha'].includes(document.body.dataset.cena) || document.body.classList.contains('em-login') || document.body.classList.contains('com-detalhe') || !!document.querySelector('dialog[open]') || !$('#banner-novo').hidden || !$('#resumo-lote').hidden;
  const nomeDe = c => [c.nome, c.colecao === 'verao' ? '' : c.titulo].filter(Boolean).join(', ');
  const pinta = async q => {
    const l = q.c.map(App.carta).sort((a, b) => App.ordem(b.raridade) - App.ordem(a.raridade)), c = l[0], tipo = c.raridade === 'mitica' ? 'mitica' : 'verao', im = new Image(); im.src = App.versao(c.imagem.replace('cartas/', 'cartas/mini/')); im.alt = ''; await im.decode().catch(() => { });
    el.className = tipo; el.replaceChildren(); const k = cria('span', 'n-carta', el); k.append(im); const x = cria('span', 'n-txt', el); cria('b', '', cria('span', 'n-quem', x)).textContent = q.n; $('.n-quem', x).append(' tirou'); cria('strong', '', x).textContent = nomeDe(c); cria('small', '', x).textContent = (tipo === 'mitica' ? 'Carta mítica!' : 'Férias de Verão') + (l.length > 1 ? ` e mais ${l.length - 1}` : '');
    if (tipo === 'verao') el.insertAdjacentHTML('beforeend', '<svg class="n-onda" viewBox="0 0 480 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14q30-13 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0V26H0Z"/><path d="M-30 18q30-11 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0V26H-30Z"/></svg>');
    void el.offsetWidth; el.classList.add('visivel'); if (App.prefs.clarao) { borda.className = tipo; void borda.offsetWidth; borda.classList.add('acende'); } App.fx(tipo === 'mitica' ? 'lendaria' : 'praia-splash', tipo === 'mitica' ? .45 : .4);
    const r = el.getBoundingClientRect(), cor = tipo === 'mitica' ? ['#ff3b52', '#ffb0b8', '#ffffff', '#ff5aa8'] : ['#35d6e0', '#c9fbff', '#ffd36a', '#ffffff'];
    if (!App.reduz.matches) App.particulas.solta(App.prefs.leve ? 18 : 54, n => ({ x: r.left + r.width * Math.random(), y: r.top + r.height * (tipo === 'mitica' ? Math.random() : .85), vx: sorte(-190, 190), vy: tipo === 'mitica' ? sorte(-240, 120) : sorte(-330, -60), ar: 1.6, vida: sorte(.7, 1.6), tam: sorte(3, 9), tipo: tipo === 'mitica' && n % 3 ? 'caco' : 'ponto', gr: sorte(-7, 7), cor: cor[n % 4] }));
    await new Promise(ok => setTimeout(ok, 5600)); el.classList.remove('visivel'); borda.classList.remove('acende'); await new Promise(ok => setTimeout(ok, 500));
  };
  const anda = async () => { if (mostrando) return; mostrando = true; while (fila.length) { if (Date.now() - fila[0].em > 18e4) { fila.shift(); continue; } if (ocupado()) { await new Promise(ok => setTimeout(ok, 700)); continue; } await pinta(fila.shift()); } mostrando = false; };
  /* nada do que chega entra na tela sem conferir */
  const mostra = q => { const c = (Array.isArray(q?.c) ? q.c : []).filter(id => typeof id === 'string' && vale(id)); if (!c.length || !App.prefs.avisos) return; fila.push({ n: String(q.n || 'Alguém').slice(0, 16), c, em: Date.now() }); if (fila.length > 6) fila.shift(); anda(); };
  return {
    mostra, ocupado,
    /* chamada quando a pessoa termina de revelar as cartas (assim o aviso nunca estraga a surpresa) */
    async conta(ids) {
      ids = ids.filter(vale); if (!ids.length) return; if (!window.LOGIN_PROPRIO) { mostra({ n: meu || 'Você', c: ids }); return; }
      if (App.conta.est.modo !== 'conta') return; try { await fetch(EXCLUSIVO.servidor + '/novidade', { method: 'POST', headers: { Authorization: 'Bearer ' + await LOGIN_PROPRIO.selo(), 'Content-Type': 'application/json' }, body: JSON.stringify({ cartas: ids }) }); } catch { }
    },
    liga(db, nome) {
      meu = nome; if (!window.LOGIN_PROPRIO) return;
      db.doc('novidades/ultimas').onSnapshot(s => {
        if (s.metadata?.fromCache) return; let l = []; try { l = JSON.parse(s.exists ? s.data().lista : '[]') || []; } catch { } const topo = Math.max(0, ...l.map(q => +q.t || 0));
        if (ate !== null) for (const q of l.filter(q => +q.t > ate).sort((a, b) => a.t - b.t)) mostra(q); ate = Math.max(ate || 0, topo);
      }, () => { });
    }
  };
})();
