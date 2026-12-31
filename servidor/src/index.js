/* Servidor da recarga (Cloudflare Worker). Três trabalhos:
   1. confirmar a idade numa empresa de verificação (Didit);
   2. criar o Pix no Mercado Pago com o preço decidido AQUI;
   3. creditar os cristais em presentes/<id>, onde o jogo já lê ao vivo.
   Regras que não podem cair: sem idade confirmada não existe Pix; o crédito só sai depois de o Mercado Pago responder que a order foi paga ("processed");
   cada pagamento vira um documento pedidos/<id> que só pode ser criado uma vez, junto com o crédito. */
import './recargas.js';
const DB = 'https://firestore.googleapis.com/v1/', MP = 'https://api.mercadopago.com/v1/orders', ID = 'https://verification.didit.me/v3/session/';
class Falha extends Error { constructor(st, msg, codigo) { super(msg); this.st = st; this.codigo = codigo; } }
const b64u = x => btoa(typeof x === 'string' ? x : String.fromCharCode(...new Uint8Array(x))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/* chave colada errada (vazia, com bolinhas de senha oculta, com espaço no meio) vira aviso claro, sem mostrar a chave */
const segredo = (de, v) => { v = (v || '').trim(); if (!v || /[^\x21-\x7e]/.test(v)) throw new Falha(500, `A chave ${de === 'Didit' ? 'da Didit' : 'do Mercado Pago'} foi colada errada no servidor. Cole de novo.`); return v; };

/* ---- Firebase ---- */
let chave = null;
const acesso = async env => {
  if (chave && chave.ate > Date.now() + 60e3) return chave.t; const c = JSON.parse(env.FIREBASE_CONTA_SERVICO), t = Math.floor(Date.now() / 1000), corpo = b64u('{"alg":"RS256","typ":"JWT"}') + '.' + b64u(JSON.stringify({ iss: c.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: t, exp: t + 3600 }));
  const der = Uint8Array.from(atob(c.private_key.replace(/-----[^-]+-----|\s/g, '')), x => x.charCodeAt(0)), k = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']), as = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', k, new TextEncoder().encode(corpo));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + corpo + '.' + b64u(as) }); if (!r.ok) throw new Falha(502, 'O servidor do jogo não respondeu. Tente de novo em instantes.'); const j = await r.json(); chave = { t: j.access_token, ate: Date.now() + j.expires_in * 1000 }; return chave.t;
};
const base = env => `projects/${env.FIREBASE_PROJETO}/databases/(default)/documents`, poe = o => ({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? { integerValue: String(v) } : { stringValue: String(v) }])) });
const tira = d => Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, 'integerValue' in v ? +v.integerValue : 'booleanValue' in v ? v.booleanValue : v.stringValue]));
const banco = async (env, rota, corpo, metodo = corpo ? 'POST' : 'GET') => fetch(DB + rota, { method: metodo, headers: { Authorization: 'Bearer ' + await acesso(env), 'Content-Type': 'application/json' }, body: corpo && JSON.stringify(corpo) });
const le = async (env, p) => { const r = await banco(env, `${base(env)}/${p}`); if (r.status === 404) return null; if (!r.ok) throw new Falha(502, 'O servidor do jogo não respondeu. Tente de novo em instantes.'); return tira(await r.json()); };
const grava = async (env, p, o) => { const r = await banco(env, `${base(env)}/${p}`, poe(o), 'PATCH'); if (!r.ok) throw new Falha(502, 'O servidor do jogo não respondeu. Tente de novo em instantes.'); };
/* soma cristais e registra o pagamento numa operação só; se o registro já existe, nada acontece */
const credita = async (env, registro, uid, cristais, dados) => {
  const r = await banco(env, `${base(env)}:commit`, { writes: [{ update: { name: `${base(env)}/pedidos/${registro}`, ...poe({ uid, cristais, quando: Date.now(), ...dados }) }, currentDocument: { exists: false } }, { transform: { document: `${base(env)}/presentes/${uid}`, fieldTransforms: [{ fieldPath: 'cristais', increment: { integerValue: String(cristais) } }] } }] });
  if (r.ok) return true; const j = await r.json().catch(() => ({})); if (r.status === 409 || ['ALREADY_EXISTS', 'FAILED_PRECONDITION'].includes(j.error?.status)) return false; throw new Falha(502, 'O crédito não foi salvo. Ele será tentado de novo.');
};
/* quem está pedindo: o próprio Firebase confere o crachá da pessoa */
const quem = async (env, req) => { const t = (req.headers.get('Authorization') || '').replace(/^Bearer /, ''); if (!t) throw new Falha(401, 'Entre na sua conta primeiro.'); const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + env.FIREBASE_API_KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: t }) }), u = r.ok && (await r.json()).users?.[0]; if (!u || u.disabled) throw new Falha(401, 'Sua entrada venceu. Saia da conta e entre de novo.'); return { uid: u.localId, email: u.email, t }; };
const pessoa = async (env, req) => { const eu = await quem(env, req); await liberado(env, eu.t); return eu; };
/* enquanto ABERTO não for "sim", só o ADM usa: com chaves de teste, qualquer um ganharia cristal de graça. Quem diz se é o ADM são as regras do banco (só ele lê adm/) */
const liberado = async (env, t) => { if (env.ABERTO === 'sim') return; const r = await fetch(`${DB}${base(env)}/adm/dono`, { headers: { Authorization: 'Bearer ' + t } }); if (!r.ok && r.status !== 404) throw new Falha(403, 'A recarga ainda não abriu.', 'fechada'); };

