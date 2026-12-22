/* OperatorlZ · servidor de cuentas
   Sirve la página (assets) y responde /api/* con un Durable Object SQLite:
   cuentas, sesiones, datos de cada usuario, archivos, campañas y fichas compartidas. */
import { DurableObject } from 'cloudflare:workers';

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) {
      if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
      if (url.pathname === '/api/hb' && req.method === 'GET') return homebrewery(url);
      const stub = env.DB.get(env.DB.idFromName('main'));
      return stub.fetch(req);
    }
    return env.ASSETS.fetch(req);
  }
};

/* Trae el texto de un brew de Homebrewery (solo ese sitio) para importar criaturas y PNJ */
async function homebrewery(url) {
  const id = (url.searchParams.get('id') || '').trim();
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(id)) return fail('Ese enlace no parece de Homebrewery.');
  const base = 'https://homebrewery.naturalcrit.com', opt = { headers: { 'User-Agent': 'OperatorlZ (importar brews)', Accept: 'application/json, text/plain, */*' } };
  const out = (text, title) => text.length > 3e6 ? fail('El brew es demasiado grande para importarlo.', 413) : json({ text, title: title || '' });
  try {
    let r = await fetch(`${base}/api/fetch/${id}`, opt);
    if (r.ok) { const j = await r.json().catch(() => null); const b = j && (j.brew || j); if (b && typeof b.text === 'string') return out(b.text, b.title); }
    r = await fetch(`${base}/download/${id}`, opt);
    if (r.ok) { const t = await r.text(); if (!/^\s*<(!doctype|html)/i.test(t)) return out(t); }
    r = await fetch(`${base}/source/${id}`, opt);
    if (r.ok) { const h = await r.text(), m = h.match(/<code[^>]*>([\s\S]*?)<\/code>/i);
      if (m) return out(m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')); }
    return fail('No encontré ese brew. Usá el enlace para compartir (el que tiene /share/).', 404);
  } catch (e) { return fail('No pude conectarme con Homebrewery. Probá de nuevo en un rato.', 502); }
}

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Updated, X-Type', 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS' };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...CORS } });
const raw = (s, status = 200) => new Response(s, { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...CORS } });
const fail = (msg, status = 400, code) => json({ error: msg, code: code || 'bad' }, status);
const now = () => Date.now();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const rid = (n = 12) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return hex(a); };
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const same = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
async function pbkdf2(pass, salt) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100000 }, k, 256));
}
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const mkCode = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(x => CODE_ABC[x % CODE_ABC.length]).join(''); };
const UNAME = /^[a-z0-9_.\-]{3,24}$/;
// Límites para el plan gratuito de Cloudflare: 1 GB para toda la base. 100 MB por archivo, 300 MB por cuenta y 800 MB entre todas
const PART = 1536 * 1024, MAX_DOC = 1900 * 1024, MAX_BLOB = 100 * 1024 * 1024, QUOTA = 300 * 1024 * 1024, TOTAL = 800 * 1024 * 1024, CHUNK = 4 * PART;
const SESSION_DAYS = 365, STALE = 10 * 60e3;
/* Lo único que el DM puede cambiar en la ficha de un jugador: nivel y lo que se recalcula al subir, y PG/estados del combate */
const itemGroup = d => { try { const o = JSON.parse(d || '{}'); return o && o.grp ? String(o.grp) : null; } catch (e) { return null; } };
const DM_FIELDS = ['level', 'lvlUp', 'hp', 'tmp', 'max', 'ac', 'speed', 'saves', 'str', 'dex', 'con', 'int', 'wis', 'cha', 'conds', 'ds', 'exh'];

