/* Instalar como app do computador (pelo app do Claude) e ícone do app instalado */
(async () => {
  try {
    const d = await window.claude?.use?.('desktop'); if (!d) return;
    if (d.app?.dock) {
      const i = new Image(); i.src = 'img/logo.webp'; await i.decode();
      const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
      g.beginPath(); g.roundRect(4, 4, 248, 248, 52); g.clip(); const f = g.createRadialGradient(128, 128, 10, 128, 128, 170); f.addColorStop(0, '#5c0a10'); f.addColorStop(1, '#0a0508'); g.fillStyle = f; g.fillRect(0, 0, 256, 256);
      g.drawImage(i, 256, 62, 740, 740, 22, 20, 212, 212); await d.app.dock.setIcon(c.toDataURL('image/png'));
      return;
    }
    const b = App.$('#instalar'), mostra = s => {
      if (s === 'cancelled' || s === 'opened' || s === 'failed') return;
      const abre = s === 'installed' && d.install.open; b.hidden = !(abre || s === 'available'); b.textContent = abre ? 'Abrir o app instalado' : 'Instalar no computador';
      b.onclick = () => d.install[abre ? 'open' : 'request']().then(mostra, () => { });
    };
    mostra(await d.install.state());
  } catch { }
})();
