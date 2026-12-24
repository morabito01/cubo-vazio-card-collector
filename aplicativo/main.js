/* Janela do jogo no Windows. O jogo em si fica no site: toda mudança publicada lá aparece aqui na próxima vez que abrir.
   O electron-updater atualiza só esta casca, quando sai um instalador novo. */
const { app, BrowserWindow, shell, Menu } = require('electron'), { autoUpdater } = require('electron-updater'), path = require('path');
const SITE = 'https://morabito01.github.io/cubo-vazio-card-collector/'; let janela = null;
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
const abre = () => {
  janela = new BrowserWindow({ width: 1280, height: 800, minWidth: 420, minHeight: 600, backgroundColor: '#070304', title: 'Cubo Vazio Card Collector', icon: path.join(__dirname, 'icone.png'), show: false, webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true } });
  janela.once('ready-to-show', () => { janela.maximize(); janela.show(); });
  const c = janela.webContents, carrega = () => janela.loadURL(SITE, { extraHeaders: 'Cache-Control: no-cache\n' }).catch(() => { });
  c.on('did-fail-load', (e, cod, txt, url, principal) => { if (principal && cod !== -3) janela.loadFile('sem-internet.html'); });
  /* só o jogo abre aqui dentro; qualquer outro endereço vai para o navegador */
  const fora = u => { if (/^https:/.test(u)) shell.openExternal(u); };
  c.setWindowOpenHandler(({ url }) => { fora(url); return { action: 'deny' }; }); c.on('will-navigate', (e, url) => { if (url.startsWith(SITE)) return; e.preventDefault(); fora(url); });
  c.session.setPermissionRequestHandler((_, p, ok) => ok(p === 'fullscreen'));
  c.on('before-input-event', (e, k) => { if (k.type !== 'keyDown') return; if (k.key === 'F11') { janela.setFullScreen(!janela.isFullScreen()); e.preventDefault(); } if (k.key === 'F5') { carrega(); e.preventDefault(); } });
  carrega();
};
if (!app.requestSingleInstanceLock()) app.quit(); else {
  app.on('second-instance', () => { if (janela) { if (janela.isMinimized()) janela.restore(); janela.focus(); } });
  app.whenReady().then(() => { Menu.setApplicationMenu(null); abre(); autoUpdater.checkForUpdatesAndNotify().catch(() => { }); }); app.on('window-all-closed', () => app.quit());
}