/* ---- card exclusivo da roleta: só existem EXCLUSIVOS no jogo inteiro, e quem sorteia é o servidor ----
   exclusivos/<n>   quem ganhou o card número n; só pode ser criado uma vez, então nunca passa do total
   sorteios/<uid>   último giro grátis e quanto a pessoa já tinha gasto no último giro comprado */
const EXCLUSIVOS = 2, EXCLUSIVO_CHANCE = .01, GIRO_PRECO = 500, DIA = 864e5;
const exclusivos = async env => (await Promise.all(Array.from({ length: EXCLUSIVOS }, (_, i) => le(env, 'exclusivos/' + (i + 1))))).map((d, i) => d && { n: i + 1, id: d.uid, nome: d.nome, quando: d.quando }).filter(Boolean);
const situacao = l => ({ total: EXCLUSIVOS, restam: EXCLUSIVOS - l.length, ganhadores: l });
const acaso = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
const giraExclusivo = async (env, eu, pago, sorte = acaso) => {
  const l = await exclusivos(env), nada = { ...situacao(l), ganhou: false }; if (l.length >= EXCLUSIVOS) return nada;
  const f = await le(env, 'jogadores/' + eu.uid); if (!f) return nada; const nome = `${base(env)}/sorteios/${eu.uid}`, r = await banco(env, nome), antes = r.status === 404 ? null : r.ok ? await r.json() : (() => { throw new Falha(502, 'O servidor do jogo não respondeu. Tente de novo em instantes.'); })(), s = antes ? tira(antes) : {}, h = Date.now(), gasto = +f.gasto || 0;
  /* grátis: um a cada 24 h, contado aqui. Comprado: os cristais gastos na ficha (que só sobem) têm que ter subido o preço de um giro desde o último */
  if (pago ? gasto < (s.gasto ?? 0) + GIRO_PRECO : h - (s.gratis || 0) < DIA - 6e4) return nada;
  const novo = { gratis: pago ? s.gratis || 0 : h, gasto: pago ? gasto : s.gasto ?? gasto, vezes: (s.vezes || 0) + 1 }, marca = { update: { name: nome, ...poe(novo) }, currentDocument: antes ? { updateTime: antes.updateTime } : { exists: false } };
  const salva = async w => { const q = await banco(env, `${base(env)}:commit`, { writes: w }); if (q.ok) return true; const j = await q.json().catch(() => ({})); if (q.status === 409 || ['ALREADY_EXISTS', 'FAILED_PRECONDITION', 'ABORTED'].includes(j.error?.status)) return false; throw new Falha(502, 'O servidor do jogo não respondeu. Tente de novo em instantes.'); };
  if (sorte() >= EXCLUSIVO_CHANCE) { await salva([marca]); return nada; }
  for (let n = 1; n <= EXCLUSIVOS; n++) if (!l.some(x => x.n === n) && await salva([{ update: { name: `${base(env)}/exclusivos/${n}`, ...poe({ uid: eu.uid, nome: f.nome || '', quando: h }) }, currentDocument: { exists: false } }, marca])) return { ...situacao(await exclusivos(env)), ganhou: true, numero: n };
  return nada;
};
/* ---- novidades: "Fulano tirou tal carta", ao vivo para todo mundo ----
   novidades/ultimas  as últimas 20 (o jogo escuta este documento)     avisados/<uid>  até que carta a pessoa já foi anunciada
   Só anuncia carta que está mesmo na coleção da pessoa e que chegou depois do último anúncio dela. */
