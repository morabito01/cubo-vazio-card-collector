/* Amigos e perfis dos outros jogadores.
   perfis/<id>          o que todo mundo vê (nome, foto, banner, carta favorita e álbum); só o dono escreve
   amizades/<de>__<para>  o pedido e, depois de aceito, a amizade; só os dois envolvidos leem
   Na versão de teste não há outros jogadores: entram pessoas de exemplo, guardadas só neste aparelho. */
App.amigos = (() => {
  let db = null, eu = null, exemplo = false, laços = new Map(), cache = new Map(), soltar = []; const ouv = new Set(), avisa = () => ouv.forEach(f => f());
  const limpo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(), K = () => 'cubo-vazio-amigos-exemplo:' + eu;
  const album = (n, k) => Object.fromEntries(CARTAS.filter((c, i) => (i * 7 + k) % CARTAS.length < n).map((c, i) => [c.id, 1 + (i * k) % 5]));
  const GENTE = () => ({
    ex1: { nome: 'Exemplo_Luna', foto: 'carta:luna-comum', banner: 'galaxia', carta: 'elias-mitica', verificado: true, emblemas: ['comum', 'verao'], album: { ...album(24, 5), 'elias-mitica': 1 }, pacotes: 31, desde: Date.UTC(2026, 11, 24), visto: Date.now() - 36e5 },
    ex2: { nome: 'Exemplo_Kai', foto: 'carta:kai-epica', banner: 'dragao', carta: 'nero-mitica', verificado: true, emblemas: App.emblemas.L.map(e => e.id), album: { ...album(33, 11), 'nero-mitica': 2 }, pacotes: 58, desde: Date.UTC(2026, 11, 24), visto: Date.now() - 2 * 864e5 },
    ex3: { nome: 'Exemplo_Finn', foto: '', banner: 'folhas', carta: 'finn-lendaria', album: { ...album(11, 3), 'finn-lendaria': 1 }, pacotes: 9, desde: Date.UTC(2026, 11, 28), visto: Date.now() - 6e5 }
  });
  /* nada do que vem de outra pessoa entra na tela sem conferir */
  const conf = p => ({ nome: String(p.nome || 'Sem nome').slice(0, 16), foto: /^carta:[a-z0-9-]{2,40}$/.test(p.foto) || /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(p.foto) ? p.foto : '', banner: BANNERS.some(b => b.id === p.banner) ? p.banner : BANNER_INICIAL, carta: App.carta(p.carta) && p.album?.[p.carta] ? p.carta : '', album: Object.fromEntries(Object.entries(p.album || {}).filter(([id, n]) => App.carta(id) && n > 0).map(([id, n]) => [id, Math.floor(+n)])), pacotes: Math.max(0, +p.pacotes || 0), banners: Math.min(BANNERS.length, Math.max(0, +p.banners || 0)), desde: +p.desde || 0, visto: +p.visto || 0, adm: p.adm === true, emblemas: App.emblemas.limpa(p.emblemas) });
  const perfil = async (id, novo) => {
    if (exemplo) { const p = GENTE()[id]; return p ? { ...conf({ ...p, banners: 7 }), verificado: !!p.verificado } : null; } const c = cache.get(id); if (c && !novo && Date.now() - c.t < 12e4) return c.p;
    const [s, v] = await Promise.all([db.doc('perfis/' + id).get(), db.doc('verificados/' + id).get().catch(() => null)]), p = s.exists ? conf(s.data()) : null; if (p) p.verificado = !!v?.exists; if (p?.album[EXCLUSIVO.carta] && !await App.exclusivo.dono(id)) { delete p.album[EXCLUSIVO.carta]; if (p.carta === EXCLUSIVO.carta) p.carta = ''; } cache.set(id, { p, t: Date.now() }); return p;
  };
  const guarda = () => { try { localStorage.setItem(K(), JSON.stringify([...laços])); } catch { } avisa(); };
  const liga = (banco, id, deVerdade) => {
    soltar.forEach(f => f?.()); soltar = []; laços = new Map(); cache = new Map(); db = banco; eu = id; exemplo = !deVerdade;
    if (exemplo) { try { laços = new Map(JSON.parse(localStorage.getItem(K()))); } catch { } if (!laços.size) laços = new Map([['ex1', 'amigo'], ['ex2', 'recebido']]); avisa(); return; }
    const partes = { de: new Map(), para: new Map() }, junta = () => { laços = new Map([...partes.de, ...partes.para].sort((a, b) => (a[1] === 'amigo') - (b[1] === 'amigo'))); avisa(); };
    for (const lado of ['de', 'para']) soltar.push(db.collection('amizades').where(lado, '==', id).onSnapshot(s => { partes[lado] = new Map(s.docs.map(d => { const a = d.data(); return [lado === 'de' ? a.para : a.de, a.aceito ? 'amigo' : lado === 'de' ? 'enviado' : 'recebido']; })); junta(); }, () => { }));
  };
  const estado = id => laços.get(id) || '', doc = (a, b) => db.doc(`amizades/${a}__${b}`);
  const aceita = async id => { if (exemplo) { laços.set(id, 'amigo'); guarda(); } else await doc(id, eu).update({ aceito: true }); App.fx('amigo', .9); };
  const pede = async id => { if (id === eu || estado(id) === 'amigo' || estado(id) === 'enviado') return; if (estado(id) === 'recebido') return aceita(id); if (exemplo) { laços.set(id, 'enviado'); guarda(); } else await doc(eu, id).set({ de: eu, para: id, aceito: false, quando: Date.now() }); App.fx('amigo', .6); };
  const tira = async id => { if (exemplo) { laços.delete(id); if (!laços.size) laços.set('ex0', ''); guarda(); return; } const e = estado(id); if (e !== 'recebido') await doc(eu, id).apaga(); if (e !== 'enviado') await doc(id, eu).apaga(); };
  /* procura pelo nome exato; maiúsculas e acentos não importam */
  const busca = async nome => { const n = limpo(nome); if (!/^[a-z0-9_.-]{3,16}$/.test(n)) return null; if (exemplo) { const g = Object.entries(GENTE()).find(([, p]) => limpo(p.nome) === n); return g ? { id: g[0], p: await perfil(g[0]) } : null; } const s = await db.doc('nomes/' + n).get(), id = s.exists && s.data().id; return id ? { id, p: await perfil(id, true) } : null; };
  return { liga, perfil, estado, pede, aceita, tira, busca, conf, ouvir: f => ouv.add(f), get lista() { return [...laços].filter(([, e]) => e); }, get exemplo() { return exemplo; }, get eu() { return eu; } };
})();