export class OzDB extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.tries = new Map();
    ctx.blockConcurrencyWhile(async () => this.migrate());
  }
  migrate() {
    const s = this.sql;
    s.exec(`CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v INTEGER)`);
    s.exec(`CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, uname TEXT UNIQUE, name TEXT, salt TEXT, hash TEXT, rec TEXT, created INTEGER, bytes INTEGER DEFAULT 0)`);
    s.exec(`CREATE TABLE IF NOT EXISTS sessions(th TEXT PRIMARY KEY, uid TEXT, created INTEGER, seen INTEGER, agent TEXT)`);
    s.exec(`CREATE INDEX IF NOT EXISTS ses_uid ON sessions(uid)`);
    s.exec(`CREATE TABLE IF NOT EXISTS docs(uid TEXT, c TEXT, id TEXT, data TEXT, updated INTEGER, del INTEGER DEFAULT 0, seq INTEGER, PRIMARY KEY(uid,c,id))`);
    s.exec(`CREATE INDEX IF NOT EXISTS docs_seq ON docs(uid,seq)`);
    s.exec(`CREATE TABLE IF NOT EXISTS blobs(uid TEXT, k TEXT, type TEXT, size INTEGER, parts INTEGER, updated INTEGER, del INTEGER DEFAULT 0, seq INTEGER, PRIMARY KEY(uid,k))`);
    s.exec(`CREATE INDEX IF NOT EXISTS blobs_seq ON blobs(uid,seq)`);
    s.exec(`CREATE TABLE IF NOT EXISTS blobparts(uid TEXT, k TEXT, n INTEGER, data BLOB, PRIMARY KEY(uid,k,n))`);
    s.exec(`CREATE TABLE IF NOT EXISTS camps(id TEXT PRIMARY KEY, name TEXT, dm TEXT, code TEXT UNIQUE, created INTEGER, upd INTEGER)`);
    s.exec(`CREATE TABLE IF NOT EXISTS members(camp TEXT, uid TEXT, role TEXT, joined INTEGER, PRIMARY KEY(camp,uid))`);
    s.exec(`CREATE INDEX IF NOT EXISTS mem_uid ON members(uid)`);
    s.exec(`CREATE TABLE IF NOT EXISTS chars(id TEXT PRIMARY KEY, owner TEXT, camp TEXT, pcamp TEXT, data TEXT, updated INTEGER, del INTEGER DEFAULT 0, seq INTEGER)`);
    s.exec(`CREATE INDEX IF NOT EXISTS chars_owner ON chars(owner)`);
    s.exec(`CREATE INDEX IF NOT EXISTS chars_camp ON chars(camp)`);
    s.exec(`CREATE INDEX IF NOT EXISTS chars_pcamp ON chars(pcamp)`);
    /* Material que el DM agrega a la campaña (PNJ, mapas, PDF, archivos, enlaces, notas) y si lo ven los jugadores */
    s.exec(`CREATE TABLE IF NOT EXISTS citems(camp TEXT, id TEXT, data TEXT, vis INTEGER DEFAULT 0, updated INTEGER, del INTEGER DEFAULT 0, seq INTEGER, PRIMARY KEY(camp,id))`);
    s.exec(`CREATE INDEX IF NOT EXISTS citems_seq ON citems(camp,seq)`);
    /* Grupos dentro de una campaña: cada jugador está en uno (o en ninguno) y solo ve a los de su grupo */
    /* documentos del Taller compartidos con un enlace de solo lectura */
    s.exec(`CREATE TABLE IF NOT EXISTS brews(id TEXT PRIMARY KEY, uid TEXT, data TEXT, updated INTEGER)`);
    s.exec(`CREATE TABLE IF NOT EXISTS cgroups(camp TEXT, id TEXT, name TEXT, created INTEGER, PRIMARY KEY(camp,id))`);
    s.exec(`CREATE TABLE IF NOT EXISTS mgroups(camp TEXT, uid TEXT, grp TEXT, PRIMARY KEY(camp,uid))`);
  }
  one(q, ...b) { return this.sql.exec(q, ...b).toArray()[0]; }
  all(q, ...b) { return this.sql.exec(q, ...b).toArray(); }
  seq() { const r = this.one(`SELECT v FROM meta WHERE k='seq'`); const v = (r ? r.v : 0) + 1; this.sql.exec(`INSERT INTO meta(k,v) VALUES('seq',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`, v); return v; }
  curSeq() { const r = this.one(`SELECT v FROM meta WHERE k='seq'`); return r ? r.v : 0; }

  async fetch(req) {
    const url = new URL(req.url), p = url.pathname.replace(/^\/api/, ''), m = req.method;
    try {
      if (p === '/health') return json({ ok: true, t: now() });
      if (p === '/register' && m === 'POST') return this.register(await req.json(), req);
      if (p === '/login' && m === 'POST') return this.login(await req.json(), req);
      if (p === '/recover' && m === 'POST') return this.recover(await req.json(), req);
      if (p === '/brew' && m === 'GET') return this.brewGet(url);
      const u = await this.auth(req);
      if (!u) return fail('Tu sesión expiró. Volvé a ingresar.', 401, 'auth');
      if (p === '/me') return json({ user: this.pub(u), camps: this.camps(u.id), seq: this.curSeq(), used: u.bytes || 0, quota: QUOTA });
      if (p === '/logout' && m === 'POST') { this.sql.exec(`DELETE FROM sessions WHERE th=?`, u._th); return json({ ok: true }); }
      if (p === '/logout-all' && m === 'POST') { this.sql.exec(`DELETE FROM sessions WHERE uid=? AND th<>?`, u.id, u._th); return json({ ok: true }); }
      if (p === '/account' && m === 'POST') return this.account(u, await req.json());
      if (p === '/poll') return this.poll(u, url);
      if (p === '/sync' && m === 'POST') return this.sync(u, await req.json());
      if (p === '/brew/share' && m === 'POST') return this.brewShare(u, await req.json());
      if (p === '/brew/unshare' && m === 'POST') { const b = await req.json(); this.sql.exec(`DELETE FROM brews WHERE id=? AND uid=?`, String(b.id || ''), u.id); return json({ ok: true }); }
      if (p === '/pdfs' && m === 'GET') return this.pdfs(u);
      if (p === '/blob') {
        const k = url.searchParams.get('k') || '';
        if (!k || k.length > 200) return fail('Clave inválida');
        if (m === 'GET' && url.searchParams.has('info')) return this.blobInfo(u, k);
        if (m === 'GET') return this.blobGet(u, k, url);
        if (m === 'PUT' && url.searchParams.has('off')) return this.blobChunk(u, k, req, url);
        if (m === 'PUT') return this.blobPut(u, k, req);
        if (m === 'DELETE' && url.searchParams.has('drop')) return this.blobDrop(u, k);
        if (m === 'DELETE') return this.blobDel(u, k);
      }
      if (p === '/cblob' && m === 'GET') return this.campBlob(u, url);
      if (p === '/chars' && m === 'POST') return this.charsWrite(u, await req.json());
      if (p === '/chars/claim' && m === 'POST') return this.claim(u, await req.json());
      if (p === '/chars/unlink' && m === 'POST') return this.unlink(u, await req.json());
      if (p.startsWith('/camp/') && m === 'POST') return this.camp(u, p.slice(6), await req.json());
      return fail('No existe', 404, 'notfound');
    } catch (e) {
      return fail('Error del servidor: ' + (e && e.message || e), 500, 'server');
    }
  }

  /* ----- Cuentas ----- */
  pub(u) { return { id: u.id, uname: u.uname, name: u.name || u.uname, created: u.created }; }
  limited(key) {
    const t = now(), r = this.tries.get(key) || { n: 0, t };
    if (t - r.t > 15 * 60e3) { r.n = 0; r.t = t; }
    return r.n >= 12;
  }
  bump(key) { const t = now(), r = this.tries.get(key) || { n: 0, t }; if (t - r.t > 15 * 60e3) { r.n = 0; r.t = t; } r.n++; this.tries.set(key, r); }
  async session(uid, req) {
    const token = rid(32), th = await sha(token);
    this.sql.exec(`INSERT INTO sessions(th,uid,created,seen,agent) VALUES(?,?,?,?,?)`, th, uid, now(), now(), (req.headers.get('User-Agent') || '').slice(0, 160));
    return token;
  }
  async auth(req) {
    const h = req.headers.get('Authorization') || '', token = h.startsWith('Bearer ') ? h.slice(7) : '';
    if (!token || token.length > 128) return null;
    const th = await sha(token), s = this.one(`SELECT * FROM sessions WHERE th=?`, th);
    if (!s) return null;
    if (now() - s.seen > SESSION_DAYS * 864e5) { this.sql.exec(`DELETE FROM sessions WHERE th=?`, th); return null; }
    if (now() - s.seen > 36e5) this.sql.exec(`UPDATE sessions SET seen=? WHERE th=?`, now(), th);
    const u = this.one(`SELECT * FROM users WHERE id=?`, s.uid);
    if (u) u._th = th;
    return u;
  }
  async register(b, req) {
    const uname = String(b.user || '').trim().toLowerCase(), pass = String(b.pass || ''), name = String(b.name || '').trim().slice(0, 40);
    if (!UNAME.test(uname)) return fail('El usuario debe tener de 3 a 24 caracteres: letras, números, punto, guion o guion bajo.');
    if (pass.length < 6 || pass.length > 200) return fail('La contraseña debe tener al menos 6 caracteres.');
    const ip = req.headers.get('CF-Connecting-IP') || 'x';
    if (this.limited('reg:' + ip)) return fail('Demasiados intentos. Esperá unos minutos.', 429, 'rate');
    this.bump('reg:' + ip);
    if (this.one(`SELECT id FROM users WHERE uname=?`, uname)) return fail('Ese nombre de usuario ya existe. Elegí otro o ingresá.', 409, 'taken');
    const id = 'u' + rid(8), salt = rid(16), hash = await pbkdf2(pass, salt);
    const rec = mkCode(4) + '-' + mkCode(4) + '-' + mkCode(4), recH = await pbkdf2(rec, salt);
    this.sql.exec(`INSERT INTO users(id,uname,name,salt,hash,rec,created,bytes) VALUES(?,?,?,?,?,?,?,0)`, id, uname, name || uname, salt, hash, recH, now());
    const token = await this.session(id, req), u = this.one(`SELECT * FROM users WHERE id=?`, id);
    return json({ token, user: this.pub(u), camps: [], recovery: rec, seq: this.curSeq() });
  }
  async login(b, req) {
    const uname = String(b.user || '').trim().toLowerCase(), pass = String(b.pass || '');
    if (this.limited('login:' + uname)) return fail('Demasiados intentos fallidos. Esperá 15 minutos.', 429, 'rate');
    const u = this.one(`SELECT * FROM users WHERE uname=?`, uname);
    if (!u || !same(await pbkdf2(pass, u.salt), u.hash)) { this.bump('login:' + uname); return fail('Usuario o contraseña incorrectos.', 401, 'creds'); }
    this.tries.delete('login:' + uname);
    const token = await this.session(u.id, req);
    return json({ token, user: this.pub(u), camps: this.camps(u.id), seq: this.curSeq() });
  }
  async recover(b, req) {
    const uname = String(b.user || '').trim().toLowerCase(), code = String(b.code || '').trim().toUpperCase(), pass = String(b.pass || '');
    if (this.limited('rec:' + uname)) return fail('Demasiados intentos. Esperá 15 minutos.', 429, 'rate');
    if (pass.length < 6) return fail('La contraseña nueva debe tener al menos 6 caracteres.');
    const u = this.one(`SELECT * FROM users WHERE uname=?`, uname);
    if (!u || !u.rec || !same(await pbkdf2(code, u.salt), u.rec)) { this.bump('rec:' + uname); return fail('El usuario o el código de recuperación no coinciden.', 401, 'creds'); }
    const salt = rid(16), rec = mkCode(4) + '-' + mkCode(4) + '-' + mkCode(4);
    this.sql.exec(`UPDATE users SET salt=?, hash=?, rec=? WHERE id=?`, salt, await pbkdf2(pass, salt), await pbkdf2(rec, salt), u.id);
    this.sql.exec(`DELETE FROM sessions WHERE uid=?`, u.id);
    const token = await this.session(u.id, req);
    return json({ token, user: this.pub(u), camps: this.camps(u.id), recovery: rec, seq: this.curSeq() });
  }
  async account(u, b) {
    if (b.name != null) this.sql.exec(`UPDATE users SET name=? WHERE id=?`, String(b.name).trim().slice(0, 40) || u.uname, u.id);
    if (b.newPass != null) {
      if (!same(await pbkdf2(String(b.pass || ''), u.salt), u.hash)) return fail('La contraseña actual no es correcta.', 401, 'creds');
      if (String(b.newPass).length < 6) return fail('La contraseña nueva debe tener al menos 6 caracteres.');
      const salt = rid(16), rec = mkCode(4) + '-' + mkCode(4) + '-' + mkCode(4);
      this.sql.exec(`UPDATE users SET salt=?, hash=?, rec=? WHERE id=?`, salt, await pbkdf2(String(b.newPass), salt), await pbkdf2(rec, salt), u.id);
      this.sql.exec(`DELETE FROM sessions WHERE uid=? AND th<>?`, u.id, u._th);
      return json({ ok: true, user: this.pub(this.one(`SELECT * FROM users WHERE id=?`, u.id)), recovery: rec });
    }
    if (b.newRecovery) {
      if (!same(await pbkdf2(String(b.pass || ''), u.salt), u.hash)) return fail('La contraseña no es correcta.', 401, 'creds');
      const rec = mkCode(4) + '-' + mkCode(4) + '-' + mkCode(4);
      this.sql.exec(`UPDATE users SET rec=? WHERE id=?`, await pbkdf2(rec, u.salt), u.id);
      return json({ ok: true, recovery: rec });
    }
    return json({ ok: true, user: this.pub(this.one(`SELECT * FROM users WHERE id=?`, u.id)) });
  }

  /* ----- Datos de cada usuario (última escritura gana) ----- */
  poll(u, url) {
    const since = Number(url.searchParams.get('since')) || 0, full = url.searchParams.get('full') === '1';
    const cur = this.curSeq();
    // Por partes: hasta 2000 documentos u 8 MB por respuesta, para que una cuenta grande no agote la memoria
    const docs = []; let more = false, size = 0;
    for (const d of this.sql.exec(`SELECT c,id,data,updated,del,seq FROM docs WHERE uid=? AND seq>? ORDER BY seq LIMIT 2001`, u.id, since)) {
      if (docs.length === 2000 || size > 8e6) { more = true; break; }
      docs.push(d); size += (d.data || '').length;
    }
    const top = more ? docs[docs.length - 1].seq : cur;
    const blobs = this.all(`SELECT k,type,size,updated,del FROM blobs WHERE uid=? AND seq>? AND seq<=?`, u.id, since, top);
    const camps = this.camps(u.id);
    const chars = this.visibleChars(u.id, full ? 0 : since, top, camps);
    const citems = this.visibleItems(full ? 0 : since, top, camps);
    const parts = docs.map(d => `{"c":${JSON.stringify(d.c)},"id":${JSON.stringify(d.id)},"updated":${d.updated},"del":${d.del ? 1 : 0},"data":${d.del || !d.data ? 'null' : d.data}}`);
    return raw(`{"seq":${top},"more":${more},"docs":[${parts.join(',')}],"blobs":${JSON.stringify(blobs)},"camps":${JSON.stringify(camps)},"chars":[${chars.join(',')}],"citems":[${citems.join(',')}]}`);
  }
  sync(u, b) {
    const list = Array.isArray(b.docs) ? b.docs.slice(0, 500) : [], acc = [], rej = [];
    let bytes = u.bytes || 0, viejos;
    this.ctx.storage.transactionSync(() => {
      for (const d of list) {
        const c = String(d.c || ''), id = String(d.id || '');
        if (!c || !id || c.length > 40 || id.length > 120 || /[<>"'&]/.test(c + id)) { rej.push({ c, id, why: 'clave' }); continue; }
        const data = d.del ? null : JSON.stringify(d.data ?? null), len = data ? data.length : 0;
        if (len > MAX_DOC) { rej.push({ c, id, why: 'grande' }); continue; }
        const ex = this.one(`SELECT updated, length(data) AS len FROM docs WHERE uid=? AND c=? AND id=?`, u.id, c, id);
        let upd = Number(d.updated) || now();
        if (ex && ex.updated - upd > STALE) { acc.push({ c, id, stale: 1, updated: ex.updated }); continue; }
        if (ex && upd <= ex.updated) upd = ex.updated + 1;
        const delta = len - (ex ? ex.len || 0 : 0);
        if (delta > 0 && bytes + delta > QUOTA && bytes + delta > QUOTA + (viejos ??= this.pdfBytes(u.id))) { rej.push({ c, id, why: 'cuota' }); continue; }
        bytes += delta;
        this.sql.exec(`INSERT INTO docs(uid,c,id,data,updated,del,seq) VALUES(?,?,?,?,?,?,?) ON CONFLICT(uid,c,id) DO UPDATE SET data=excluded.data, updated=excluded.updated, del=excluded.del, seq=excluded.seq`, u.id, c, id, data, upd, d.del ? 1 : 0, this.seq());
        acc.push({ c, id, updated: upd });
      }
      this.sql.exec(`UPDATE users SET bytes=? WHERE id=?`, Math.max(0, bytes), u.id);
    });
    return json({ ok: true, acc, rej, seq: this.curSeq() });
  }

  /* ----- Taller: documentos compartidos. Leer es público (hace falta el código); crear, cambiar y borrar, solo su dueño ----- */
  brewGet(url) {
    const id = url.searchParams.get('id') || '';
    const r = /^[a-f0-9]{24}$/.test(id) && this.one(`SELECT data, updated FROM brews WHERE id=?`, id);
    return r ? raw(`{"data":${r.data},"updated":${r.updated}}`) : fail('Ese documento no existe o ya no se comparte.', 404, 'notfound');
  }
  brewShare(u, b) {
    if (!b.data || typeof b.data !== 'object' || typeof b.data.text !== 'string') return fail('Documento inválido');
    const data = JSON.stringify(b.data); if (data.length > MAX_DOC) return fail('El documento es demasiado grande para compartirlo.', 413, 'grande');
    let id = String(b.id || '');
    if (id) { const ex = this.one(`SELECT uid FROM brews WHERE id=?`, id); if (!ex || ex.uid !== u.id) return fail('Ese enlace ya no existe.', 404, 'gone'); }
    else { if (this.one(`SELECT COUNT(*) AS n FROM brews WHERE uid=?`, u.id).n >= 200) return fail('Llegaste al máximo de 200 documentos compartidos.'); id = rid(12); }
    this.sql.exec(`INSERT INTO brews(id,uid,data,updated) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data, updated=excluded.updated`, id, u.id, data, now());
    return json({ ok: true, id });
  }

  /* ----- Archivos (capas de mapas, wiki importada, texto de manuales) ----- */
  blobInfo(u, k) {
    const b = this.one(`SELECT type,size,parts,updated,del FROM blobs WHERE uid=? AND k=?`, u.id, k);
    if (!b || b.del) return fail('No existe', 404, 'notfound');
    return json({ type: b.type, size: b.size, parts: b.parts, updated: b.updated, part: PART });
  }
  blobGet(u, k, url) {
    const b = this.one(`SELECT * FROM blobs WHERE uid=? AND k=?`, u.id, k);
    if (!b || b.del) return fail('No existe', 404, 'notfound');
    const ranged = url && url.searchParams.has('from');
    const from = ranged ? Math.max(0, Number(url.searchParams.get('from')) || 0) : 0, to = ranged ? Math.min(b.parts - 1, Number(url.searchParams.get('to')) || from) : b.parts - 1;
    if (!ranged && b.size > 24 * 1024 * 1024) return fail('Archivo grande: pedilo por partes.', 413, 'ranged');
    const parts = this.all(`SELECT data FROM blobparts WHERE uid=? AND k=? AND n>=? AND n<=? ORDER BY n`, u.id, k, from, to);
    const len = parts.reduce((a, p) => a + new Uint8Array(p.data).length, 0);
    const out = new Uint8Array(ranged ? len : b.size); let o = 0;
    for (const p of parts) { const a = new Uint8Array(p.data); out.set(a.subarray(0, Math.min(a.length, out.length - o)), o); o += a.length; }
    return new Response(out, { headers: { 'Content-Type': 'application/octet-stream', 'X-Type': b.type || '', 'X-Updated': String(b.updated), 'Cache-Control': 'no-store', 'Access-Control-Expose-Headers': 'X-Type, X-Updated', ...CORS } });
  }
  async blobPut(u, k, req) {
    const buf = await req.arrayBuffer();
    if (buf.byteLength > MAX_BLOB) return fail('El archivo es demasiado grande para la nube.', 413, 'grande');
    const upd = Number(req.headers.get('X-Updated')) || now(), type = (req.headers.get('X-Type') || '').slice(0, 60);
    const ex = this.one(`SELECT updated,size FROM blobs WHERE uid=? AND k=?`, u.id, k);
    if (ex && ex.updated > upd) return json({ ok: true, stale: 1 });
    const delta = buf.byteLength - (ex ? ex.size || 0 : 0);
    const no = this.lleno(u, delta); if (no) return no;
    this.ctx.storage.transactionSync(() => {
      this.sql.exec(`DELETE FROM blobparts WHERE uid=? AND k=?`, u.id, k);
      const n = Math.max(1, Math.ceil(buf.byteLength / PART));
      for (let i = 0; i < n; i++) this.sql.exec(`INSERT INTO blobparts(uid,k,n,data) VALUES(?,?,?,?)`, u.id, k, i, buf.slice(i * PART, (i + 1) * PART));
      this.sql.exec(`INSERT INTO blobs(uid,k,type,size,parts,updated,del,seq) VALUES(?,?,?,?,?,?,0,?) ON CONFLICT(uid,k) DO UPDATE SET type=excluded.type,size=excluded.size,parts=excluded.parts,updated=excluded.updated,del=0,seq=excluded.seq`, u.id, k, type, buf.byteLength, n, upd, this.seq());
      this.sql.exec(`UPDATE users SET bytes=MAX(0,bytes+?) WHERE id=?`, delta, u.id);
    });
    return json({ ok: true, seq: this.curSeq() });
  }
  async blobChunk(u, k, req, url) {
    const off = Number(url.searchParams.get('off')) || 0, total = Number(url.searchParams.get('total')) || 0, fin = url.searchParams.get('final') === '1';
    if (off % PART) return fail('Desplazamiento inválido');
    if (total > MAX_BLOB) return fail('El archivo es demasiado grande para la nube (máximo 100 MB).', 413, 'grande');
    const buf = await req.arrayBuffer(); if (buf.byteLength > CHUNK) return fail('Parte demasiado grande');
    const stage = k + '#up', upd = Number(req.headers.get('X-Updated')) || now(), type = (req.headers.get('X-Type') || '').slice(0, 60);
    const ex = this.one(`SELECT size FROM blobs WHERE uid=? AND k=?`, u.id, k);
    if (off === 0) { const delta = total - (ex ? ex.size || 0 : 0); const no = this.lleno(u, delta); if (no) return no; this.purge(); }
    this.ctx.storage.transactionSync(() => {
      if (off === 0) this.sql.exec(`DELETE FROM blobparts WHERE uid=? AND k=?`, u.id, stage);
      const base = off / PART, n = Math.max(1, Math.ceil(buf.byteLength / PART));
      this.sql.exec(`INSERT INTO meta(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`, 'up|' + u.id + '|' + stage, now());
      for (let i = 0; i < n; i++) this.sql.exec(`INSERT OR REPLACE INTO blobparts(uid,k,n,data) VALUES(?,?,?,?)`, u.id, stage, base + i, buf.slice(i * PART, (i + 1) * PART));
      if (fin) {
        const parts = this.one(`SELECT COUNT(*) AS c FROM blobparts WHERE uid=? AND k=?`, u.id, stage).c;
        this.sql.exec(`DELETE FROM blobparts WHERE uid=? AND k=?`, u.id, k);
        this.sql.exec(`UPDATE blobparts SET k=? WHERE uid=? AND k=?`, k, u.id, stage);
        this.sql.exec(`DELETE FROM meta WHERE k=?`, 'up|' + u.id + '|' + stage);
        this.sql.exec(`INSERT INTO blobs(uid,k,type,size,parts,updated,del,seq) VALUES(?,?,?,?,?,?,0,?) ON CONFLICT(uid,k) DO UPDATE SET type=excluded.type,size=excluded.size,parts=excluded.parts,updated=excluded.updated,del=0,seq=excluded.seq`, u.id, k, type, total, parts, upd, this.seq());
        this.sql.exec(`UPDATE users SET bytes=MAX(0,bytes+?) WHERE id=?`, total - (ex ? ex.size || 0 : 0), u.id);
      }
    });
    return json({ ok: true, seq: this.curSeq() });
  }
  /* ----- Espacio ----- */
  pdfBytes(uid) { return this.one(`SELECT COALESCE(SUM(size),0) AS n FROM blobs WHERE del=0 AND k LIKE 'pdfs:%'` + (uid ? ` AND uid=?` : ''), ...(uid ? [uid] : [])).n; }
  /* Los PDF que quedaron de antes no cuentan: su dueño los tiene que bajar, pero mientras tanto puede seguir guardando */
  lleno(u, delta) {
    if (delta <= 0) return null;
    if ((u.bytes || 0) - this.pdfBytes(u.id) + delta > QUOTA) return fail('Llegaste al límite de espacio de tu cuenta (300 MB).', 413, 'cuota');
    if (this.one(`SELECT COALESCE(SUM(bytes),0) AS n FROM users`).n - this.pdfBytes() + delta > TOTAL) return fail('La nube de OperatorlZ está llena. Avisale a Lau.', 413, 'cuota');
    return null;
  }
  /* Borra de a poco los pedazos que no son de ningún archivo: PDF que ya se sacaron y subidas cortadas hace más de un día.
     De a pocos porque borrar cientos de MB de una sola vez hace fallar al servidor. Devuelve si queda algo por borrar. */
  purge(max = 40) {
    let left = max;
    for (const o of this.all(`SELECT uid,k,COUNT(*) AS c FROM blobparts p WHERE NOT EXISTS(SELECT 1 FROM blobs b WHERE b.uid=p.uid AND b.k=p.k AND b.del=0) GROUP BY uid,k`)) {
      if (o.k.endsWith('#up')) { const t = this.one(`SELECT v FROM meta WHERE k=?`, 'up|' + o.uid + '|' + o.k); if (t && now() - t.v < 864e5) continue; }
      if (left <= 0) return true;
      const q = Math.min(left, o.c);
      this.sql.exec(`DELETE FROM blobparts WHERE uid=? AND k=? AND n IN (SELECT n FROM blobparts WHERE uid=? AND k=? LIMIT ?)`, o.uid, o.k, o.uid, o.k, q);
      left -= q; if (q < o.c) return true;
      this.sql.exec(`DELETE FROM meta WHERE k=?`, 'up|' + o.uid + '|' + o.k);
    }
    return false;
  }
  compartidos(uid) { const s = new Set(); for (const r of this.all(`SELECT i.data FROM citems i JOIN camps c ON c.id=i.camp WHERE c.dm=? AND i.del=0`, uid)) try { const b = JSON.parse(r.data).blob; if (b) s.add(b); } catch (e) {} return s; }
  pdfs(u) {
    this.purge();
    const l = this.all(`SELECT k,type,size,updated,del FROM blobs WHERE uid=? AND del=0 AND k LIKE 'pdfs:%'`, u.id), c = l.length ? this.compartidos(u.id) : new Set();
    for (const b of l) if (c.has(b.k)) b.shared = 1;
    return json({ used: u.bytes || 0, quota: QUOTA, pdfs: l });
  }
  /* Saca un PDF de la nube sin avisar a los otros dispositivos que se borró: sus copias locales tienen que quedar.
     Si responde more, hay que volver a llamar hasta terminar de liberar el espacio. */
  blobDrop(u, k) {
    if (!k.startsWith('pdfs:')) return fail('Solo se pueden liberar los PDF.');
    const ex = this.one(`SELECT size,del FROM blobs WHERE uid=? AND k=?`, u.id, k);
    if (ex && !ex.del) {
      if (this.compartidos(u.id).has(k)) return fail('Está compartido en una campaña.', 409, 'enuso');
      this.ctx.storage.transactionSync(() => {
        this.sql.exec(`DELETE FROM blobs WHERE uid=? AND k=?`, u.id, k);
        this.sql.exec(`UPDATE users SET bytes=MAX(0,bytes-?) WHERE id=?`, ex.size || 0, u.id);
      });
    }
    return json({ ok: true, more: this.purge() });
  }
  blobDel(u, k) {
    const ex = this.one(`SELECT size FROM blobs WHERE uid=? AND k=?`, u.id, k);
    if (!ex) return json({ ok: true });
    this.ctx.storage.transactionSync(() => {
      this.sql.exec(`UPDATE blobs SET del=1,size=0,parts=0,updated=?,seq=? WHERE uid=? AND k=?`, now(), this.seq(), u.id, k);
      this.sql.exec(`UPDATE users SET bytes=MAX(0,bytes-?) WHERE id=?`, ex.size || 0, u.id);
    });
    this.purge();
    return json({ ok: true });
  }

  /* ----- Campañas ----- */
  camps(uid) {
    const rows = this.all(`SELECT c.id,c.name,c.dm,c.code,c.created,m.role FROM members m JOIN camps c ON c.id=m.camp WHERE m.uid=? ORDER BY c.created`, uid);
    return rows.map(r => {
      const gs = this.all(`SELECT id,name FROM cgroups WHERE camp=? ORDER BY created`, r.id), gids = new Set(gs.map(g => g.id));
      const gm = {}; for (const x of this.all(`SELECT uid,grp FROM mgroups WHERE camp=?`, r.id)) if (gids.has(x.grp)) gm[x.uid] = x.grp;
      let mem = this.all(`SELECT u.id,u.name,u.uname,m.role FROM members m JOIN users u ON u.id=m.uid WHERE m.camp=? ORDER BY m.joined`, r.id).map(x => ({ id: x.id, name: x.name || x.uname, uname: x.uname, role: x.role, group: x.role === 'dm' ? null : (gm[x.id] || null) }));
      const isDM = r.dm === uid, mine = gm[uid] || null;
      if (!isDM) mem = mem.filter(x => x.role === 'dm' || x.group === mine);
      return { id: r.id, name: r.name, role: isDM ? 'dm' : 'player', dm: mem.find(x => x.role === 'dm') || null, code: isDM ? r.code : undefined, members: mem,
        groups: isDM ? gs : undefined, group: !isDM && mine ? (gs.find(g => g.id === mine) || null) : null };
    });
  }
  roleIn(uid, camp) { if (!camp) return null; const r = this.one(`SELECT role FROM members WHERE camp=? AND uid=?`, camp, uid); return r ? r.role : null; }
  camp(u, op, b) {
    const id = String(b.id || ''), c = id ? this.one(`SELECT * FROM camps WHERE id=?`, id) : null, isDM = c && c.dm === u.id;
    const done = () => json({ ok: true, camps: this.camps(u.id), seq: this.curSeq() });
    if (op === 'create') {
      const name = String(b.name || '').trim().slice(0, 60) || 'Mi campaña';
      if (this.all(`SELECT camp FROM members WHERE uid=? AND role='dm'`, u.id).length >= 20) return fail('Llegaste al máximo de 20 campañas como DM.');
      let code; do { code = mkCode(6); } while (this.one(`SELECT id FROM camps WHERE code=?`, code));
      const cid = 'c' + rid(8);
      this.sql.exec(`INSERT INTO camps(id,name,dm,code,created,upd) VALUES(?,?,?,?,?,?)`, cid, name, u.id, code, now(), now());
      this.sql.exec(`INSERT INTO members(camp,uid,role,joined) VALUES(?,?,'dm',?)`, cid, u.id, now());
      return json({ ok: true, id: cid, camps: this.camps(u.id), seq: this.curSeq() });
    }
    if (op === 'join') {
      const code = String(b.code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (this.limited('join:' + u.id)) return fail('Demasiados intentos. Esperá unos minutos.', 429, 'rate');
      const cc = this.one(`SELECT * FROM camps WHERE code=?`, code);
      if (!cc) { this.bump('join:' + u.id); return fail('No encontré ninguna campaña con ese código. Revisalo con tu DM.', 404, 'notfound'); }
      if (cc.dm === u.id) return fail('Ya sos el DM de esa campaña.');
      if (this.all(`SELECT uid FROM members WHERE camp=?`, cc.id).length >= 30) return fail('La campaña está llena (30 personas).');
      this.sql.exec(`INSERT OR IGNORE INTO members(camp,uid,role,joined) VALUES(?,?,'player',?)`, cc.id, u.id, now());
      this.touchCamp(cc.id);
      return json({ ok: true, id: cc.id, camps: this.camps(u.id), seq: this.curSeq() });
    }
    if (!c) return fail('Esa campaña ya no existe.', 404, 'notfound');
    if (op === 'rename') { if (!isDM) return fail('Solo el DM puede hacer eso.', 403, 'perm'); this.sql.exec(`UPDATE camps SET name=?, upd=? WHERE id=?`, String(b.name || '').trim().slice(0, 60) || c.name, now(), id); this.touchCamp(id); return done(); }
    if (op === 'code') { if (!isDM) return fail('Solo el DM puede hacer eso.', 403, 'perm'); let code; do { code = mkCode(6); } while (this.one(`SELECT id FROM camps WHERE code=?`, code)); this.sql.exec(`UPDATE camps SET code=? WHERE id=?`, code, id); return done(); }
    if (op === 'leave' || op === 'kick') {
      const who = op === 'leave' ? u.id : String(b.uid || '');
      if (op === 'kick' && !isDM) return fail('Solo el DM puede hacer eso.', 403, 'perm');
      if (who === c.dm) return fail('El DM no puede salir de su propia campaña; podés borrarla.');
      this.ctx.storage.transactionSync(() => {
        this.sql.exec(`DELETE FROM members WHERE camp=? AND uid=?`, id, who);
        this.sql.exec(`DELETE FROM mgroups WHERE camp=? AND uid=?`, id, who);
        for (const ch of this.all(`SELECT id FROM chars WHERE camp=? AND owner=?`, id, who)) this.sql.exec(`UPDATE chars SET camp=NULL, pcamp=?, seq=? WHERE id=?`, id, this.seq(), ch.id);
        this.touchCamp(id);
      });
      return done();
    }
    if (op === 'delete') {
      if (!isDM) return fail('Solo el DM puede borrar la campaña.', 403, 'perm');
      this.ctx.storage.transactionSync(() => {
        for (const ch of this.all(`SELECT id FROM chars WHERE camp=?`, id)) this.sql.exec(`UPDATE chars SET camp=NULL, pcamp=?, seq=? WHERE id=?`, id, this.seq(), ch.id);
        this.sql.exec(`DELETE FROM members WHERE camp=?`, id);
        this.sql.exec(`DELETE FROM camps WHERE id=?`, id);
        this.sql.exec(`DELETE FROM citems WHERE camp=?`, id);
        this.sql.exec(`DELETE FROM cgroups WHERE camp=?`, id);
        this.sql.exec(`DELETE FROM mgroups WHERE camp=?`, id);
      });
      return done();
    }
    if (op === 'group') {
      if (!isDM) return fail('Solo el DM puede armar los grupos.', 403, 'perm');
      const act = String(b.act || ''), gid = String(b.gid || ''), name = String(b.name || '').trim().slice(0, 40);
      if (act === 'add') {
        if (this.one(`SELECT COUNT(*) AS n FROM cgroups WHERE camp=?`, id).n >= 12) return fail('Una campaña puede tener hasta 12 grupos.');
        const ng = 'g' + rid(6); this.sql.exec(`INSERT INTO cgroups(camp,id,name,created) VALUES(?,?,?,?)`, id, ng, name || 'Grupo nuevo', now());
        this.touchCamp(id); return json({ ok: true, gid: ng, camps: this.camps(u.id), seq: this.curSeq() });
      }
      if (!this.one(`SELECT id FROM cgroups WHERE camp=? AND id=?`, id, gid)) return fail('Ese grupo ya no existe.', 404, 'notfound');
      if (act === 'rename') { this.sql.exec(`UPDATE cgroups SET name=? WHERE camp=? AND id=?`, name || 'Grupo', id, gid); this.touchCamp(id); return done(); }
      if (act === 'del') { this.ctx.storage.transactionSync(() => { this.sql.exec(`DELETE FROM cgroups WHERE camp=? AND id=?`, id, gid); this.sql.exec(`DELETE FROM mgroups WHERE camp=? AND grp=?`, id, gid); }); this.touchCamp(id); return done(); }
      return fail('Operación desconocida', 404, 'notfound');
    }
    if (op === 'assign') {
      if (!isDM) return fail('Solo el DM puede armar los grupos.', 403, 'perm');
      const who = String(b.uid || ''), gid = String(b.gid || '');
      if (this.roleIn(who, id) !== 'player') return fail('Esa persona no es jugador de la campaña.');
      if (!gid) this.sql.exec(`DELETE FROM mgroups WHERE camp=? AND uid=?`, id, who);
      else { if (!this.one(`SELECT id FROM cgroups WHERE camp=? AND id=?`, id, gid)) return fail('Ese grupo ya no existe.', 404, 'notfound');
        this.sql.exec(`INSERT INTO mgroups(camp,uid,grp) VALUES(?,?,?) ON CONFLICT(camp,uid) DO UPDATE SET grp=excluded.grp`, id, who, gid); }
      /* Las fichas de esa persona cambian de quién las ve: se marcan para que todos se resincronicen */
      for (const ch of this.all(`SELECT id FROM chars WHERE camp=? AND owner=?`, id, who)) this.sql.exec(`UPDATE chars SET seq=? WHERE id=?`, this.seq(), ch.id);
      this.touchCamp(id); return done();
    }
    if (op === 'item') {
      if (!isDM) return fail('Solo el DM puede agregar material a la campaña.', 403, 'perm');
      const it = b.item || {}, iid = String(it.id || '');
      if (!iid || iid.length > 120) return fail('Elemento inválido');
      const ex = this.one(`SELECT updated FROM citems WHERE camp=? AND id=?`, id, iid);
      let upd = Number(it.updated) || now(); if (ex && upd <= ex.updated) upd = ex.updated + 1;
      if (it.del) {
        this.sql.exec(`INSERT INTO citems(camp,id,data,vis,updated,del,seq) VALUES(?,?,NULL,0,?,1,?) ON CONFLICT(camp,id) DO UPDATE SET data=NULL, vis=0, updated=excluded.updated, del=1, seq=excluded.seq`, id, iid, upd, this.seq());
        return json({ ok: true, updated: upd, seq: this.curSeq() });
      }
      const data = JSON.stringify(it);
      if (data.length > MAX_DOC) return fail('Ese elemento es demasiado grande.', 413, 'grande');
      if (!ex && this.one(`SELECT COUNT(*) AS n FROM citems WHERE camp=? AND del=0`, id).n >= 500) return fail('La campaña llegó al máximo de 500 elementos.');
      this.sql.exec(`INSERT INTO citems(camp,id,data,vis,updated,del,seq) VALUES(?,?,?,?,?,0,?) ON CONFLICT(camp,id) DO UPDATE SET data=excluded.data, vis=excluded.vis, updated=excluded.updated, del=0, seq=excluded.seq`, id, iid, data, it.vis ? 1 : 0, upd, this.seq());
      return json({ ok: true, updated: upd, seq: this.curSeq() });
    }
    return fail('Operación desconocida', 404, 'notfound');
  }
  touchCamp(id) { this.sql.exec(`UPDATE camps SET upd=? WHERE id=?`, now(), id); }
  /* El DM ve todo el material; los jugadores, solo lo marcado como visible (lo oculto les llega como borrado) */
  visibleItems(since, top, camps) {
    if (!camps.length) return [];
    const roles = {}, myGrp = {}; for (const c of camps) { roles[c.id] = c.role; myGrp[c.id] = c.group ? c.group.id : null; }
    const ids = Object.keys(roles), ph = ids.map(() => '?').join(',');
    const rows = this.all(`SELECT camp,id,data,vis,updated,del FROM citems WHERE camp IN (${ph}) AND seq>? AND seq<=?`, ...ids, since, top);
    const out = [];
    for (const r of rows) {
      let show = !r.del && (roles[r.camp] === 'dm' || r.vis);
      if (show && roles[r.camp] !== 'dm') { const g = itemGroup(r.data); if (g && g !== myGrp[r.camp]) show = false; }
      if (!show && since === 0) continue;
      out.push(show ? `{"camp":${JSON.stringify(r.camp)},"id":${JSON.stringify(r.id)},"updated":${r.updated},"vis":${r.vis ? 1 : 0},"data":${r.data}}` : `{"camp":${JSON.stringify(r.camp)},"id":${JSON.stringify(r.id)},"updated":${r.updated},"del":1}`);
    }
    return out;
  }
  /* Archivos del material de campaña: se sirven desde el almacenamiento del DM si quien pide puede verlos */
  campBlob(u, url) {
    const camp = url.searchParams.get('camp') || '', iid = url.searchParams.get('item') || '';
    const role = this.roleIn(u.id, camp); if (!role) return fail('No estás en esa campaña.', 403, 'perm');
    const it = this.one(`SELECT data,vis,del FROM citems WHERE camp=? AND id=?`, camp, iid);
    if (!it || it.del || (role !== 'dm' && !it.vis)) return fail('Ese material no está disponible.', 404, 'notfound');
    if (role !== 'dm') { const g = itemGroup(it.data); if (g) { const m = this.one(`SELECT grp FROM mgroups WHERE camp=? AND uid=?`, camp, u.id); if (!m || m.grp !== g) return fail('Ese material no está disponible.', 404, 'notfound'); } }
    let d = {}; try { d = JSON.parse(it.data || '{}') || {}; } catch (e) {}
    const c = this.one(`SELECT dm FROM camps WHERE id=?`, camp);
    if (!d.blob || !c) return fail('Ese material no tiene archivo.', 404, 'notfound');
    const owner = { id: c.dm };
    if (url.searchParams.has('info')) return this.blobInfo(owner, d.blob);
    return this.blobGet(owner, d.blob, url);
  }

  /* ----- Fichas de personaje (compartidas dentro de la campaña) ----- */
  charLevel(uid, ch, roles, seen, mine, dms) {
    if (ch.owner === uid) return 'full';
    const r = ch.camp ? roles[ch.camp] : null;
    if (r === 'dm') return 'full';
    if (r === 'player') {
      if (seen && seen[ch.camp] && !seen[ch.camp].has(ch.owner)) return 'gone';
      /* Fichas que preparó el DM para un grupo: solo las ve ese grupo */
      const g = itemGroup(ch.data); if (g && ch.owner !== uid && mine && (mine[ch.camp] || null) !== g && dms && dms[ch.camp] === ch.owner) return 'gone';
      return 'sum';
    }
    return 'gone';
  }
  charJSON(ch, lvl, names) {
    const head = `"id":${JSON.stringify(ch.id)},"owner":${JSON.stringify(ch.owner)},"ownerName":${JSON.stringify(names[ch.owner] || '')},"camp":${JSON.stringify(ch.camp || null)},"updated":${ch.updated || 0}`;
    if (lvl === 'gone' || ch.del) return `{${head},"del":1}`;
    if (lvl === 'full') return `{${head},"lvl":"full","data":${ch.data || 'null'}}`;
    let d = {}; try { d = JSON.parse(ch.data || '{}') || {}; } catch (e) {}
    const s = { name: d.name, species: d.species, cls: d.cls, sub: d.sub, level: d.level, color: d.color, player: d.player, portrait: d.portrait };
    return `{${head},"lvl":"sum","data":${JSON.stringify(s)}}`;
  }
  visibleChars(uid, since, top, camps) {
    const roles = {}; for (const c of camps) roles[c.id] = c.role;
    const ids = Object.keys(roles), ph = ids.map(() => '?').join(',');
    const q = `SELECT * FROM chars WHERE seq>? AND seq<=? AND (owner=?${ids.length ? ` OR camp IN (${ph}) OR pcamp IN (${ph})` : ''})`;
    const rows = this.all(q, since, top, uid, ...ids, ...ids);
    const names = {}, seen = {}, mine = {}, dms = {}; for (const c of camps) { seen[c.id] = new Set(c.members.map(m => m.id)); mine[c.id] = c.group ? c.group.id : null; dms[c.id] = c.dm ? c.dm.id : null; for (const m of c.members) names[m.id] = m.name; }
    const me = this.one(`SELECT name,uname FROM users WHERE id=?`, uid); if (me) names[uid] = me.name || me.uname;
    const out = [];
    for (const ch of rows) {
      if (!names[ch.owner]) { const o = this.one(`SELECT name,uname FROM users WHERE id=?`, ch.owner); names[ch.owner] = o ? (o.name || o.uname) : ''; }
      const lvl = this.charLevel(uid, ch, roles, seen, mine, dms);
      if (since === 0 && (lvl === 'gone' || ch.del)) continue;
      out.push(this.charJSON(ch, lvl, names));
    }
    return out;
  }
  charsWrite(u, b) {
    const list = Array.isArray(b.chars) ? b.chars.slice(0, 200) : [], acc = [], rej = [];
    this.ctx.storage.transactionSync(() => {
      for (const c of list) {
        const id = String(c.id || ''); if (!id || id.length > 120 || /[<>"'&]/.test(id)) { rej.push({ id, why: 'clave' }); continue; }
        const ex = this.one(`SELECT * FROM chars WHERE id=?`, id);
        const camp = c.camp ? String(c.camp) : null; let upd = Number(c.updated) || now();
        if (ex) {
          const own = ex.owner === u.id, dm = !own && ex.camp && this.roleIn(u.id, ex.camp) === 'dm';
          if (!own && !dm) { rej.push({ id, why: 'permiso' }); continue; }
          /* El DM ve la ficha de un jugador pero no la edita: solo puede subirla de nivel y llevar PG y estados en combate */
          if (dm) {
            if (c.del) { rej.push({ id, why: 'permiso' }); continue; }
            const src = c.patch && typeof c.patch === 'object' ? c.patch : (c.data && typeof c.data === 'object' ? c.data : {});
            const patch = {}; for (const k of DM_FIELDS) if (k in src) patch[k] = src[k];
            c.patch = patch; c.unset = []; delete c.data; c.camp = ex.camp;
          }
          if (ex.updated - upd > STALE && !c.del) { acc.push({ id, stale: 1, updated: ex.updated }); continue; }
          if (upd <= ex.updated) upd = ex.updated + 1;
          let newCamp = ex.camp;
          if ((camp || null) !== (ex.camp || null)) {
            if (camp && !this.roleIn(u.id, camp)) { rej.push({ id, why: 'campaña' }); continue; }
            if (camp && ex.owner !== u.id && !this.roleIn(ex.owner, camp)) { rej.push({ id, why: 'campaña' }); continue; }
            newCamp = camp;
          }
          let data = ex.data;
          if (!c.del) {
            if (c.patch && typeof c.patch === 'object') { let base = {}; try { base = JSON.parse(ex.data || '{}') || {}; } catch (e) {} Object.assign(base, c.patch); for (const k of (Array.isArray(c.unset) ? c.unset : [])) delete base[k]; data = JSON.stringify(base); }
            else data = JSON.stringify(c.data ?? {});
          }
          if (data && data.length > MAX_DOC) { rej.push({ id, why: 'grande' }); continue; }
          this.sql.exec(`UPDATE chars SET camp=?, pcamp=?, data=?, updated=?, del=?, seq=? WHERE id=?`, newCamp, newCamp !== ex.camp ? ex.camp : ex.pcamp, data, upd, c.del ? 1 : 0, this.seq(), id);
          acc.push({ id, updated: upd });
        } else {
          if (c.del) { acc.push({ id }); continue; }
          if (camp && !this.roleIn(u.id, camp)) { rej.push({ id, why: 'campaña' }); continue; }
          const data = JSON.stringify(c.data ?? c.patch ?? {});
          if (data.length > MAX_DOC) { rej.push({ id, why: 'grande' }); continue; }
          this.sql.exec(`INSERT INTO chars(id,owner,camp,pcamp,data,updated,del,seq) VALUES(?,?,?,NULL,?,?,0,?)`, id, u.id, camp, data, upd, this.seq());
          acc.push({ id, updated: upd });
        }
      }
    });
    return json({ ok: true, acc, rej, seq: this.curSeq() });
  }
  /* El DM saca de su campaña la ficha de un jugador: se rompe el vínculo y la ficha sigue intacta en la cuenta del jugador */
  unlink(u, b) {
    const ch = this.one(`SELECT * FROM chars WHERE id=?`, String(b.id || ''));
    if (!ch || ch.del || !ch.camp) return fail('Esa ficha no está en ninguna campaña.', 404, 'notfound');
    if (ch.owner === u.id) return fail('Es tu ficha: quitala de la campaña desde su menú.', 400, 'own');
    if (this.roleIn(u.id, ch.camp) !== 'dm') return fail('Solo el DM de la campaña puede sacar esta ficha.', 403, 'perm');
    this.sql.exec(`UPDATE chars SET camp=NULL, pcamp=?, seq=? WHERE id=?`, ch.camp, this.seq(), ch.id);
    return json({ ok: true, seq: this.curSeq() });
  }
  claim(u, b) {
    const ch = this.one(`SELECT * FROM chars WHERE id=?`, String(b.id || ''));
    if (!ch || ch.del || !ch.camp) return fail('Esa ficha ya no está disponible.', 404, 'notfound');
    if (this.roleIn(u.id, ch.camp) !== 'player') return fail('Tenés que estar en la campaña para tomar esa ficha.', 403, 'perm');
    const c = this.one(`SELECT dm FROM camps WHERE id=?`, ch.camp);
    if (!c || ch.owner !== c.dm) return fail('Esa ficha ya tiene jugador.', 409, 'taken');
    this.sql.exec(`UPDATE chars SET owner=?, seq=? WHERE id=?`, u.id, this.seq(), ch.id);
    return json({ ok: true, seq: this.curSeq() });
  }
}
