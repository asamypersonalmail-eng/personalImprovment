"use strict";
/* Google Drive sync. The app saves on the device first; this file merges that copy with one file in the user's Drive.
   Access is limited to files this app created (drive.file). There is no server and no secret. */

/* Your Google client ID. Leave it empty to type one in Settings instead. It is public by design, not a password. */
const GOOGLE_CLIENT_ID = '873395212933-m69tf7ub3okhsisb6ogr1ts5vtrcpr5i.apps.googleusercontent.com';

const Sync = (() => {
  const SCOPE = 'https://www.googleapis.com/auth/drive.file', API = 'https://www.googleapis.com', NAME = 'LifeOS data.json';
  const K = { cfg: 'lifeos-drive', tok: 'lifeos-drive-token', st: 'lifeos-drive-state', dev: 'lifeos-drive-device', go: 'lifeos-drive-signin' };
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), del = k => localStorage.removeItem(k);
  const validId = s => /^[\w-]+\.apps\.googleusercontent\.com$/.test(s);
  const usable = location.protocol === 'https:' || location.hostname === 'localhost';
  const redirect = () => location.origin + location.pathname.replace(/index\.html$/, '');
  let host, status = 'idle', error = '', running = false, again = false, dirty = false, timer, gen = 0;

  const cfg = () => get(K.cfg) || {}, on = () => !!cfg().on, clientId = () => GOOGLE_CLIENT_ID || cfg().client || '';
  const token = () => { const t = get(K.tok); return t && t.exp > Date.now() + 60000 ? t.t : ''; };
  const say = (s, e = '') => { status = s; error = e; host.status(); };
  class Fail extends Error { constructor(code) { super(code); this.code = code; } }

  function signIn(client) {
    if (client) set(K.cfg, { ...cfg(), client });
    if (!usable) return say('error', 'e_online');
    if (!validId(clientId())) return say('error', 'e_client');
    if (!navigator.onLine) return say('offline');
    const state = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
    set(K.go, { state, at: Date.now() });
    const q = new URLSearchParams({ client_id: clientId(), redirect_uri: redirect(), response_type: 'token', scope: SCOPE, state });
    if (cfg().email) q.set('login_hint', cfg().email);
    location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + q);
  }
  /* Back from Google: the answer is in the address after "#". Remove it from the address at once. */
  function returned() {
    const h = new URLSearchParams(location.hash.slice(1)); if (!h.has('state') || !(h.has('access_token') || h.has('error'))) return false;
    history.replaceState(null, '', location.pathname + location.search);
    const go = get(K.go); del(K.go);
    if (!go || go.state !== h.get('state') || Date.now() - go.at > 15 * 60000) { say('error', 'e_signin'); return true; }
    if (h.has('error')) { say('error', h.get('error') === 'access_denied' ? 'e_denied' : 'e_signin'); return true; }
    if (!(h.get('scope') || '').split(' ').includes(SCOPE)) { say('error', 'e_scope'); return true; }
    set(K.tok, { t: h.get('access_token'), exp: Date.now() + 1000 * (+h.get('expires_in') || 3600) }); set(K.cfg, { ...cfg(), on: true });
    return true;
  }

  async function call(path, opt = {}) {
    let r; try { r = await fetch(API + path, { ...opt, cache: 'no-store', signal: AbortSignal.timeout(25000), headers: { Authorization: 'Bearer ' + token(), ...(opt.body ? { 'Content-Type': 'application/json' } : {}) } }); } catch (e) { throw new Fail('offline'); }
    if (r.ok) return r;
    if (r.status === 401) { del(K.tok); throw new Fail('signin'); }
    if (r.status === 404) throw new Fail('missing');
    const why = await r.text().catch(() => '');
    throw new Fail(r.status === 403 ? /storageQuota/.test(why) ? 'e_quota' : /accessNotConfigured|SERVICE_DISABLED/.test(why) ? 'e_api' : /rateLimit/i.test(why) ? 'e_busy' : 'e_forbidden' : 'e_busy');
  }
  /* The oldest live file wins, so two devices that connect at the same moment settle on one. */
  async function find(known) {
    const q = encodeURIComponent("appProperties has { key='lifeos' and value='data' } and trashed=false");
    const { files = [] } = await (await call(`/drive/v3/files?q=${q}&orderBy=createdTime&pageSize=10&fields=files(id)&spaces=drive`)).json();
    if (files.length) return files[0].id;
    if (known) try { const f = await (await call(`/drive/v3/files/${encodeURIComponent(known)}?fields=id,trashed`)).json(); if (!f.trashed) return known; } catch (e) { if (e.code !== 'missing') throw e; }
    return '';
  }
  async function read(id) {
    const s = await (await call(`/drive/v3/files/${encodeURIComponent(id)}?alt=media`)).text(); if (!s.trim()) return null;
    let x; try { x = JSON.parse(s); } catch (e) { throw new Fail('e_file'); }
    if (x?.app !== 'lifeos') throw new Fail('e_file'); if (x.format !== 1) throw new Fail('e_newer');
    try { return { data: Core.shared(x.data), seen: x.seen && typeof x.seen === 'object' ? x.seen : {} }; } catch (e) { throw new Fail('e_file'); }
  }

  async function round() {
    const g = gen, alive = () => { if (g !== gen) throw new Fail('stopped'); };
    let dev = get(K.dev); if (!dev) { dev = 'd' + crypto.randomUUID().slice(0, 13); set(K.dev, dev); }
    if (!cfg().email) { const a = await (await call('/drive/v3/about?fields=user(emailAddress)')).json(); alive(); set(K.cfg, { ...cfg(), email: a.user?.emailAddress || '' }); }
    let st = get(K.st), id = await find(st?.file); alive();
    const remote = id ? await read(id) : null; alive();
    const seen = remote?.seen || {}, mine = +seen[dev] || 0, blank = Core.shared(Core.blank()); if (st?.file !== id) st = null;
    /* Common version: our last upload if the file still contains it, otherwise (another device wrote over it) the one before. */
    const base = !st || !remote ? blank : mine >= st.n ? st.data : st.before || st.data;
    const local = Core.shared(host.get()), merged = remote ? Core.merge(base, local, remote.data) : local;
    if (!Core.sameData(merged, local) && !host.put(merged)) throw new Fail('full');
    if (remote && Core.sameData(merged, remote.data)) { save({ file: id, n: mine, data: remote.data }); return; }
    const n = Math.max(st?.n || 0, mine) + 1;
    if (!id) { id = (await (await call('/drive/v3/files?fields=id', { method: 'POST', body: JSON.stringify({ name: NAME, mimeType: 'application/json', appProperties: { lifeos: 'data' } }) })).json()).id; alive(); }
    save({ file: id, n, data: merged, before: remote ? remote.data : blank });       // written first: a lost reply is then recognised next time
    await call(`/upload/drive/v3/files/${encodeURIComponent(id)}?uploadType=media&fields=id`, { method: 'PATCH', body: JSON.stringify({ app: 'lifeos', format: 1, data: merged, seen: { ...seen, [dev]: n } }) }); alive();
    if (!Core.sameData(merged, Core.shared(host.get()))) again = true;
  }
  const save = s => { try { set(K.st, s); } catch (e) { throw new Fail('full'); } };

  async function run() {
    clearTimeout(timer); if (!on() || host.paused()) return; if (running) { again = true; return; }
    if (!navigator.onLine) return say('offline'); if (!token()) return say('signin');
    running = true; again = dirty = false; say('busy');
    try { const go = () => round(); await (navigator.locks ? navigator.locks.request('lifeos-drive', go) : go()); set(K.cfg, { ...cfg(), last: Date.now() }); say('ok'); }
    catch (e) { const c = e.code || 'e_busy'; if (c === 'stopped') say('idle'); else if (c === 'offline' || c === 'signin') say(c); else { const m = c === 'missing' ? 'e_busy' : c; say('error', m); if (m === 'e_busy') soon(60000); } }
    running = false; if (again) { again = false; soon(500); }
  }
  const soon = (ms = 2500) => { if (!on()) return; dirty = true; clearTimeout(timer); timer = setTimeout(run, ms); };
  const forget = () => { gen++; clearTimeout(timer); del(K.st); };
  const off = () => { forget(); del(K.tok); const c = cfg().client; del(K.cfg); if (c) set(K.cfg, { client: c }); say('idle'); };
  function start(h) {
    host = h; const back = returned(); if (!back && on()) say(token() ? 'idle' : 'signin');
    if (on() && status !== 'error') run();
    addEventListener('online', () => soon(500)); addEventListener('offline', () => on() && say('offline'));
    document.addEventListener('visibilitychange', () => { if (!on()) return; if (dirty || (!document.hidden && Date.now() - (cfg().last || 0) > 30000)) run(); });
    return back;
  }
  /* A tap on the sync button: sign in again if needed, otherwise sync now. */
  const tap = () => token() ? run() : signIn();
  return { start, signIn, tap, run, soon, off, forget, on, usable, redirect, clientId, get builtIn() { return !!GOOGLE_CLIENT_ID; }, get email() { return cfg().email || ''; }, get last() { return cfg().last || 0; }, get status() { return status; }, get error() { return error; } };
})();
