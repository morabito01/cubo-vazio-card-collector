/* Roleta da Sorte: um giro a cada 24 horas. O prêmio é sorteado e salvo na conta antes de a roda começar a girar:
   fechar o jogo no meio não perde o prêmio nem devolve o giro. */
App.roleta = (() => {
  const { $, cria, sorte } = App, num = n => n.toLocaleString('pt-BR'), ESPERA = ROLETA_HORAS * 36e5, N = ROLETA.length, A = 360 / N, roda = $('#roda'), bt = $('#girar'), diz = $('#roleta-diz'), LOCAL = 'cubo-vazio-roleta';
  const EX = ROLETA.findIndex(p => p.exclusivo), acabou = () => App.exclusivo.est.restam === 0, chance = i => i === EX ? (acabou() ? 0 : ROLETA[i].chance) : ROLETA[i].chance + (i === 0 && acabou() ? ROLETA[EX].chance : 0), comprar = $('#girar-pago');
  const nome = p => p.exclusivo ? 'o Card Exclusivo' : p.cristais ? `${num(p.cristais)} cristais` : `${p.quantos}× ${PACOTES.find(q => q.id === p.pacote).nome}`, cor = p => p.exclusivo ? ['#8d909c', '#ffffff'] : p.pacote === 'mitico' ? ['#ff5aa8', '#ffe3f2'] : p.cristais >= 5000 ? ['#ffb81f', '#fff3c4'] : p.cristais ? ['#2f86ff', '#d8f0ff'] : p.pacote === 'deuses' ? ['#5a6bff', '#dfe4ff'] : ['#ee1515', '#ffd9cf'];
  let doc = null, publica = () => { }, est = { quando: 0, giros: 0, cristais: 0, pacotes: {} }, ligada = false, girando = false, dif = 0, ang = 0, ganhou = null;
  /* a roda, desenhada em SVG e girada inteira (barato para o celular) */
  const P = (r, g) => { const a = (g - 90) * Math.PI / 180; return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`; };
  const RUNAS = ['M0 0V10M0 0L5 3L0 5L5 10', 'M3 0V10M0 4L3 0L6 4', 'M0 0V10M5 1L0 5L5 9', 'M0 0V10M0 3L5 7M5 0V10', 'M0 10V0L5 4V10', 'M0 0V10M0 1L5 4M0 5L5 8', 'M0 0L5 10M5 0L0 10', 'M2 0V10M0 7L4 3'];
  roda.innerHTML = `<svg viewBox="-300 -300 600 600" role="img" aria-label="Roleta com ${N} prêmios"><defs>
    <radialGradient id="g-azul" gradientUnits="userSpaceOnUse" r="262"><stop offset=".3" stop-color="#050b1c"/><stop offset="1" stop-color="#12408f"/></radialGradient>
    <radialGradient id="g-rubro" gradientUnits="userSpaceOnUse" r="262"><stop offset=".3" stop-color="#1a0407"/><stop offset="1" stop-color="#8d0f17"/></radialGradient>
    <radialGradient id="g-ouro" gradientUnits="userSpaceOnUse" r="262"><stop offset=".3" stop-color="#2e1700"/><stop offset="1" stop-color="#d08a12"/></radialGradient>
    <linearGradient id="g-holo" gradientUnits="userSpaceOnUse" x1="-90" y1="-250" x2="90" y2="-90"><stop stop-color="#ff4fa3"/><stop offset=".34" stop-color="#8a3dff"/><stop offset=".68" stop-color="#1f8fd6"/><stop offset="1" stop-color="#0f6b5c"/></linearGradient></defs>
    <circle r="297" fill="#0b0406"/><circle r="295" fill="none" stroke="#fff3e0" stroke-width="3"/>
    ${ROLETA.map((p, i) => `<path class="fatia" d="M0 0L${P(262, -A / 2)}A262 262 0 0 1 ${P(262, A / 2)}Z" transform="rotate(${i * A})" fill="${p.exclusivo ? '#020203' : `url(#g-${p.pacote === 'mitico' ? 'holo' : p.cristais >= 5000 ? 'ouro' : p.cristais ? 'azul' : 'rubro'})`}"/>`).join('')}
    ${ROLETA.map((_, i) => `<path d="M0 -96V-262" transform="rotate(${(i + .5) * A})" stroke="#fff3e0" stroke-width="2.4" opacity=".85"/>`).join('')}
    <circle r="262" fill="none" stroke="#fff3e0" stroke-width="3.4"/>
    ${Array.from({ length: N * 5 }, (_, i) => i % 5 === 0 ? '' : `<path d="${RUNAS[(i * 5) % 8]}" transform="rotate(${i * A / 5 + A / 2}) translate(-4 -288) scale(1.7)" fill="none" stroke="#e8d3bd" stroke-width="1.2"/>`).join('')}
    ${ROLETA.map((_, i) => `<path d="M0 -290L9 -279L0 -268L-9 -279Z" transform="rotate(${(i + .5) * A})" fill="#ee1515" stroke="#ffd9cf" stroke-width="1.2"/>`).join('')}
    ${ROLETA.map((p, i) => `<g transform="rotate(${i * A})" text-anchor="middle"${p.exclusivo ? ' id="fatia-exclusiva"' : ''}>${p.exclusivo
      ? `<rect x="-37" y="-256" width="74" height="103.6" rx="4" fill="#000" stroke="#c9ccd6" stroke-width="1.6"/><text class="preto" y="-206" font-size="16">CARD</text><text class="preto" y="-190" font-size="11.5">EXCLUSIVO</text><text id="fatia-resta" class="mudo" y="-131" font-size="18"></text>`
      : p.cristais
      ? `<use href="#i-cristal" x="-27" y="-246" width="54" height="54"/><text y="-155" font-size="${p.cristais > 999 ? 41 : 46}">${num(p.cristais)}</text><text class="mudo" y="-131" font-size="21">cristais</text>`
      : `<image href="img/roleta-${p.pacote}.webp" x="-31" y="-254" width="62" height="96.8"/><text y="-122" font-size="38">${p.quantos}×</text>`}</g>`).join('')}</svg>`;
  const lista = $('#roleta-chances'), maior = Math.max(...ROLETA.map(p => p.chance));
  const tabela = () => { lista.replaceChildren(); for (const [p, ch] of ROLETA.map((p, i) => [p, chance(i)]).sort((a, b) => b[1] - a[1])) { const l = cria('li', '', lista), [c, k] = cor(p); l.style.setProperty('--cor', c); l.style.setProperty('--clara', k); cria('b', '', l).textContent = p.exclusivo ? 'Card Exclusivo' : nome(p); const f = cria('i', '', l); f.style.setProperty('--p', Math.max(.02, ch / maior)); cria('span', '', l).textContent = p.exclusivo && !ch ? 'esgotado' : ch.toLocaleString('pt-BR') + '%'; } };
  App.exclusivo.ouvir(e => { const r = e.restam; tabela(); $('#fatia-exclusiva').style.opacity = r === 0 ? .45 : 1; $('#fatia-resta').textContent = r === null ? '' : r ? `resta${r > 1 ? 'm' : ''} ${r}` : 'esgotado';
    $('#exclusivo-resta').textContent = `Card Exclusivo: só existem ${e.total} no jogo inteiro.` + (r === null ? '' : r === 0 ? ' Todos já foram ganhos' : r === 1 ? ' Resta 1' : ` Restam ${r}`) + (e.ganhadores.length ? ` (${e.ganhadores.map(g => g.nome).join(' e ')}).` : r === null ? '' : '.'); });
  const prazo = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('prazo')), 10000))]);
  /* a hora vem do servidor sempre que der */
  const hora = async () => { if (App.conta.db?.hora && doc) return App.conta.db.hora(); if (location.protocol !== 'file:') try { const d = Date.parse((await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' })).headers.get('date')); if (d) return d; } catch { } return Date.now(); };
  const agora = () => Date.now() + dif, falta = () => Math.max(0, (est.quando || 0) + ESPERA - agora());
  const le = async () => { if (!doc) { try { return JSON.parse(localStorage.getItem(LOCAL)) || {}; } catch { return {}; } } const s = await doc.get(); if (s.metadata?.fromCache) throw Error('sem conexão'); return s.exists ? s.data() : {}; };
  const grava = async v => { if (doc) await doc.set(v); else localStorage.setItem(LOCAL, JSON.stringify(v)); };
  const usa = d => { est = { quando: +d?.quando || 0, giros: +d?.giros || 0, cristais: +d?.cristais || 0, pacotes: { ...d?.pacotes } }; App.armazem.roleta(est); publica(); pinta(); };
  const relogio = ms => { const s = Math.ceil(ms / 1000), d = n => String(n).padStart(2, '0'); return `${d(s / 3600 | 0)}:${d((s / 60 | 0) % 60)}:${d(s % 60)}`; };
  const texto = (t, premio) => { if (diz.textContent !== t) diz.textContent = t; diz.classList.toggle('premio', !!premio); };
  const pinta = () => {
    if (!ligada) return; const f = falta(), m = $('#m-roleta'), t = f ? `próximo giro em ${f > 36e5 ? Math.ceil(f / 36e5) + ' h' : Math.ceil(f / 6e4) + ' min'}` : 'seu giro grátis está pronto'; if (m.textContent !== t) m.textContent = t; $('#menu-roleta').classList.toggle('pronta', !f);
    if (girando) return; bt.disabled = !!f; $('#girar-teste').disabled = false; comprar.disabled = false; const b = $('span', bt), r = f ? relogio(f) : 'Girar grátis'; if (b.textContent !== r) b.textContent = r; bt.setAttribute('aria-label', f ? 'Próximo giro ainda não liberado' : 'Girar a roleta de graça');
    if (!ganhou) texto(f ? 'Você já girou. O próximo grátis libera quando o relógio zerar.' : 'Seu giro grátis está pronto. Boa sorte!');
  };
  /* o card exclusivo é sorteado antes, pelo servidor; aqui saem os outros prêmios (no giro de teste entra tudo) */
  const sorteia = tudo => { const w = ROLETA.map((_, i) => i === EX && !tudo ? 0 : chance(i)); let x = Math.random() * w.reduce((s, v) => s + v, 0); for (let i = 0; i < N; i++) if ((x -= w[i]) < 0) return i; return 0; };
  const anima = async i => {
    const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, de = ang, alvo = Math.ceil(de / 360) * 360 + (calmo ? 1 : 7) * 360 - i * A + sorte(-A * .36, A * .36), pt = $('#ponteiro'); let casa = Math.floor(de / A + .5), ult = 0, bate = 0;
    App.fx('carta-sobe', .7); await App.animar(calmo ? 1.2 : 7, (e, k) => {
      const r = k < .06 ? -7 * Math.sin(k / .06 * Math.PI / 2) : 0, q = k < .06 ? 0 : 1 - Math.pow(1 - (k - .06) / .94, 3.6), a = ang = k < .06 ? de + r : App.mistura(de - 7, alvo, q); roda.style.transform = `rotate(${a}deg)`;
      const c = Math.floor(a / A + .5), t = performance.now(); if (c !== casa) { casa = c; bate = 1; if (t - ult > 55) { ult = t; App.fx('clique', .55, 1.25); } } bate *= .86; pt.style.transform = `translateX(-50%) rotate(${-24 * bate}deg)`;
    }, App.E.linear); pt.style.transform = ''; ang = alvo % 360; roda.style.transform = `rotate(${ang}deg)`;
  };
  const festa = (i, p) => {
    const q = roda.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height * .17, [c, k] = cor(p), forte = p.maximo || p.pacote === 'deuses' || p.cristais >= 1000; $('#roda').querySelectorAll('.fatia')[i].classList.add('ganhou');
    App.fx(p.maximo ? 'lendaria' : forte ? 'epica' : 'rara', .9); App.particulas.anel({ ret: { x, y, l: 20, a: 20 }, de: 0, ate: forte ? 420 : 240, vida: .9, cor: c, larg: 16 }); if (forte) App.tremer(p.maximo ? 18 : 8, p.maximo ? .8 : .4); if (p.pacote === 'mitico') App.clarao([1.1, .8, 1.2], .7);
    App.particulas.solta(p.maximo ? 170 : forte ? 110 : 60, n => { const g = sorte(0, 6.283), v = sorte(90, forte ? 720 : 460); return { x, y, vx: Math.cos(g) * v, vy: Math.sin(g) * v - 120, ar: 1.7, vida: sorte(.8, 1.9), tam: sorte(3, 11), tipo: n % 3 ? 'caco' : 'ponto', gr: sorte(-8, 8), cor: p.pacote === 'mitico' ? ['#ff4fa3', '#ffd25a', '#fff3e0', '#7fd8ff', '#a06bff'][n % 5] : n % 4 ? c : k }; });
    if (p.cristais) { const s = $('#saldo .cristal').getBoundingClientRect(), al = { x: s.left + s.width / 2, y: s.top + s.height / 2, l: 6, a: 6 }; setTimeout(() => App.particulas.solta(30, n => ({ x: x + sorte(-30, 30), y: y + sorte(-20, 20), vx: sorte(-160, 260), vy: sorte(-160, 120), puxa: al, forca: 1500, vida: sorte(.7, 1.1), tam: sorte(5, 11), tipo: n % 3 ? 'caco' : 'ponto', gr: sorte(-7, 7), cor: ['#69bbff', '#2f86ff', '#d8f0ff'][n % 3] })), 350); }
  };
  const gira = async (teste, pago, forca) => {
    if (girando || !ligada || !teste && !pago && falta()) return; if (pago && App.armazem.cristais < GIRO_PRECO) { ganhou = true; texto(`Faltam ${num(GIRO_PRECO - App.armazem.cristais)} cristais para comprar um giro.`); return; } girando = true; ganhou = null; bt.disabled = comprar.disabled = $('#girar-teste').disabled = true; $('#roleta-loja').hidden = true; $('span', bt).textContent = 'Girando…'; texto(teste ? 'Giro de teste: não vale prêmio.' : 'A roda decide…'); roda.querySelector('.ganhou')?.classList.remove('ganhou');
    let novo = null, i = forca ?? sorteia(teste), pagou = false, carta = null;
    if (!teste) try {
      const [h, d] = await prazo(Promise.all([hora(), le()])); dif = h - Date.now(); if (!pago && (+d.quando || 0) + ESPERA > h) { girando = false; usa(d); return; }
      if (pago && !(pagou = App.armazem.cobra(GIRO_PRECO))) throw 0; carta = await App.exclusivo.sorteia(!!pago); if (carta) i = EX; const p = ROLETA[i];
      novo = { quando: pago ? +d.quando || 0 : h, giros: (+d.giros || 0) + 1, cristais: (+d.cristais || 0) + (p.cristais || 0), pacotes: { ...d.pacotes } }; if (p.pacote) novo.pacotes[p.pacote] = (+novo.pacotes[p.pacote] || 0) + p.quantos; await prazo(grava(novo)).catch(e => { if (!carta) throw e; });
    } catch { if (pagou) App.armazem.cobra(-GIRO_PRECO); girando = false; ganhou = true; pinta(); texto('Sem conexão com o servidor agora. Confira a internet e tente de novo.'); return; }
    const p = ROLETA[i]; await anima(i); girando = false; ganhou = p; if (novo) usa(novo); else pinta(); festa(i, p);
    texto(teste ? `Teste: cairia ${nome(p)}. Não vale prêmio.` : `Você ganhou ${nome(p)}!`, true); if (!teste) { if (p.pacote && p.pacote !== 'mitico') $('#roleta-loja').hidden = false; if (document.body.dataset.cena !== 'roleta') App.aviso(`Você ganhou ${nome(p)} na roleta!`); }
    if (p.exclusivo) { await App.esperar(1.6); if (document.body.dataset.cena === 'roleta') teste ? App.abertura.teste(EXCLUSIVO.carta) : App.abertura.premio(EXCLUSIVO.carta, carta); }
  };
  bt.onclick = () => gira(false); comprar.onclick = () => gira(false, true); $('#exclusivo-teste').onclick = () => { if (!App.conta.est.adm) return; App.vai('roleta'); setTimeout(() => gira(true, false, EX), 700); }; $('#girar-teste').onclick = () => { if (App.conta.est.adm) gira(true); }; $('#roleta-teste').onclick = () => { if (!App.conta.est.adm) return; App.vai('roleta'); setTimeout(() => gira(true), 700); }; setInterval(() => { if (!document.hidden) pinta(); }, 1000);
  return {
    liga(d, p) { doc = d; if (p) publica = p; ligada = true; if (!doc) { le().then(usa); return; } pinta(); doc.onSnapshot(s => { if (!girando) usa(s.exists ? s.data() : {}); }, () => { }); },
    /* ao abrir a tela, acerta o relógio pelo do servidor */
    mostra() { App.exclusivo.ve(); if (girando) return; ganhou = null; $('#roleta-loja').hidden = true; roda.querySelector('.ganhou')?.classList.remove('ganhou'); pinta(); if (ligada) hora().then(h => { dif = h - Date.now(); pinta(); }).catch(() => { }); }
  };
})();
