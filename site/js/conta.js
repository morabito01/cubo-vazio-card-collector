/* Login. Quem a pessoa é (e o e-mail dela) vem da conta com que ela entrou no Claude; aqui ela escolhe o nome de usuário.
   ADM é só o dono do app: quem confere é o servidor, nas regras do banco, não esta página.
   jogadores/<id>  ficha de cada jogador: ele escreve a dele, o ADM lê todas
   presentes/<id>  o que o ADM deu: só o ADM escreve, o jogador lê o dele
   nomes/<nome>    quem já usa cada nome de usuário
   data/users/<id>/roleta  último giro e tudo que a pessoa já ganhou na roleta */
App.conta = (() => {
  const { $ } = App, est = { modo: 'espera', adm: false, id: null, nome: '', email: '' }, tela = $('#login'), form = $('#login form'), erro = $('#login-erro'), espera = $('#login-espera'), corpo = document.body;
  let db = null, user = null, ficha = null, solta, relogio = 0; const pronta = new Promise(ok => { solta = ok; });
  const prazo = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: 'prazo' }), ms))]);
  const busca = async ref => { for (let i = 0; i < 3; i++) { const s = await prazo(ref.get(), 9000); if (!s.metadata?.fromCache) return s; await new Promise(r => setTimeout(r, 700)); } throw { code: 'unavailable' }; };
  const limpo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const pronto = modo => { est.modo = modo; corpo.classList.toggle('adm', est.adm); corpo.classList.remove('em-login'); tela.hidden = true; $('#c-nome').textContent = est.nome || 'Visitante'; $('#c-email').textContent = modo === 'conta' ? est.email : modo === 'visita' ? 'sem conta: a coleção fica só neste aparelho' : 'neste computador'; $('#c-tipo').hidden = !est.adm; $('#ola').textContent = est.nome ? `Olá, ${est.nome}` : ''; solta(est); };
  const aviso = App.aviso = txt => { const a = $('#aviso'); a.textContent = txt; a.classList.add('visivel'); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('visivel'), 5200); };
  /* ficha pública para o ADM: atualiza quando a coleção muda */
  const resumo = () => { const d = App.armazem.dados; return { gasto: d.gasto, usados: d.usados, pacotes: d.pacotes, fusoes: d.fusoes, cartas: CARTAS.filter(c => App.armazem.tem(c.id)).length, roleta: App.armazem.sorte }; };
  const publica = () => { clearTimeout(relogio); relogio = setTimeout(async () => { const r = resumo(); if (!ficha || JSON.stringify(r) === ficha.ultimo) return; try { await db.doc('jogadores/' + est.id).update(r); ficha.ultimo = JSON.stringify(r); } catch { } }, 900); };
  /* o servidor da roleta confere os cristais gastos na ficha: aqui ela é gravada na hora */
  const publicaJa = async () => { clearTimeout(relogio); const r = resumo(); await db.doc('jogadores/' + est.id).update(r); if (ficha) ficha.ultimo = JSON.stringify(r); };
  const conecta = async f => {
    Object.assign(est, { nome: f.nome, email: f.email || '' });
    await App.armazem.usa({ chave: 'cubo-vazio-cartas:' + est.id, herda: est.adm ? 'cubo-vazio-cartas' : null, base: f.base, doc: db.doc(`data/users/${est.id}/colecao`) });
    ficha = { ultimo: null }; App.armazem.aoSalvar(publica); publica(); db.doc('jogadores/' + est.id).update({ visto: Date.now() }).catch(() => { });
    /* presentes do ADM chegam na hora, com o app aberto */
    const K = 'cubo-vazio-presentes:' + est.id; let visto = null; try { visto = JSON.parse(localStorage.getItem(K)); } catch { }
    db.doc('presentes/' + est.id).onSnapshot(s => {
      const p = s.exists ? s.data() : { cristais: 0, pacotes: {} }; App.armazem.presente(p, !s.metadata.fromCache); if (s.metadata.fromCache) return; const v = visto || { cristais: 0, pacotes: {} }, ganhos = [], dc = (p.cristais || 0) - (v.cristais || 0); if (dc > 0) ganhos.push(`${dc.toLocaleString('pt-BR')} cristais`);
      for (const q of PACOTES) { const n = (p.pacotes?.[q.id] || 0) - (v.pacotes?.[q.id] || 0); if (n > 0) ganhos.push(`${n}× ${q.nome}`); } if (ganhos.length) { aviso(`Você ganhou ${ganhos.join(' e ')}!`); App.fx('rara', .7); } const nb = BANNERS.filter(b => !b.carta && (+p.banners?.[b.id]?.n || 0) > (+v.banners?.[b.id] || 0)).map(b => b.id); if (visto || nb.length < 3) App.perfil.presenteia(nb);
      visto = { cristais: p.cristais || 0, pacotes: { ...p.pacotes }, banners: Object.fromEntries(Object.entries(p.banners || {}).map(([k, x]) => [k, +x?.n || 0])) }; try { localStorage.setItem(K, JSON.stringify(visto)); } catch { }
    }, () => { });
    App.roleta.liga(db.doc(`data/users/${est.id}/roleta`), publica); App.exclusivo.liga(est.id, est.nome); App.novidades.liga(db, est.nome);
    App.perfil.liga({ id: est.id, nome: est.nome, db, criado: f.criado });
    pronto('conta');
  };
  const sozinho = async modo => { await App.armazem.usa({ chave: modo === 'local' ? 'cubo-vazio-cartas' : 'cubo-vazio-cartas:visitante', base: modo === 'local' ? CRISTAIS_ADM : CRISTAIS_INICIAIS }); App.roleta.liga(null); App.perfil.liga({ nome: est.nome, db: null }); pronto(modo); };
  const fala = (titulo, texto, comForm) => { $('#t-login').textContent = titulo; $('#login-texto').textContent = texto; form.hidden = !comForm; espera.hidden = comForm; };
  /* o nome é único: reserva, confere e só então grava */
  const reserva = async (nome, email) => {
    const slug = limpo(nome), ref = db.doc('nomes/' + slug), l = await prazo(ref.acquire({ holder: est.id, ttlMs: 8000 }), 9000); if (!l.acquired) throw { ocupado: true };
    const s = await busca(ref), dono = s.exists && s.data().id; if (dono && dono !== est.id) throw { ocupado: true }; await ref.set({ id: est.id });
    const f = { nome, email, base: est.adm ? CRISTAIS_ADM : CRISTAIS_INICIAIS, criado: Date.now(), visto: Date.now(), gasto: 0, usados: {}, pacotes: 0, fusoes: 0, cartas: 0 }; await db.doc('jogadores/' + est.id).set(f); return f;
  };
  form.addEventListener('submit', async e => {
    e.preventDefault(); const nome = $('#l-nome').value.trim(), email = $('#l-email').value.trim(), b = $('button', form), ruim = (t, c) => { erro.textContent = t; c?.focus(); }; erro.textContent = '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return ruim('Confira o e-mail: falta alguma parte, como em nome@exemplo.com.', $('#l-email'));
    if (!/^[a-z0-9_.-]{3,16}$/.test(limpo(nome)) || !/[a-z0-9]/.test(limpo(nome))) return ruim('O nome de usuário precisa ter de 3 a 16 letras ou números, sem espaço.', $('#l-nome'));
    b.disabled = true; try { await conecta(await reserva(nome, email)); aviso(`Bem-vindo, ${nome}!`); } catch (x) { if (x?.ocupado) ruim('Esse nome já está em uso. Escolha outro.', $('#l-nome')); else if (x?.code === 'invalid_argument') semAcesso(); else ruim('Não deu para salvar agora. Tente de novo em instantes.'); } b.disabled = false;
  });
  const semAcesso = () => fala('Conta ainda não liberada', 'Você está conectado, mas o ADM ainda não liberou sua conta para salvar no jogo. Peça o convite a ele. Enquanto isso, dá para jogar como visitante.', false);
  $('#visitante').onclick = () => { App.fx('clique', .5); sozinho('visita'); };
  const procura = async () => {
    if (location.protocol === 'file:' || !window.claude?.use) { await sozinho('local'); return; }
    /* no site e no aplicativo oficial, o login é próprio (e-mail e senha): online/login.js */
    if (window.LOGIN_PROPRIO) { await LOGIN_PROPRIO.entrou(() => est.modo === 'espera'); if (est.modo !== 'espera') return; }
    fala('Conectando', 'Buscando sua conta…', false); $('#visitante').hidden = true; const tarde = setTimeout(() => { $('#visitante').hidden = false; }, 6000);
    try {
      [db, user] = await prazo(Promise.all([claude.use('db'), claude.use('user')]), 20000); const eu = user && await user.me(); clearTimeout(tarde); $('#visitante').hidden = false; if (!db || !eu?.id) { fala('Entre na sua conta', 'Para salvar sua coleção e receber cristais, abra o jogo conectado à sua conta do Claude. Sem conta, você joga como visitante.', false); return; }
      est.id = eu.id; est.adm = eu.isOwner; const s = await busca(db.doc('jogadores/' + eu.id)); if (est.modo !== 'espera') return;
      if (s.exists && s.data().nome) { await conecta(s.data()); return; }
      const em = $('#l-email'); if (eu.email) { em.value = eu.email; em.readOnly = true; } fala('Entrar', est.adm ? 'Primeira vez aqui: confirme o e-mail e escolha seu nome de usuário. Esta conta é a do ADM.' : 'Primeira vez aqui: confirme seu e-mail e escolha um nome de usuário.', true); if (corpo.classList.contains('em-login')) (eu.email ? $('#l-nome') : em).focus();
    } catch { clearTimeout(tarde); $('#visitante').hidden = false; if (est.modo === 'espera') fala('Sem conexão com sua conta', 'Não consegui carregar seus dados agora. Recarregue a página para tentar de novo, ou jogue como visitante.', false); }
  };
  /* mostra a tela de login se ainda faltar entrar; termina quando a pessoa está dentro */
  const entra = async () => { if (est.modo !== 'espera') return est; corpo.classList.add('em-login'); tela.hidden = false; if (!form.hidden) ($('#l-email').readOnly ? $('#l-nome') : $('#l-email')).focus(); return pronta; };
  /* espera todos os arquivos do jogo: com o servidor rápido, a conta chegava antes de a roleta existir */
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', procura); else setTimeout(procura);
  return { publicaJa, est, pronta, entra, get db() { return db; } };
})();