const ANUNCIA = /^[a-z0-9-]{2,34}-(verao|mitica)$/, NOVIDADES = 20;
const anuncia = async (env, eu, ids) => {
  ids = [...new Set((Array.isArray(ids) ? ids : []).filter(x => typeof x === 'string' && ANUNCIA.test(x)))].slice(0, 13); if (!ids.length) return { ok: false };
  const caro = 'O servidor do jogo não respondeu. Tente de novo em instantes.', doc = async p => { const r = await banco(env, `${base(env)}/${p}`); if (r.status === 404) return null; if (!r.ok) throw new Falha(502, caro); return r.json(); };
  const [f, col, av] = await Promise.all([le(env, 'jogadores/' + eu.uid), doc(`data/users/${eu.uid}/colecao`), le(env, 'avisados/' + eu.uid)]); if (!f?.nome || !col) return { ok: false };
  const tem = col.fields?.cartas?.mapValue?.fields || {}, quando = id => { const u = tem[id]?.mapValue?.fields?.ultima; return u ? +(u.integerValue ?? u.doubleValue ?? 0) : 0; }, ate = av?.ate || 0, h = Date.now();
  const novas = ids.filter(id => quando(id) > ate && Math.abs(h - quando(id)) < 864e5); if (!novas.length) return { ok: false };
  const nome = `${base(env)}/novidades/ultimas`;
  for (let i = 0; i < 5; i++) {
    const d = await doc('novidades/ultimas'); let l = []; try { l = JSON.parse(tira(d || {}).lista) || []; } catch { } const t = Math.max(h, (l[0]?.t || 0) + 1);
    const q = await banco(env, `${base(env)}:commit`, { writes: [{ update: { name: nome, ...poe({ lista: JSON.stringify([{ n: f.nome, c: novas, t }, ...l].slice(0, NOVIDADES)) }) }, currentDocument: d ? { updateTime: d.updateTime } : { exists: false } }, { update: { name: `${base(env)}/avisados/${eu.uid}`, ...poe({ ate: Math.max(...novas.map(quando)) }) } }] });
    if (q.ok) return { ok: true }; const j = await q.json().catch(() => ({})); if (q.status !== 409 && !['ALREADY_EXISTS', 'FAILED_PRECONDITION', 'ABORTED'].includes(j.error?.status)) throw new Falha(502, caro); await new Promise(r => setTimeout(r, 60 + Math.random() * 200 * (i + 1)));
  } return { ok: false };
};
export const paraTeste = { giraExclusivo, anuncia };

