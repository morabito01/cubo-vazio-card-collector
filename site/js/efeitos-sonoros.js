/* Efeitos sonoros: App.fx('nome', volume 0..1, velocidade). Usa o volume de efeitos das opções; arquivos em audio/fx */
App.fx = (() => {
  const local = location.protocol === 'file:', guard = {}; let ctx = null, mestre = null;
  const acorda = () => { try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); mestre = ctx.createDynamicsCompressor(); mestre.threshold.value = -10; mestre.ratio.value = 5; mestre.connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume(); } catch { } };
  for (const ev of ['pointerdown', 'pointerup', 'keydown']) addEventListener(ev, acorda, { passive: true });
  const pega = n => guard[n] ||= fetch(`audio/fx/${n}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).catch(() => null);
  const toca = async (n, v = 1, vel = 1) => {
    const g = Math.min(1, (App.som?.efeitos ?? .6) * 1.15) * v; if (g < .01 || document.hidden) return;
    try {
      if (local) { const a = new Audio(`audio/fx/${n}.mp3`); a.volume = Math.min(1, g); a.playbackRate = vel; await a.play(); return; }
      acorda(); if (!ctx) return; const t = performance.now(), b = await pega(n); if (!b || performance.now() - t > 350) return; const s = ctx.createBufferSource(), q = ctx.createGain(); s.buffer = b; s.playbackRate.value = vel; q.gain.value = g; s.connect(q).connect(mestre); s.start();
    } catch { }
  };
  /* baixa antes o que vai ser usado, sem travar nada */
  toca.prepara = l => { if (!local) { acorda(); if (ctx) l.forEach(pega); } };
  return toca;
})();
