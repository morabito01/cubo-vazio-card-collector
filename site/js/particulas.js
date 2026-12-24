/* Motor de partículas, anéis de choque e raios elétricos (fica por cima das cartas, sem cobrir a arte) */
App.particulas = (() => {
  const tela = App.$('#particulas'), g = tela.getContext('2d'), { sorte, rgb } = App, lista = [], aneis = [], raios = [], cortes = [], TAU = Math.PI * 2;
  let protege = []; const cache = {};
  const ponto = cor => cache[cor] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), [r, v, b] = rgb(cor), d = x.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, `rgba(${r},${v},${b},1)`); d.addColorStop(.16, `rgba(${r},${v},${b},.85)`); d.addColorStop(.4, `rgba(${r},${v},${b},.22)`); d.addColorStop(1, `rgba(${r},${v},${b},0)`); x.fillStyle = d; x.fillRect(0, 0, 64, 64); return c; })();
  const mede = () => { const d = App.dpr(1.5); tela.width = innerWidth * d; tela.height = innerHeight * d; tela.d = d; };
  /* ponto e normal no contorno de um retângulo {x,y,l,a} (centro e meias medidas); s de 0 a 1 */
  const contorno = (r, s, fora = 0) => {
    const L = r.l * 2, A = r.a * 2, P = 2 * (L + A); let d = ((s % 1) + 1) % 1 * P;
    if (d < L) return { x: r.x - r.l + d, y: r.y - r.a - fora, nx: 0, ny: -1 }; d -= L;
    if (d < A) return { x: r.x + r.l + fora, y: r.y - r.a + d, nx: 1, ny: 0 }; d -= A;
    if (d < L) return { x: r.x + r.l - d, y: r.y + r.a + fora, nx: 0, ny: 1 }; d -= L;
    return { x: r.x - r.l - fora, y: r.y + r.a - d, nx: -1, ny: 0 };
  };
  const solta = (n, f) => { const cheio = App.prefs.leve ? 500 : 1400; if (App.prefs.leve && n > 3) n = Math.ceil(n * .45); for (let i = 0; i < n && lista.length < cheio; i++) { const o = { x: 0, y: 0, vx: 0, vy: 0, g: 0, ar: 0, vida: 1, tam: 6, cor: '#ffffff', tipo: 'ponto', rot: 0, gr: 0, onda: 0, fase: sorte(TAU), alfa: 1, ...f(i, n) }; o.t = 0; lista.push(o); } };
  const anel = o => aneis.push({ t: 0, vida: .8, de: 0, ate: 300, larg: 14, cor: '#ffffff', alfa: 1, ...o });
  const raio = o => raios.push({ t: 0, vida: .12, cor: '#a441ff', larg: 2, ...o });
  const corte = o => cortes.push({ t: 0, vida: .55, larg: 12, cor: '#ff1f35', ...o });
  const quebrado = (a, b, amp, n = 7) => { const p = [a]; for (let i = 1; i < n; i++) { const k = i / n; p.push({ x: a.x + (b.x - a.x) * k + sorte(-amp, amp), y: a.y + (b.y - a.y) * k + sorte(-amp, amp) }); } p.push(b); return p; };
  const desenha = dt => {
    const d = tela.d || 1; g.setTransform(d, 0, 0, d, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, innerWidth, innerHeight); if (!lista.length && !aneis.length && !raios.length && !cortes.length) return;
    g.globalCompositeOperation = 'lighter';
    for (let i = aneis.length - 1; i >= 0; i--) {
      const a = aneis[i]; a.t += dt; const k = a.t / a.vida; if (k >= 1) { aneis.splice(i, 1); continue; } if (k < 0) continue; const e = 1 - (1 - k) ** 3, r = a.de + (a.ate - a.de) * e; g.globalAlpha = (1 - k) ** 1.5 * a.alfa; g.strokeStyle = a.cor;
      for (const [w, al] of [[1, .25], [.45, .5], [.14, 1]]) { g.globalAlpha = (1 - k) ** 1.5 * a.alfa * al; g.lineWidth = Math.max(.6, a.larg * w * (1 - k * .7)); g.beginPath(); if (a.ret) { const R = a.ret, f = r; g.roundRect(R.x - R.l - f, R.y - R.a - f, (R.l + f) * 2, (R.a + f) * 2, 8 + f * .6); } else g.ellipse(a.x, a.y, r, r * (a.achata || 1), 0, 0, TAU); g.stroke(); }
    }
    for (let i = lista.length - 1; i >= 0; i--) {
      const p = lista[i]; p.t += dt; if (p.t < 0) continue; const k = p.t / p.vida; if (k >= 1) { lista[i] = lista[lista.length - 1]; lista.pop(); continue; }
      if (p.puxa) { const dx = p.puxa.x - p.x, dy = p.puxa.y - p.y, q = Math.hypot(dx, dy) || 1, f = p.forca * (.4 + k * 2.4); p.vx += dx / q * f * dt; p.vy += dy / q * f * dt; if (q < 14) { p.t = p.vida; continue; } }
      const ar = Math.exp(-p.ar * dt); p.vx *= ar; p.vy = p.vy * ar + p.g * dt; p.x += (p.vx + (p.onda ? Math.sin(p.fase + p.t * 2.4) * p.onda : 0)) * dt; p.y += p.vy * dt; p.rot += p.gr * dt;
      const al = p.alfa * Math.min(1, k * 9) * (1 - k) ** .8; g.globalAlpha = Math.min(1, al);
      if (p.tipo === 'ponto') { const s = p.tam * (1 - k * .4); g.drawImage(ponto(p.cor), p.x - s, p.y - s, s * 2, s * 2); }
      else if (p.tipo === 'faisca') { const v = Math.hypot(p.vx, p.vy), l = Math.min(70, 4 + v * .055), ux = p.vx / (v || 1), uy = p.vy / (v || 1); g.strokeStyle = p.cor; g.lineCap = 'round'; g.lineWidth = p.tam * (1 - k * .6); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - ux * l, p.y - uy * l); g.stroke(); g.globalAlpha = al * .6; const s = p.tam * 3; g.drawImage(ponto(p.cor), p.x - s, p.y - s, s * 2, s * 2); }
      else if (p.tipo === 'caco' || p.tipo === 'folha' || p.tipo === 'lasca') {
        const s = p.tam, c = Math.cos(p.rot), n = Math.sin(p.rot), f = Math.cos(p.rot * 1.7 + p.fase), br = .35 + .65 * Math.abs(f); g.globalAlpha = al * br; g.fillStyle = p.cor; g.setTransform(d * c, d * n, -d * n * (.25 + .75 * Math.abs(f)), d * c * (.25 + .75 * Math.abs(f)), p.x * d, p.y * d); g.beginPath();
        if (p.tipo === 'caco') { g.moveTo(0, -s * 1.7); g.lineTo(s * .55, 0); g.lineTo(0, s * 1.1); g.lineTo(-s * .5, -.1 * s); } else if (p.tipo === 'folha') { g.moveTo(0, -s); g.quadraticCurveTo(s * .8, 0, 0, s); g.quadraticCurveTo(-s * .8, 0, 0, -s); } else g.rect(-s * .5, -s * .5, s, s); g.fill(); g.setTransform(d, 0, 0, d, 0, 0);
      }
      else if (p.tipo === 'estrela') { const s = p.tam * Math.sin(Math.PI * k), w = Math.max(1, s * .07); g.globalAlpha = p.alfa * Math.sin(Math.PI * k); g.fillStyle = p.cor; for (const q of [0, 1]) { const a = q ? s * .72 : s; g.beginPath(); if (q) { g.moveTo(p.x - a, p.y); g.lineTo(p.x, p.y - w); g.lineTo(p.x + a, p.y); g.lineTo(p.x, p.y + w); } else { g.moveTo(p.x, p.y - a); g.lineTo(p.x + w, p.y); g.lineTo(p.x, p.y + a); g.lineTo(p.x - w, p.y); } g.fill(); } g.drawImage(ponto(p.cor), p.x - s * .3, p.y - s * .3, s * .6, s * .6); }
    }
    g.lineJoin = 'round';
    for (let i = raios.length - 1; i >= 0; i--) { const r = raios[i]; r.t += dt; const k = r.t / r.vida; if (k >= 1) { raios.splice(i, 1); continue; } for (const [w, a, c] of [[7, .16, r.cor], [3, .45, r.cor], [1, 1, '#ffffff']]) { g.globalAlpha = a * (1 - k * k); g.strokeStyle = c; g.lineWidth = r.larg * w; g.beginPath(); r.pts.forEach((q, j) => j ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.stroke(); } }
    for (let i = cortes.length - 1; i >= 0; i--) { /* fuso de luz: a ponta corre, a cauda some */
      const q = cortes[i]; q.t += dt; const k = q.t / q.vida; if (k >= 1) { cortes.splice(i, 1); continue; } if (k < 0) continue;
      const a = Math.max(0, (k - .22) / .78) ** 2 * .9, b = Math.min(1, k * 7), dx = q.x1 - q.x0, dy = q.y1 - q.y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, f = 1 - k;
      for (const [w, al, cor] of [[3.4, .22, q.cor], [1.5, .6, q.cor], [.55, 1, '#ffffff']]) { g.globalAlpha = al * Math.min(1, f * 1.8); g.fillStyle = cor; g.beginPath(); for (let j = 0; j <= 24; j++) { const s = j / 24, z = a + (b - a) * s, h = q.larg * w * f * (1 - Math.abs(2 * s - 1) ** 2.2) * .5; g.lineTo(q.x0 + dx * z + nx * h, q.y0 + dy * z + ny * h); } for (let j = 24; j >= 0; j--) { const s = j / 24, z = a + (b - a) * s, h = q.larg * w * f * (1 - Math.abs(2 * s - 1) ** 2.2) * .5; g.lineTo(q.x0 + dx * z - nx * h, q.y0 + dy * z - ny * h); } g.fill(); }
    }
    for (const pr of protege) if (pr.forca > .01) { const r = pr.ret, m = Math.min(r.l, r.a); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (let i = 0; i < 5; i++) { g.globalAlpha = pr.forca * [.35, .4, .5, .6, .9][i]; const e = m * (.03 + i * .035); g.fillRect(r.x - r.l + e, r.y - r.a + e, (r.l - e) * 2, (r.a - e) * 2); } }
  };
  mede(); App.quadros.add(desenha);
  return { solta, anel, raio, corte, quebrado, contorno, mede, protege: l => { protege = l; }, limpa: () => { lista.length = aneis.length = raios.length = cortes.length = 0; protege = []; }, get total() { return lista.length; } };
})();
