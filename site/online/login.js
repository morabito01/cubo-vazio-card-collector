/* Login próprio (e-mail e senha) e banco de dados, pelo Firebase.
   Oferece ao jogo as mesmas funções que ele já usava: claude.use('db') e claude.use('user'). */
(() => {
  const V = 'https://www.gstatic.com/firebasejs/11.0.2/', $ = s => document.querySelector(s), cfg = window.FIREBASE_CONFIG;
  let A, D, auth, db, eu = null, ligado = null;
  const liga = () => ligado ||= (async () => {
    const [a, b, c] = window.FIREBASE_TESTE || await Promise.all(['app', 'auth', 'firestore'].map(n => import(`${V}firebase-${n}.js`))); A = b; D = c;
    const app = a.initializeApp(cfg); auth = A.getAuth(app); auth.languageCode = 'pt-BR'; db = D.getFirestore(app); await auth.authStateReady(); eu = auth.currentUser; if (eu) adianta();
  })().catch(e => { ligado = null; throw e; });
  /* já pede tudo que a entrada precisa de uma vez só, em vez de uma pergunta depois da outra */
  let cedo = {}; const adianta = () => { cedo = {}; for (const p of ['jogadores/' + eu.uid, `data/users/${eu.uid}/colecao`]) { const q = D.getDoc(D.doc(db, p)); q.catch(() => { }); cedo[p] = q; } cedo.adm = souAdm(); };
  const le = r => { const q = cedo[r.path || r.p]; delete cedo[r.path || r.p]; return q ? q.catch(() => D.getDoc(r)) : D.getDoc(r); };
  /* ---- banco ---- */
  const erro = e => { throw { code: e?.code === 'permission-denied' ? 'invalid_argument' : 'unavailable', message: e?.message }; };
  const foto = s => ({ id: s.id, exists: s.exists(), data: () => s.data(), metadata: { fromCache: s.metadata.fromCache, hasPendingWrites: s.metadata.hasPendingWrites } });
  const doc = p => {
    const r = D.doc(db, p); return {
      id: r.id, path: p, get: () => le(r).then(foto, erro), set: v => D.setDoc(r, v).catch(e => { if (p.startsWith('nomes/') && e?.code === 'permission-denied') throw { ocupado: true }; erro(e); }), update: v => D.updateDoc(r, v).catch(erro),
      apaga: () => D.deleteDoc(r).catch(erro),
      /* a reserva do nome é garantida pelas regras do banco: só cria quem chegou primeiro */
      acquire: async () => ({ acquired: true }), onSnapshot: (f, e) => D.onSnapshot(r, { includeMetadataChanges: true }, s => f(foto(s)), x => e?.({ code: x.code }))
    };
  };
  const collection = (p, ...filtro) => ({ where: (...q) => collection(p, ...filtro, D.where(...q)), onSnapshot: (f, e) => D.onSnapshot(filtro.length ? D.query(D.collection(db, p), ...filtro) : D.collection(db, p), s => f({ docs: s.docs.map(foto), size: s.size, empty: s.empty, metadata: { fromCache: s.metadata.fromCache } }), x => e?.({ code: x.code })) });
  /* ADM: o servidor só abre adm/eu para o e-mail do dono, já confirmado */
  const souAdm = () => D.getDoc(D.doc(db, 'adm/eu')).then(() => true, () => false);
  const pessoa = async () => eu && { id: eu.uid, email: eu.email, name: '', isOwner: await (cedo.adm || souAdm()), canEdit: false };
  /* hora certa, dada pelo servidor: mudar o relógio do aparelho não adianta a roleta */
  const hora = async () => { const r = D.doc(db, `data/users/${eu.uid}/hora`); await D.setDoc(r, { t: D.serverTimestamp() }); const t = (await D.getDoc(r)).data().t; return t.toMillis ? t.toMillis() : +t; };
  window.claude = { use: async n => n === 'db' ? (await liga(), { doc, collection, hora }) : n === 'user' ? { me: async () => await pessoa() || { id: null }, id: async () => eu?.uid || null, isOwner: souAdm } : null };
  /* ---- telas ---- */
  const FALAS = { 'auth/invalid-credential': 'E-mail ou senha incorretos.', 'auth/wrong-password': 'E-mail ou senha incorretos.', 'auth/user-not-found': 'E-mail ou senha incorretos.', 'auth/email-already-in-use': 'Já existe uma conta com esse e-mail. Use “Já tenho conta”.', 'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.', 'auth/invalid-email': 'Confira o e-mail: parece faltar alguma parte.', 'auth/too-many-requests': 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.', 'auth/network-request-failed': 'Sem conexão com a internet. Confira e tente de novo.', 'auth/user-disabled': 'Essa conta foi bloqueada pelo ADM.' };
  if (cfg) liga().catch(() => { });
  const monta = () => {
    const f = document.createElement('form'); f.id = 'entrar'; f.noValidate = true; f.hidden = true;
    f.innerHTML = '<label>E-mail<input id="e-email" type="email" autocomplete="username" maxlength="120"></label><label>Senha<input id="e-senha" type="password" autocomplete="current-password" maxlength="100"></label><p id="e-erro" role="alert"></p><button class="placa menor" type="submit"><span>Entrar</span></button><p class="trocas"><button class="elo" type="button" id="e-troca"></button><button class="elo" type="button" id="e-esqueci">Esqueci a senha</button></p>';
    $('#login form').after(f); return f;
  };
  let criando = false;
  const entrou = async segue => {
    const t = $('#t-login'), x = $('#login-texto'), f = $('#entrar') || monta(), msg = $('#e-erro'), espera = $('#login-espera');
    const fala = (a, b, form) => { t.textContent = a; x.textContent = b; f.hidden = !form; $('#login form:not(#entrar)').hidden = true; espera.hidden = false; };
    if (!cfg) { fala('Servidor em construção', 'O login ainda não foi ligado. Por enquanto, jogue como visitante.', false); return new Promise(() => { }); }
    fala('Conectando', 'Falando com o servidor do jogo…', false); try { await liga(); } catch { fala('Sem conexão', 'Não consegui falar com o servidor. Confira a internet e abra o jogo de novo, ou jogue como visitante.', false); return new Promise(() => { }); }
    eu = auth.currentUser; if (eu) {
      /* só volta a perguntar pela confirmação do e-mail enquanto ela faltar */
      const selo = await eu.getIdTokenResult().catch(() => null);
      if (!selo?.claims.email_verified) { if (!eu.emailVerified) await eu.reload().catch(() => { }); eu = auth.currentUser; if (eu?.emailVerified) { await eu.getIdToken(true).catch(() => { }); cedo.adm = souAdm(); } }
    } if (eu) { f.hidden = true; conta(); return; } if (!segue()) return;
    const modo = c => { criando = c; msg.textContent = ''; fala(c ? 'Criar conta' : 'Entrar', c ? 'Use seu e-mail e invente uma senha só para o jogo. Depois você escolhe o nome de usuário.' : 'Entre para abrir pacotes e guardar sua coleção.', true); f.querySelector('button[type=submit] span').textContent = c ? 'Criar conta' : 'Entrar'; $('#e-troca').textContent = c ? 'Já tenho conta' : 'Criar conta nova'; $('#e-esqueci').hidden = c; $('#e-senha').autocomplete = c ? 'new-password' : 'current-password'; };
    modo(false); $('#e-troca').onclick = () => modo(!criando);
    $('#e-esqueci').onclick = async () => { const m = $('#e-email').value.trim(); if (!m) { msg.textContent = 'Escreva seu e-mail acima e toque de novo em “Esqueci a senha”.'; $('#e-email').focus(); return; } try { await A.sendPasswordResetEmail(auth, m); } catch (e) { if (e.code !== 'auth/user-not-found') { msg.textContent = FALAS[e.code] || 'Não deu certo agora. Tente de novo.'; return; } } msg.textContent = 'Se esse e-mail tiver conta, chega um link para criar uma senha nova. Olhe também o spam.'; };
    if (document.body.classList.contains('em-login')) $('#e-email').focus();
    await new Promise(ok => {
      f.onsubmit = async e => {
        e.preventDefault(); const m = $('#e-email').value.trim(), s = $('#e-senha').value, b = f.querySelector('button[type=submit]'); msg.textContent = ''; if (!m || !s) { msg.textContent = 'Preencha o e-mail e a senha.'; (m ? $('#e-senha') : $('#e-email')).focus(); return; } b.disabled = true;
        try { const r = criando ? await A.createUserWithEmailAndPassword(auth, m, s) : await A.signInWithEmailAndPassword(auth, m, s); eu = r.user; adianta(); if (criando) A.sendEmailVerification(eu).catch(() => { }); $('#e-senha').value = ''; f.hidden = true; ok(); } catch (x) { msg.textContent = FALAS[x.code] || 'Não deu certo agora. Tente de novo.'; } b.disabled = false;
      };
    }); conta();
  };
  /* Opções > Conta: confirmar e-mail e sair */
  const conta = () => {
    if ($('#c-acoes')) return; const p = document.createElement('p'); p.id = 'c-acoes'; p.className = 'acoes'; $('.ficha-conta').after(p); const bt = (t, a) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'elo'; b.textContent = t; b.onclick = () => a(b); p.append(b); };
    if (!eu.emailVerified) bt('Confirmar meu e-mail', async b => { b.disabled = true; try { await A.sendEmailVerification(eu); b.textContent = 'Link enviado: confira o e-mail e abra o jogo de novo'; } catch (e) { b.disabled = false; b.textContent = e.code === 'auth/too-many-requests' ? 'Espere alguns minutos para pedir outro link' : 'Não enviou. Tentar de novo'; } });
    if (!eu.emailVerified) {
      const av = document.createElement('p'); av.id = 'c-falta'; av.textContent = `Falta confirmar o e-mail ${eu.email}. Abra o link que enviamos (olhe também o spam) e volte para o jogo.`; p.before(av);
      /* ao voltar para o jogo, confere se o link já foi aberto; se a conta for a do ADM, recarrega para liberar o painel */
      let vendo = false; const ve = async () => { if (vendo || eu.emailVerified && av.hidden) return; vendo = true; try { await eu.reload(); eu = auth.currentUser || eu; if (eu.emailVerified) { av.hidden = true; [...p.children].forEach(b => { if (/^(Confirmar|Link|Espere|Não enviou)/.test(b.textContent)) b.remove(); }); await eu.getIdToken(true); if (await souAdm()) location.reload(); } } catch { } vendo = false; };
      addEventListener('focus', ve); document.addEventListener('visibilitychange', () => document.hidden || ve());
    }
    bt('Sair da conta', async () => { await A.signOut(auth); location.reload(); });
  };
  /* Painel ADM > trazer a coleção da versão de teste: fica a maior quantidade de cada carta, então repetir não duplica nada */
  addEventListener('load', () => App.conta.pronta.then(est => {
    if (!est.adm || est.modo !== 'conta') return; const d = document.createElement('details'); d.id = 'trazer';
    d.innerHTML = '<summary class="elo">Trazer minha coleção da versão de teste</summary><form class="dar"><input type="text" placeholder="Cole o código aqui" aria-label="Código da coleção" autocomplete="off" spellcheck="false"><button class="mini-placa" type="submit">Trazer</button></form><p class="diz" role="status"></p>'; $('#jogadores').after(d);
    d.querySelector('form').onsubmit = e => {
      e.preventDefault(); const diz = d.querySelector('.diz'), dados = App.armazem.dados; let novas = 0;
      const partes = d.querySelector('input').value.trim().replace(/^CV1:/, '').split(';').map(x => x.split(',')), jogo = partes.shift(), bom = x => /^\d{1,6}$/.test(x);
      if (jogo.length !== 2 || !jogo.every(bom) || !partes.length || !partes.every(x => x.length === 3 && CARTAS.some(c => c.id === x[0]) && bom(x[1]) && bom(x[2]) && +x[1] > +x[2])) { diz.textContent = 'Esse código não está completo. Copie de novo, do começo ao fim.'; return; }
      for (const [id, c, f] of partes) { const m = dados.cartas[id], t = Date.now(); if (!m) novas++; dados.cartas[id] = { copias: Math.max(m?.copias || 0, +c), fundidas: Math.max(m?.fundidas || 0, +f), primeira: m?.primeira || t, ultima: m?.ultima || t }; }
      dados.pacotes = Math.max(dados.pacotes || 0, +jogo[0]); dados.fusoes = Math.max(dados.fusoes || 0, +jogo[1]);
      try { localStorage.setItem('cubo-vazio-cartas:' + est.id, JSON.stringify(dados)); } catch { diz.textContent = 'Não salvou neste aparelho. Tente de novo.'; return; }
      diz.textContent = `Coleção trazida: ${novas} cartas novas no álbum. Abrindo de novo…`; setTimeout(() => location.reload(), 1600);
    };
  }));
  window.LOGIN_PROPRIO = { entrou, selo: async () => eu?.getIdToken() };
})();
