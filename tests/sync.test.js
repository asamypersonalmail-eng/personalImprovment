// Drive sync tests with a simulated Google: node tests/sync.test.js [screenshot-folder]     Needs Playwright with Chromium.
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), shots = process.argv[2], type = { html: 'text/html', js: 'text/javascript', png: 'image/png', webmanifest: 'application/manifest+json' }, CID = '123-abc.apps.googleusercontent.com', SCOPE = 'https://www.googleapis.com/auth/drive.file';
(async () => {
  let builtIn = false; const srv = http.createServer((q, r) => { let f = path.join(root, q.url.split('?')[0].replace('/personalImprovment', '')); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': type[f.split('.').pop()] || 'text/plain' }); r.end(f.endsWith('sync.js') && !builtIn ? fs.readFileSync(f, 'utf8').replace(/GOOGLE_CLIENT_ID = '.*'/, "GOOGLE_CLIENT_ID = ''") : fs.readFileSync(f)); }).listen(0);
  const url = `http://localhost:${srv.address().port}/personalImprovment/`, br = await chromium.launch(), errs = [];
  /* The pretend Google */
  const G = { files: [], tokens: new Set(), n: 0, answer: 'ok', fail: null, auth: [], uploads: 0, calls: [], onUpload: null };
  const ok = (n, c, i = '') => { console.log((c ? 'PASS ' : 'FAIL ') + n, c ? '' : i); if (!c) process.exitCode = 1; };
  async function device(name, opt = {}) {
    const ctx = await br.newContext({ ...devices['Pixel 7'], locale: 'en-GB', timezoneId: 'Africa/Cairo', ...opt }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ': ' + e.message)); p.on('console', m => /Content Security|Refused/.test(m.text()) && errs.push(name + ': ' + m.text())); p.on('dialog', d => d.accept());
    await ctx.route('https://accounts.google.com/**', r => { const q = new URL(r.request().url()).searchParams; G.auth.push(Object.fromEntries(q)); const t = 'tok' + ++G.n; G.tokens.add(t);
      const h = G.answer === 'ok' ? { access_token: t, expires_in: 3599, scope: SCOPE } : G.answer === 'noscope' ? { access_token: t, expires_in: 3599, scope: 'openid' } : { error: 'access_denied' };
      r.fulfill({ contentType: 'text/html', body: `<script>location.replace(${JSON.stringify(q.get('redirect_uri') + '#' + new URLSearchParams({ ...h, state: G.answer === 'forged' ? 'x' : q.get('state') }))})</script>` }); });
    await ctx.route('https://www.googleapis.com/**', async r => {
      const q = r.request(), u = new URL(q.url()), cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }, send = (b, status = 200) => r.fulfill({ status, headers: cors, contentType: 'application/json', body: typeof b === 'string' ? b : JSON.stringify(b) });
      if (q.method() === 'OPTIONS') return send(''); G.calls.push(q.method() + ' ' + u.pathname);
      if (!G.tokens.has((q.headers().authorization || '').slice(7))) return send({}, 401);
      if (G.fail) return send(G.fail[1], G.fail[0]);
      if (u.pathname.endsWith('/about')) return send({ user: { emailAddress: 'me@example.com' } });
      const f = G.files.find(x => u.pathname.endsWith('/' + x.id));
      if (u.pathname === '/drive/v3/files') { if (q.method() === 'POST') { const x = { id: 'file' + (G.files.length + 1), body: '', ...q.postDataJSON() }; G.files.push(x); return send({ id: x.id }); } return send({ files: G.files.filter(x => !x.trashed).map(x => ({ id: x.id })) }); }
      if (!f) return send({}, 404);
      if (q.method() === 'PATCH') { G.uploads++; const h = G.onUpload; G.onUpload = null; if (h === 'lost') { f.body = q.postData(); return r.abort(); } f.body = q.postData(); if (h) await h(f); return send({ id: f.id }); }
      return send(u.searchParams.get('alt') === 'media' ? f.body : { id: f.id, trashed: !!f.trashed });
    });
    await p.goto(url);
    const D = { p, ctx, S: () => p.evaluate(() => JSON.parse(localStorage.lifeos || 'null')), go: v => p.click(`nav [data-v=${v}]`), st: () => p.getAttribute('#sync', 'data-s'),
      wait: async s => { await p.waitForFunction(x => document.querySelector('#sync').dataset.s === x, s, { timeout: 9000 }); }, sync: async () => { await p.evaluate(() => Sync.run()); await p.waitForFunction(() => Sync.status !== 'busy'); },
      connect: async () => { if (!await p.locator('#s_client').count()) await p.click('#gear'); await p.fill('#s_client', CID); await p.click('[data-act=drvon]'); await p.waitForLoadState(); await p.waitForFunction(() => Sync.status !== 'busy' && !location.hash); },
      task: async t => { await D.go('today'); await p.click('[data-act=newtask]'); await p.fill('[name=t]', t); await p.click('[value=ok]'); }, tasks: async () => (await D.S()).tasks.map(x => x.t).sort().join() };
    return D;
  }
  const cloud = () => JSON.parse(G.files.find(f => !f.trashed).body), has = (x, a) => ok(...[x[0], x[1] === a, `${x[1]} instead of ${a}`]);

  const A = await device('laptop'); await A.task('one'); ok('no contact with Google before connecting', !G.calls.length && !G.auth.length);
  await A.p.click('#gear'); if (shots) await A.p.locator('.card', { hasText: 'Google Drive sync' }).screenshot({ path: shots + '/drive-off.png' });
  await A.p.fill('#s_client', 'wrong'); await A.p.click('[data-act=drvon]'); ok('wrong client ID is refused before leaving the app', !G.auth.length && (await A.p.textContent('#toast')).includes('not right'));
  G.answer = 'denied'; await A.connect(); ok('refusing access leaves everything as it was', !(await A.p.evaluate(() => Sync.on())) && await A.tasks() === 'one' && (await A.p.textContent('#toast')).includes('not given'));
  G.answer = 'noscope'; await A.connect(); ok('unticked Drive box is explained', (await A.p.textContent('#toast')).includes('tick the Google Drive box'));
  G.answer = 'forged'; await A.connect(); ok('an answer the app did not ask for is rejected', !(await A.p.evaluate(() => Sync.on() || localStorage['lifeos-drive-token'])));
  G.answer = 'ok'; await A.connect(); await A.wait('ok'); const au = G.auth.at(-1);
  ok('asks only for its own files', au.scope === SCOPE && au.redirect_uri === url && au.client_id === CID); ok('token is removed from the address', !(await A.p.evaluate(() => location.href)).includes('tok'));
  ok('connected account is shown', await A.p.textContent('#drvmail') === 'me@example.com');
  ok('first sync creates one file with the records', G.files.length === 1 && cloud().data.tasks[0].t === 'one'); ok('device settings are not uploaded', !('lang' in cloud().data) && !G.files[0].body.includes('tok'));
  if (shots) { await A.p.locator('.card', { hasText: 'Google Drive sync' }).screenshot({ path: shots + '/drive-on.png' }); await A.p.screenshot({ path: shots + '/drive-header.png' }); }

  const B = await device('phone'); await B.task('two'); await B.p.click('.pray >> nth=0'); await B.connect(); await B.wait('ok'); has(['second device joins without losing either side', await B.tasks()], 'one,two'); ok('still one file', G.files.length === 1);
  await A.sync(); has(['first device receives them', await A.tasks()], 'one,two'); ok('the tick arrives too', Object.values((await A.S()).log)[0]?.fajr === 1);
  await A.task('three'); await A.p.waitForTimeout(3400); ok('a change is uploaded by itself', cloud().data.tasks.length === 3);
  await B.sync(); await B.go('plan'); await B.p.click('[data-act=edtask]:has-text("one")'); await B.p.click('[data-act=dodel]'); await B.sync(); await A.sync(); has(['deletion reaches the other device', await A.tasks()], 'three,two');
  const u = G.uploads; await A.sync(); await B.sync(); ok('nothing new means no upload', G.uploads === u);

  await A.ctx.setOffline(true); await A.task('offline'); await A.p.waitForTimeout(200); await A.p.evaluate(() => Sync.run()); ok('offline is shown and data is saved', await A.st() === 'offline' && (await A.tasks()).includes('offline')); await B.task('meanwhile'); await B.sync(); await A.ctx.setOffline(false); await A.p.waitForTimeout(700); await A.sync(); await B.sync(); has(['both sides merge after being offline', await B.tasks()], 'meanwhile,offline,three,two'); has(['and match', await A.tasks()], await B.tasks());

  // Two devices upload at the same moment: B's upload replaces A's.
  const old = G.files[0].body; await A.task('race'); G.onUpload = f => { const x = JSON.parse(old); x.data.tasks.push({ id: 'zz', t: 'other', cat: 'personal', p: 2, due: '', done: '' }); f.body = JSON.stringify(x); }; await A.sync(); ok('(the upload was overwritten)', !G.files[0].body.includes('race')); await A.sync(); has(['an overwritten upload is noticed and repaired', await A.tasks()], 'meanwhile,offline,other,race,three,two'); ok('and is back in Drive', cloud().data.tasks.length === 6);
  // The upload arrives but its reply is lost, then the change is undone.
  await A.go('today'); await A.p.click('.pray >> nth=1'); G.onUpload = 'lost'; await A.sync(); ok('lost reply is shown as offline', await A.st() === 'offline'); await A.p.click('.pray >> nth=1'); await A.sync(); ok('undo after a lost reply stays undone', !Object.values(cloud().data.log)[0]?.dhuhr && !Object.values((await A.S()).log)[0]?.dhuhr);

  await B.p.click('#gear'); await B.go('today'); await B.p.locator('#note').pressSequentially('typing'); await A.sync(); await A.task('while typing'); await A.sync(); await B.sync(); ok('typing is not interrupted by new data', await B.p.inputValue('#note') === 'typing' && (await B.tasks()).includes('while typing')); await B.p.locator('#note').blur(); await B.p.waitForTimeout(150); ok('note is saved and the page catches up', Object.values((await B.S()).notes)[0] === 'typing' && (await B.p.textContent('#view')).includes('while typing'));

  G.tokens.clear(); await A.sync(); ok('expired sign-in asks for a tap', await A.st() === 'signin'); await A.task('after expiry'); await A.p.waitForTimeout(3700); await A.p.click('#sync'); await A.p.waitForFunction(() => Sync.status === 'ok' && !location.hash); ok('one tap reconnects and uploads', cloud().data.tasks.some(t => t.t === 'after expiry') && G.auth.at(-1).login_hint === 'me@example.com');
  G.auth.length = 0; await A.p.reload(); await A.p.waitForFunction(() => Sync.status === 'ok'); ok('reopening within the hour needs no sign-in', !G.auth.length);
  for (const [r, m] of [[[403, 'storageQuotaExceeded'], 'e_quota'], [[403, 'accessNotConfigured'], 'e_api'], [[500, ''], 'e_busy']]) { G.fail = r; await A.sync(); ok(`Google error ${m} is explained`, await A.p.evaluate(() => Sync.error) === m); } G.fail = null;
  for (const [b, m] of [['{"app":"lifeos"', 'e_file'], ['{"app":"lifeos","format":2,"data":{}}', 'e_newer'], ['{"app":"lifeos","format":1,"data":{}}', 'e_file']]) { const k = G.files[0].body, n = (await A.S()).tasks.length; G.files[0].body = b; await A.sync(); ok(`unreadable Drive file is never overwritten (${m})`, await A.p.evaluate(() => Sync.error) === m && G.files[0].body === b && (await A.S()).tasks.length === n); G.files[0].body = k; }
  await A.sync(); await B.p.click('#gear').catch(() => 0); G.tokens.add('x'); await B.p.evaluate(() => localStorage.setItem('lifeos-drive-token', JSON.stringify({ t: 'x', exp: Date.now() + 9e5 }))); await B.sync(); const n0 = cloud().data.tasks.length;
  await B.p.click('[data-act=wipe]'); await B.p.waitForTimeout(3000); ok('deleting this device leaves Drive and the other device alone', !(await B.S()).tasks.length && cloud().data.tasks.length === n0 && !(await B.p.evaluate(() => Sync.on())));
  await B.p.click('[data-act=demoon]'); await B.p.click('#gear'); ok('sample data can never be synced', !await B.p.locator('[data-act=drvon]').count()); await B.go('today'); await B.p.click('[data-act=demooff]'); await B.connect(); await B.wait('ok'); ok('connecting again brings everything back', (await B.S()).tasks.length === n0 && cloud().data.tasks.length === n0);
  G.files[0].trashed = true; await A.sync(); ok('a deleted Drive file is created again from the device', G.files.length === 2 && cloud().data.tasks.length === n0); await B.sync(); ok('the other device follows it', (await B.S()).tasks.length === n0 && G.files.length === 2);
  await A.p.click('#gear'); await A.p.click('[data-k=lang][data-v=ar]'); if (shots) await A.p.locator('.card', { hasText: 'Google Drive' }).first().screenshot({ path: shots + '/drive-ar.png' }); ok('no sideways scrolling', await A.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await A.p.click('[data-act=drvoff]'); ok('disconnect keeps the records and drops the sign-in', (await A.S()).tasks.length === n0 && !(await A.p.evaluate(() => localStorage['lifeos-drive-token'])));
  builtIn = true; const E = await device('built-in'); await E.p.click('#gear'); ok('with a built-in ID nothing has to be typed', !await E.p.locator('#s_client').count()); await E.p.click('[data-act=drvon]'); await E.wait('ok'); ok('and it connects with that ID', G.auth.at(-1).client_id === fs.readFileSync(root + '/sync.js', 'utf8').match(/GOOGLE_CLIENT_ID = '(.+)'/)[1] && (await E.S()).tasks.length === n0);
  ok('no script or security-policy errors', !errs.length, errs.join(' | ')); await br.close(); srv.close(); srv.closeAllConnections?.();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
