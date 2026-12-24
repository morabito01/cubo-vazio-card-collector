/* Volumes separados (geral, música e efeitos) e a música de fundo, que toca em laço a partir do primeiro toque (o navegador não deixa antes) */
App.som = (() => {
  const { $ } = App, CHAVE = 'cubo-vazio-som', caixa = $('#som'), botao = $('#mudo'), a = new Audio(), v = { geral: 1, musica: .5, efeitos: .65, mudo: false }; let fator = 0, ganho = null, tocando = false;
  try {
    const n = JSON.parse(localStorage.getItem(CHAVE)), velho = JSON.parse(localStorage.getItem('cubo-vazio-volume'));
    if (n) { for (const k of ['geral', 'musica', 'efeitos']) if (n[k] >= 0 && n[k] <= 1) v[k] = n[k]; v.mudo = !!n.mudo; } else if (velho?.vol >= 0 && velho.vol <= 1) { v.musica = velho.vol || .5; v.efeitos = Math.min(1, (velho.vol || .5) * 1.3); v.mudo = velho.vol === 0; }
  } catch { }
  a.src = 'audio/cubo-abertura.mp3'; a.loop = true; a.preload = 'none'; a.volume = 0;
  const fixo = (() => { const t = new Audio(); t.volume = .5; return t.volume !== .5; })();  // no iPhone o volume só muda pelo WebAudio
  const geral = () => v.mudo ? 0 : v.geral, aplica = () => { const q = Math.min(1, (geral() * v.musica) ** 2 * fator); if (ganho) ganho.gain.value = q; else a.volume = q; };
  const barras = [...document.querySelectorAll('[data-vol]')], mudos = [...document.querySelectorAll('[data-mudo]')];
  const mostra = () => {
    for (const b of barras) { const p = Math.round(v[b.dataset.vol] * 100); b.value = p; b.style.setProperty('--v', p + '%'); b.nextElementSibling.textContent = p + '%'; b.closest('label').classList.toggle('apagado', v.mudo); }
    for (const m of mudos) m.checked = v.mudo; caixa.classList.toggle('mudo', !geral());
  };
  const muda = (k, x) => { v[k] = x; if (k !== 'mudo' && x > 0) v.mudo = false; mostra(); aplica(); try { localStorage.setItem(CHAVE, JSON.stringify(v)); } catch { } };
  const comeca = () => {
    if (tocando) return; tocando = true; if (fixo && location.protocol !== 'file:') try { const c = new (window.AudioContext || window.webkitAudioContext)(); ganho = c.createGain(); c.createMediaElementSource(a).connect(ganho).connect(c.destination); a.volume = 1; c.resume(); } catch { ganho = null; }
    a.play().then(() => { if (a.currentTime < 1.6) a.currentTime = 1.6; App.animar(2.5, e => { fator = e; aplica(); }); }).catch(() => { tocando = false; });
  };
  for (const ev of ['pointerup', 'keydown']) addEventListener(ev, comeca);
  document.addEventListener('visibilitychange', () => { if (!tocando) return; document.hidden ? a.pause() : a.play().catch(() => { }); });
  for (const b of barras) { b.addEventListener('input', () => muda(b.dataset.vol, b.value / 100)); if (b.dataset.vol !== 'musica') b.addEventListener('change', () => App.fx('carta-vira', .8)); }
  for (const m of mudos) m.addEventListener('change', () => muda('mudo', m.checked));
  const abre = s => { caixa.classList.toggle('aberto', s); botao.setAttribute('aria-expanded', s); };
  botao.addEventListener('click', () => abre(!caixa.classList.contains('aberto'))); addEventListener('pointerdown', e => { if (!caixa.contains(e.target)) abre(false); }); addEventListener('keydown', e => { if (e.key === 'Escape') abre(false); });
  mostra();
  return { abaixa: (para, dur) => { const de = fator; if (tocando) App.animar(dur, e => { fator = App.mistura(de, para, e); aplica(); }); }, get efeitos() { return geral() * v.efeitos; }, get estado() { return { ...v, fator, tocando, pausado: a.paused, t: a.currentTime }; } };
})();
