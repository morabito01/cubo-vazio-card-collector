/* Evento no menu inicial: três cartas da coleção em leque, que vão se revezando. Enquanto houver menos de três, o verso ocupa o lugar. */
(() => {
  const { $, cria } = App, ev = $('#evento'), leque = $('.leque', ev), l = window.EVENTO ? CARTAS.filter(c => c.colecao === EVENTO.colecao) : []; if (!l.length) return;
  const mini = c => App.versao(c.imagem.replace('cartas/', 'cartas/mini/')), fila = [...l].sort(() => Math.random() - .5), n = l.length; let prox = 3, vez = 0;
  const lugares = [0, 1, 2].map(i => { const s = cria('i', '', leque), m = cria('img', '', s); m.alt = ''; m.decoding = 'async'; return m; });
  if (n < 3) { lugares[0].src = mini(l[0]); lugares[2].src = mini(l[1] || l[0]); lugares[1].src = App.versao(VERSO_PADRAO); leque.classList.add('com-verso'); } else lugares.forEach((m, i) => { m.src = mini(fila[i]); });
  const pac = PACOTES.find(p => p.id === EVENTO.pacote), fundo = $('.sol-fundo'), cena = $('#evento-cena'), cx = $('.chama span', ev);
  if (pac) cx.innerHTML = `Abrir por ${App.loja.cristal} ${App.loja.num(pac.preco)}`; else $('.chama', ev).hidden = true;
  ev.setAttribute('aria-label', `Evento Férias de Verão: ir para a loja`); $('.destaque').classList.add('com-evento'); ev.hidden = fundo.hidden = false;
  /* a praia: poucos pixels e 24 quadros por segundo, só com o menu aberto; no modo leve, um quadro parado */
  let ult = -9, parada = false; App.quadros.add((dt, t) => {
    if (document.hidden || document.body.dataset.cena !== 'inicio' || t - ult < 1 / 24) return; const fixo = App.prefs.leve || App.reduz.matches; if (fixo && parada) return; ult = t;
    const l = fundo.clientWidth, d = Math.min(App.dpr(1.25), (App.movel ? 380 : 560) / Math.max(l, 1)), n = l * d | 0; if (n < 8) return; if (cena.width !== n) cena.width = cena.height = n; parada = App.banners.pinta('evento-verao', cena, fixo ? 6 : t + 6) && fixo;
  });
  /* a troca só acontece com o menu na tela, e a imagem é carregada antes para não piscar */
  if (n > 3) setInterval(async () => { if (document.hidden || document.body.dataset.cena !== 'inicio') return; const m = lugares[vez++ % 3], im = new Image(); im.src = mini(fila[prox++ % n]); try { await im.decode(); } catch { return; } m.classList.add('troca'); setTimeout(() => { m.src = im.src; m.classList.remove('troca'); }, 380); }, 3600);
})();
