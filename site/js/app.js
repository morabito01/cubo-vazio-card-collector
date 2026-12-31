/* Navegação e partida */
{
  const { $, animar } = App, F = App.fundo.est, corpo = document.body;
  App.escuroDe = cena => ['colecao', 'opcoes', 'fusao', 'adm', 'roleta', 'batalha', 'precos', 'perfil'].includes(cena) ? .72 : cena === 'loja' ? .22 : 0;
  const marca = cena => { for (const a of document.querySelectorAll('.abas a')) a.toggleAttribute('aria-current', a.hash === '#' + cena); if (location.hash !== '#' + cena && !App.teste) history.replaceState(null, '', '#' + cena); };
  const vai = App.vai = cena => {
    if (corpo.dataset.cena === 'abertura' || cena === 'adm' && !App.conta.est.adm) return; if (corpo.dataset.cena === cena) { marca(cena); if (cena === 'perfil') App.perfil.mostra(); return; } App.colecao.fecha(); if (corpo.dataset.cena === 'batalha') App.batalha.sai(); if (corpo.dataset.cena === 'perfil') App.perfil.sai(); corpo.dataset.cena = cena; if (cena === 'batalha') App.batalha.mostra(); if (cena === 'colecao') App.colecao.mostra(); if (cena === 'roleta') App.roleta.mostra(); if (cena === 'perfil') App.perfil.mostra(); const e0 = F.escuro, al = App.escuroDe(cena); animar(.5, e => { F.escuro = App.mistura(e0, al, e); });
    marca(cena); if (cena !== 'inicio') $('#' + cena).scrollTop = 0;
  };
  const cenas = ['inicio', 'loja', 'precos', 'colecao', 'fusao', 'batalha', 'roleta', 'perfil', 'opcoes', 'adm'], rota = () => vai(cenas.find(c => '#' + c === location.hash) || 'inicio');
  addEventListener('hashchange', rota); for (const a of document.querySelectorAll('a[href^="#"]')) a.addEventListener('click', e => { e.preventDefault(); if (corpo.dataset.cena !== 'abertura') { App.fx('clique', .5); vai(a.hash.slice(1)); } });
  addEventListener('resize', () => { App.fundo.mede(); App.pacote3d.mede(); App.particulas.mede(); });
  /* #teste-nero-mitica (ou outra raridade ou id de carta) no fim do endereço: só para o ADM, mostra a revelação sem gravar */
  const alvo = /^#teste-([\w-]+)$/.exec(location.hash)?.[1], destino = cenas.find(c => c !== 'inicio' && '#' + c === location.hash);
  App.fundo.liga();
  /* entrada: a abertura com a logo, o login e depois o menu. Links diretos (#loja, #teste-...) vão sem a abertura */
  const toca = App.prefs.entrada && !destino && !alvo; if (toca) App.intro.espera(); else corpo.classList.add('em-login');
  App.pacote3d.carregar(PACOTES[0]).then(() => { for (const p of PACOTES) if (p.variante > 3) App.pacote3d.propria?.(p).catch(() => { }); }).catch(() => { }).then(async () => {
    if (toca) { await App.intro.roda(true); App.solta3d(); } const eu = await App.conta.entra(); corpo.classList.remove('em-login'); if (destino) vai(destino); corpo.classList.add('pronto'); setTimeout(() => { App.nero3d.baixa(); App.dragao.prepara(); }, 6000); await App.abertura.chega(F.escuro);
    if (alvo && eu.adm) { const ops = App.todas.filter(c => c.raridade === alvo || c.id === alvo); if (ops.length) App.abertura.teste(ops[Math.random() * ops.length | 0].id); }
  });
  $('#rever').onclick = async () => { vai('inicio'); await App.intro.roda(false); App.solta3d(); };
  new Image().src = VERSO_PADRAO; for (const f of ['Creepster', 'Nosifer', 'Pacifico']) document.fonts?.load(`40px ${f}`).catch(() => { });
}
