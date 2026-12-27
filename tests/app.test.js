// Browser tests: node tests/app.test.js [screenshot-folder]     Needs Playwright with Chromium.
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), A = require('assert');
const root = path.join(__dirname, '..'), shots = process.argv[2], type = { html: 'text/html', js: 'text/javascript', png: 'image/png', webmanifest: 'application/manifest+json' };
(async () => {
  const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace('/personalImprovment', '')); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': type[f.split('.').pop()] || 'text/plain' }); r.end(fs.readFileSync(f)); }).listen(0);
  const url = `http://localhost:${srv.address().port}/personalImprovment/`, br = await chromium.launch(), errs = [];
  const ctx = await br.newContext({ ...devices['Pixel 7'], locale: 'en-GB', timezoneId: 'Africa/Cairo', acceptDownloads: true }), p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('dialog', d => d.accept());
  await p.clock.setFixedTime(new Date('2026-12-27T18:00:00Z'));
  const ok = (n, c, i = '') => { console.log((c ? 'PASS ' : 'FAIL ') + n, c ? '' : i); if (!c) process.exitCode = 1; }, S = () => p.evaluate(() => JSON.parse(localStorage.lifeos || 'null')), go = v => p.click(`nav [data-v=${v}]`), shot = async (n, full = true) => shots && p.screenshot({ path: `${shots}/${n}.png`, fullPage: full });
  const wide = async n => ok(`${n}: no sideways scrolling`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), await p.evaluate(() => document.documentElement.scrollWidth));
  await p.goto(url); await shot('01-first');
  await p.click('.pray >> nth=0'); ok('tick a prayer', (await S()).log['2026-12-27'].fajr === 1); ok('first badge is announced', (await p.textContent('#toast')).includes('First step'));
  await p.click('.pray >> nth=0'); ok('tap again undoes it', !(await S()).log['2026-12-27']);
  await p.click('[data-act=inc]'); await p.click('[data-act=inc]'); ok('amount counter', (await S()).log['2026-12-27'].quran === 2);
  const h = await p.locator('[data-id=read]').boundingBox(); await p.mouse.move(h.x + 60, h.y + 20); await p.mouse.down(); await p.waitForTimeout(750); await p.mouse.up(); ok('hold marks excused', (await S()).log['2026-12-27'].read === 'E', JSON.stringify((await S()).log));
  await p.click('[data-act=newtask]'); await p.fill('[name=t]', '<img src=x onerror=alert(1)> Buy milk'); await p.click('[value=ok]'); ok('task added, markup shown as text', (await p.textContent('#view')).includes('<img src=x') && await p.locator('#view img').count() === 0);
  await p.click('[data-act=task]'); ok('task done today', (await S()).tasks[0].done === '2026-12-27');
  await p.fill('#note', 'Good day'); await p.locator('#note').blur(); ok('note saved', (await S()).notes['2026-12-27'] === 'Good day');
  await go('money'); await p.click('#fab'); await p.fill('[name=amt]', '120.5'); await p.click('[data-act=txtype][data-v=inc]'); ok('switching type keeps the amount', await p.inputValue('[name=amt]') === '120.5'); await p.click('[value=ok]'); ok('income saved', (await S()).tx[0].type === 'inc' && (await S()).tx[0].amt === 120.5);
  await p.click('#fab'); await p.click('[value=ok]'); ok('empty amount is refused', await p.locator('dialog[open]').count() === 1); await p.click('[data-act=close]');
  await go('goals'); await p.click('#fab'); await p.fill('[name=t]', 'Trip'); await p.fill('[name=ms]', 'Plan\nBook'); await p.click('[value=ok]'); await p.click('[data-act=ms] >> nth=0'); ok('milestone gives 50%', (await p.textContent('#view')).includes('50%'));
  await p.click('#gear'); await p.click('[data-act=newact]'); await p.fill('[name=n]', 'Stretch'); await p.click('[value=ok]'); ok('activity added', (await S()).acts.some(a => a.n === 'Stretch'));
  let [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=export]')]); const bk = await d.path(), before = await S(); ok('backup file is complete', JSON.parse(fs.readFileSync(bk)).tasks.length === 1);
  [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=ics]')]); ok('reminder is a daily event with an alarm', /RRULE:FREQ=DAILY[\s\S]*BEGIN:VALARM/.test(fs.readFileSync(await d.path(), 'utf8')));
  [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=csv]')]); ok('CSV export', fs.readFileSync(await d.path(), 'utf8').includes('27/12/2026,Income'));
  await p.click('[data-act=wipe]'); ok('delete all', (await S()).tasks.length === 0); await p.click('#gear'); await p.setInputFiles('#file', bk); await p.waitForFunction(() => JSON.parse(localStorage.lifeos).tasks.length === 1); const after = await S(); let same = ''; try { A.deepStrictEqual(after, before); } catch (e) { same = e.message; } ok('restore returns everything', !same, same);
  await p.setInputFiles('#file', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') }); await p.waitForTimeout(200); ok('wrong file is refused', (await S()).tasks.length === 1 && (await p.textContent('#toast')).includes('not a LifeOS'));
  await p.click('[data-act=wipe]'); await go('today'); await p.click('[data-act=demoon]'); await p.waitForTimeout(3700);
  for (const lang of ['en', 'ar']) {
    if (lang === 'ar') { await p.click('#gear'); await p.click('[data-k=lang][data-v=ar]'); await p.click('[data-k=theme][data-v=dark]'); await shot('ar-settings'); await wide('ar settings'); ok('Arabic is right-to-left', await p.evaluate(() => document.documentElement.dir) === 'rtl'); }
    for (const v of ['today', 'plan', 'money', 'goals', 'me']) { await go(v); await shot(`${lang}-${v}`); await wide(`${lang} ${v}`); const x = await p.textContent('#view'); ok(`${lang} ${v}: no broken text`, !/undefined|NaN|\[object/.test(x + await p.innerHTML('#view'))); }
  }
  await p.setViewportSize({ width: 320, height: 640 }); for (const v of ['today', 'money', 'me']) { await go(v); await wide(`320px ${v}`); }
  await p.setViewportSize({ width: 1280, height: 900 }); await go('me'); await shot('desktop-me'); await wide('desktop');
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(400); await ctx.setOffline(true); srv.close(); await p.reload(); ok('works offline after the first visit', await p.locator('nav button').count() === 5 && (await S()).demo);
  ok('no script errors', !errs.length, errs.join(' | ')); await br.close(); srv.closeAllConnections?.();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