/* ---- idade ---- */
const anos = n => { const d = /^(\d{4})-(\d\d)-(\d\d)/.exec(n || ''); if (!d) return null; const h = new Date(), a = h.getUTCFullYear() - d[1], m = h.getUTCMonth() + 1 - d[2]; return m < 0 || m === 0 && h.getUTCDate() < +d[3] ? a - 1 : a; };
const idade = async (env, eu) => {
  const v = await le(env, 'verificados/' + eu.uid); if (!v) return { maior: false }; if (v.maior || !v.sessao) return { maior: v.maior === true };
  const r = await fetch(`${ID}${encodeURIComponent(v.sessao)}/decision/`, { headers: { 'x-api-key': segredo('Didit', env.DIDIT_API_KEY || env.CHAVE_DIDI) } }); if (!r.ok) return { maior: false }; const j = await r.json(), d = j.decision || j;
  if (d.vendor_data && d.vendor_data !== eu.uid) return { maior: false }; if (d.status === 'In Review') return { maior: false, andamento: true }; if (d.status !== 'Approved') return { maior: false };
  /* só vale com a idade lida do documento; sem ela, continua fechado */
  const doc = d.id_verifications?.[0] || d.id_verification || {}, a = anos(doc.date_of_birth) ?? (Number.isFinite(+doc.age) && doc.age !== null && doc.age !== undefined ? +doc.age : null); if (a === null || a < 18) return { maior: false, menor: a !== null };
  await grava(env, 'verificados/' + eu.uid, { maior: true, quando: Date.now() }); return { maior: true };   /* guarda só o "sim": nada do documento */
};
const comecaIdade = async (env, eu) => { const s = await idade(env, eu); if (s.maior) return s; if (s.andamento) throw new Falha(409, 'Sua verificação está em análise. Volte daqui a pouco.'); if (s.menor) throw new Falha(403, 'A recarga é só para maiores de 18 anos.'); const r = await fetch(ID, { method: 'POST', headers: { 'x-api-key': segredo('Didit', env.DIDIT_API_KEY || env.CHAVE_DIDI), 'Content-Type': 'application/json' }, body: JSON.stringify({ workflow_id: (env.DIDIT_WORKFLOW_ID || '').trim(), vendor_data: eu.uid, callback: env.SITE + '#recarga' }) }); if (!r.ok) { console.error('Didit', r.status, await r.text()); throw new Falha(502, env.ABERTO !== 'sim' ? `A Didit recusou o pedido (erro ${r.status}).` : 'A verificação de idade não abriu agora. Tente de novo em instantes.'); } const j = await r.json(); await grava(env, 'verificados/' + eu.uid, { sessao: j.session_id, maior: false, quando: Date.now() }); return { maior: false, url: j.url }; };

/* ---- Pix ---- */
const cria = async (env, eu, valor) => {
  const q = globalThis.recarga(valor); if (!q) throw new Falha(400, 'Esse valor não vale. Escolha outro.'); if (!(await idade(env, eu)).maior) throw new Falha(403, 'Confirme sua idade antes de recarregar.', 'idade'); if (!await le(env, 'jogadores/' + eu.uid)) throw new Falha(400, 'Escolha seu nome de usuário antes de recarregar.');
  const v = q.valor.toFixed(2), ref = `cvr-${eu.uid}-${crypto.randomUUID().slice(0, 8)}`;   /* a referência diz de quem é e que é recarga; o Mercado Pago aceita até 64 letras, números, - e _ */
  const r = await fetch(MP, { method: 'POST', headers: { Authorization: 'Bearer ' + segredo('Mercado Pago', env.MP_ACCESS_TOKEN), 'Content-Type': 'application/json', 'X-Idempotency-Key': crypto.randomUUID() }, body: JSON.stringify({ type: 'online', processing_mode: 'automatic', total_amount: v, external_reference: ref, payer: env.ABERTO === 'sim' ? { email: eu.email } : { email: 'test_payer@example.com', first_name: 'APRO' } /* fase de teste: o Mercado Pago aprova sozinho */, transactions: { payments: [{ amount: v, payment_method: { id: 'pix', type: 'bank_transfer' }, expiration_time: 'PT30M' }] } }) });
  if (!r.ok) { console.error('MP', r.status, await r.text()); throw new Falha(502, env.ABERTO !== 'sim' ? `O Mercado Pago recusou o pedido (erro ${r.status}).` : 'O Pix não foi gerado agora. Tente de novo em instantes.'); } const j = await r.json(), t = j.transactions?.payments?.[0]?.payment_method; if (!j.id || !t?.qr_code) throw new Falha(502, 'O Pix não foi gerado agora. Tente de novo em instantes.'); return { id: String(j.id), qr: t.qr_code_base64, codigo: t.qr_code, ...q };
};
/* pergunta ao Mercado Pago e, se caiu, credita. Chamado pelo aviso deles e pela página: tanto faz quem chega primeiro */
const confere = async (env, pedido) => {
  if (!/^[A-Za-z0-9]{8,64}$/.test(pedido)) return null; const r = await fetch(`${MP}/${pedido}`, { headers: { Authorization: 'Bearer ' + segredo('Mercado Pago', env.MP_ACCESS_TOKEN) } }); if (r.status === 404) return null; if (!r.ok) throw new Falha(502, 'Não consegui consultar o pagamento agora.');
  /* o registro usa o id que o Mercado Pago devolve, nunca o que veio de fora: escrito de outro jeito, ele poderia creditar duas vezes */
  const p = await r.json(), id = String(p.id || ''), uid = /^cvr-(.+)-[0-9a-f]{8}$/.exec(p.external_reference || '')?.[1], q = globalThis.recarga(Number(p.total_amount)); if (!uid || !q || !/^[A-Za-z0-9]{8,64}$/.test(id)) return null;
  const devolvido = ['refunded', 'charged_back'].includes(p.status) || p.status === 'processed' && p.status_detail === 'refunded', pago = p.status === 'processed' && !devolvido;
  if (pago && p.status_detail === 'accredited') await credita(env, id, uid, q.total, { valor: q.valor, situacao: 'pago' });
  /* dinheiro devolvido: os cristais saem também, uma vez só, e só se tinham entrado */
  if (devolvido && await le(env, 'pedidos/' + id)) await credita(env, id + '-devolvido', uid, -q.total, { valor: q.valor, situacao: 'devolvido' });
  return { uid, situacao: devolvido ? 'devolvido' : pago ? 'pago' : ['canceled', 'failed', 'expired'].includes(p.status) ? 'vencido' : 'esperando' };
};
/* assinatura do aviso do Mercado Pago (x-signature) */
const assinado = async (env, req, id) => { const s = Object.fromEntries((req.headers.get('x-signature') || '').split(',').map(x => x.trim().split('='))); if (!env.MP_WEBHOOK_SEGREDO || !s.ts || !/^[0-9a-f]{64}$/.test(s.v1 || '')) return false; const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.MP_WEBHOOK_SEGREDO), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']); const v1 = Uint8Array.from(s.v1.match(/../g), x => parseInt(x, 16));
  for (const i of [id.toLowerCase(), id]) if (await crypto.subtle.verify('HMAC', k, v1, new TextEncoder().encode(`id:${i};request-id:${req.headers.get('x-request-id') || ''};ts:${s.ts};`))) return true; return false; };   /* a documentação mostra o id dos dois jeitos */

