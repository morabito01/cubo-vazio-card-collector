/* Conta: a mesma do jogo (Firebase). Lê a coleção e os cristais; só escreve o nome de usuário ao criar a conta.
   Sem a configuração do servidor (na prévia) funciona com uma conta de exemplo. */
window.Conta = (() => {
  const V = 'https://www.gstatic.com/firebasejs/11.0.2/', cfg = window.FIREBASE_CONFIG, n0 = x => Math.max(0, +x || 0), limpo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const est = { pronta: !cfg, demo: !cfg, id: null, email: '', nome: '', cristais: 0, cartas: {}, pacotes: 0, semNome: false, falhou: false }, ouvintes = new Set(), avisa = () => ouvintes.forEach(f => f(est)); let A, D, auth, db, solta = [], pecas = {}, vez = 0;
  const FALAS = { 'auth/invalid-credential': 'E-mail ou senha incorretos.', 'auth/wrong-password': 'E-mail ou senha incorretos.', 'auth/user-not-found': 'E-mail ou senha incorretos.', 'auth/email-already-in-use': 'Já existe uma conta com esse e-mail. Entre com ela.', 'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.', 'auth/invalid-email': 'Confira o e-mail: parece faltar alguma parte.', 'auth/missing-email': 'Escreva seu e-mail primeiro.', 'auth/too-many-requests': 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.', 'auth/network-request-failed': 'Sem conexão com a internet. Confira e tente de novo.', 'auth/user-disabled': 'Essa conta foi bloqueada pelo ADM.' };
  const fala = e => { throw Error(FALAS[e?.code] || e?.fala || 'Não deu certo agora. Tente de novo.'); };
  /* cristais = iniciais + presentes e recargas + roleta - gastos: a mesma conta que o jogo faz */
  const soma = () => { const f = pecas.ficha || {}, c = pecas.colecao || {}, p = pecas.presentes || {}, r = pecas.roleta || {}; est.nome = f.nome || ''; est.semNome = pecas.ficha === null; est.cristais = Math.max(0, (+f.base || 0) + (+p.cristais || 0) + n0(r.cristais ?? f.roleta?.cristais) - Math.max(n0(c.gasto), n0(f.gasto))); est.cartas = Object.fromEntries(Object.entries(c.cartas || {}).map(([id, x]) => [id, Math.max(1, n0(x.copias) - n0(x.fundidas))])); est.pacotes = Math.max(n0(c.pacotes), n0(f.pacotes)); avisa(); };
  const segue = async u => {
    const eu = ++vez; solta.forEach(f => f()); solta = []; pecas = {}; Object.assign(est, { id: u?.uid || null, email: u?.email || '', nome: '', cristais: 0, cartas: {}, pacotes: 0, semNome: false }); if (!u) { est.pronta = true; avisa(); return; }
    const falta = new Set(['ficha', 'colecao', 'presentes', 'roleta']); for (const [k, p] of [['ficha', 'jogadores/' + u.uid], ['colecao', `data/users/${u.uid}/colecao`], ['presentes', 'presentes/' + u.uid], ['roleta', `data/users/${u.uid}/roleta`]]) solta.push(D.onSnapshot(D.doc(db, p), s => { if (eu !== vez || s.metadata.fromCache && !s.exists()) return; pecas[k] = s.exists() ? s.data() : null; falta.delete(k); if (!falta.size) { est.pronta = true; soma(); } }, () => { if (eu !== vez) return; est.falhou = true; est.pronta = true; avisa(); }));
  };
  const liga = async () => { try { const [a, b, c] = window.FIREBASE_TESTE || await Promise.all(['app', 'auth', 'firestore'].map(n => import(`${V}firebase-${n}.js`))); A = b; D = c; const app = a.initializeApp(cfg); auth = A.getAuth(app); auth.languageCode = 'pt-BR'; db = D.getFirestore(app); await auth.authStateReady(); await segue(auth.currentUser); } catch { est.falhou = true; est.pronta = true; avisa(); } };
  if (cfg) liga();
  const precisa = () => { if (!auth) throw Error('Sem conexão com o servidor do jogo. Confira a internet e recarregue a página.'); };
  return {
    est, ouvir: f => { ouvintes.add(f); f(est); },
    async entrar(m, s) { precisa(); try { await segue((await A.signInWithEmailAndPassword(auth, m, s)).user); } catch (e) { fala(e); } },
    async criar(m, s) { precisa(); try { const u = (await A.createUserWithEmailAndPassword(auth, m, s)).user; A.sendEmailVerification(u).catch(() => { }); await segue(u); } catch (e) { fala(e); } },
    async esqueci(m) { precisa(); try { await A.sendPasswordResetEmail(auth, m); } catch (e) { if (e.code !== 'auth/user-not-found') fala(e); } },
    /* mesmo cadastro que o jogo faz: reserva o nome (as regras do banco garantem que é único) e cria a ficha */
    async nome(nome) {
      const slug = limpo(nome); if (!/^[a-z0-9_.-]{3,16}$/.test(slug) || !/[a-z0-9]/.test(slug)) throw Error('O nome precisa ter de 3 a 16 letras ou números, sem espaço.'); const r = D.doc(db, 'nomes/' + slug), ocupado = () => Error('Esse nome já está em uso. Escolha outro.');
      let s; try { s = await D.getDoc(r); } catch (e) { fala(e); } if (s.exists() && s.data().id !== est.id) throw ocupado(); try { await D.setDoc(r, { id: est.id }); } catch (e) { if (e?.code === 'permission-denied') throw ocupado(); fala(e); }
      const t = Date.now(); try { await D.setDoc(D.doc(db, 'jogadores/' + est.id), { nome, email: est.email, base: window.CRISTAIS_INICIAIS, criado: t, visto: t, gasto: 0, usados: {}, pacotes: 0, fusoes: 0, cartas: 0 }); } catch (e) { fala(e); }
    },
    async sair() { if (est.demo) { Object.assign(est, { id: null, nome: '', cristais: 0, cartas: {}, pacotes: 0 }); avisa(); return; } await A.signOut(auth); await segue(null); },
    token: () => auth.currentUser.getIdToken(),
    exemplo() { const q = {}; CARTAS.forEach((c, i) => { if (c.raridade === 'comum' && i % 5 || c.raridade === 'incomum' && i % 3 || ['amaru-epica', 'skye-epica', 'finn-domador', 'nero-mitica'].includes(c.id)) q[c.id] = 1 + i % 4; }); Object.assign(est, { id: 'exemplo', nome: 'Exemplo', cristais: 1250, cartas: q, pacotes: 34 }); avisa(); },
    exemploCredita(n) { est.cristais += n; avisa(); }
  };
})();