export default {
  async fetch(req, env) {
    const u = new URL(req.url), orig = new URL(env.SITE).origin, H = { 'Access-Control-Allow-Origin': orig, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST', Vary: 'Origin', 'Cache-Control': 'no-store' }, diz = (o, st = 200) => Response.json(o, { status: st, headers: H }), rota = req.method + ' ' + u.pathname;
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: H });
    try {
      if (rota === 'POST /aviso/pix') { const c = await req.json().catch(() => ({})), id = String(u.searchParams.get('data.id') || c.data?.id || ''); if (!await assinado(env, req, id)) return diz({ erro: 'assinatura' }, 401); if ((c.type || u.searchParams.get('type')) === 'order') await confere(env, id); return diz({ ok: true }); }
      if (rota === 'POST /novidade') { const eu = await quem(env, req), c = await req.json().catch(() => ({})); return diz(await anuncia(env, eu, c.cartas)); }
      if (rota === 'GET /exclusivo') { await quem(env, req); return diz(situacao(await exclusivos(env))); }
      if (rota === 'POST /exclusivo') { const eu = await quem(env, req), c = await req.json().catch(() => ({})); return diz(await giraExclusivo(env, eu, c.pago === true)); }
      if (rota === 'GET /idade') return diz(await idade(env, await pessoa(env, req)));
      if (rota === 'POST /idade') return diz(await comecaIdade(env, await pessoa(env, req)));
      if (rota === 'POST /pedido') { const eu = await pessoa(env, req), c = await req.json().catch(() => ({})); return diz(await cria(env, eu, c.valor)); }
      if (rota === 'GET /pedido') { const eu = await pessoa(env, req), p = await confere(env, u.searchParams.get('id') || ''); if (!p || p.uid !== eu.uid) return diz({ erro: 'Pedido não encontrado.' }, 404); return diz({ situacao: p.situacao }); }
      return diz({ erro: 'Endereço não encontrado.' }, 404);
    } catch (e) { if (!(e instanceof Falha)) console.error(e); return diz({ erro: e instanceof Falha ? e.message : 'Algo deu errado. Tente de novo.', codigo: e.codigo }, e.st || 500); }
  }
};
