// Calculation tests: node tests/core.test.js
const C = require('../core.js'), A = require('assert'), T = '2026-12-27';           // a Sunday
let n = 0; const ok = (name, f) => { f(); n++; console.log('PASS', name); };
const S0 = () => { const S = C.blank(); S.acts = [C.act('d', 'habit', 'Daily', '', 7), C.act('w', 'habit', 'Weekly', '', 3), C.act('p', 'pray', 'P', '', 7), C.act('q', 'spirit', 'Q', '', 7, 4)]; return S; };
const log = (S, id, days, v = 1) => days.forEach(d => { (S.log[d] ||= {})[id] = v; });
const range = (a, b) => { const r = []; for (let d = a; d <= b; d = C.add(d, 1)) r.push(d); return r; };

ok('dates: Saturday week, month and year edges', () => { A.equal(C.weekStart(T), '2026-12-26'); A.equal(C.add('2026-12-31', 1), '2027-01-01'); A.equal(C.monthKey('2027-01-31', 1), '2026-12'); A.equal(C.monthKey('2026-03-31', 1), '2026-02'); A.equal(C.diff('2026-04-20', '2026-04-30'), 10); });
ok('daily streak ignores an unfinished today, breaks on a miss, keeps on excused', () => {
  const S = S0(); log(S, 'd', range('2026-12-20', '2026-12-26')); A.equal(C.streak(S, T, S.acts[0]).cur, 7);
  S.log['2026-12-23'].d = 'E'; A.equal(C.streak(S, T, S.acts[0]).cur, 6); delete S.log['2026-12-23'].d; A.deepEqual(C.streak(S, T, S.acts[0]), { cur: 3, best: 3, weekly: false }); });
ok('weekly streak counts weeks that met the target', () => { const S = S0(); log(S, 'w', ['2026-12-12', '2026-12-13', '2026-12-14', '2026-12-19', '2026-12-20', '2026-12-25']); A.deepEqual(C.streak(S, T, S.acts[1]), { cur: 2, best: 2, weekly: true }); });
ok('percentage: expected days, partial amounts, no hiding of misses', () => {
  const S = S0(); log(S, 'q', range('2026-12-16', '2026-12-25'), 2); A.equal(C.pct(S, T, a => a.id === 'q', '2026-12-16', '2026-12-25'), .5);
  const R = S0(); log(R, 'd', ['2026-12-19']); log(R, 'w', range('2026-12-19', '2026-12-25')); A.ok(Math.abs(C.pct(R, T, a => !C.isWorship(a), '2026-12-19', '2026-12-25') - 4 / 10) < 1e-9); A.equal(C.pct(S0(), T, () => true, '2026-12-01', T), null); });
ok('shield forgives one missed day per week, not two', () => {
  const S = S0(); log(S, 'd', range('2026-12-10', '2026-12-26').filter(d => d !== '2026-12-20')); A.equal(C.flame(S, T).cur, 16); A.equal(C.flame(S, T).shield, true);
  delete S.log['2026-12-23']; A.equal(C.flame(S, T).cur, 3); });
ok('points: worship excluded by default, undo takes them back, future ignored', () => {
  const S = S0(), sum = () => Object.values(C.pointsByDay(S, T)).reduce((a, b) => a + b, 0); log(S, 'p', [T]); A.equal(sum(), 0); S.spiritPoints = true; A.equal(sum(), 10);
  S.tasks = [{ p: 0, done: T }, { p: 2, done: T }, { p: 2, done: '' }, { p: 2, done: '2027-01-05' }]; A.equal(sum(), 50); S.tasks[0].done = ''; A.equal(sum(), 25); });
ok('levels', () => { A.equal(C.level(0).l, 1); A.equal(C.level(199).l, 1); A.equal(C.level(200).l, 2); A.equal(C.level(600).l, 3); });
ok('goals: rising, falling, milestones, completed', () => { const g = x => C.goalPct({ start: 0, target: null, cur: 0, done: '', ms: [], ...x }); A.equal(g({ start: 92, target: 84, cur: 88 }), .5); A.equal(g({ target: 10, cur: 4 }), .4); A.equal(g({ ms: [{ done: T }, { done: '' }] }), .5); A.equal(g({ done: T }), 1); A.equal(g({ target: 0, start: 10, cur: 0 }), 1); });
ok('money by month', () => { const S = S0(); S.tx = [{ d: '2026-12-01', type: 'inc', cat: 'salary', amt: 1000 }, { d: '2026-12-31', type: 'exp', cat: 'dining', amt: 250 }, { d: '2027-01-01', type: 'exp', cat: 'dining', amt: 9 }]; const m = C.month(S, '2026-12'); A.deepEqual([m.inc, m.exp, m.net, m.rate, m.cat.dining], [1000, 250, 750, .75, 250]); });
ok('backup survives a round trip', () => { const S = C.demo(T, 'en'); A.deepEqual(C.clean(JSON.parse(JSON.stringify(S))), S); });
ok('hostile backup is neutralised', () => {
  const S = C.clean({ acts: [{ id: '"><img src=x onerror=alert(1)>', n: 'x', days: 99, target: -4 }, { id: '__proto__' }], log: { 'bad': { a: 1 }, '2026-02-31': { a: 1 } }, tasks: [{ t: 5, p: 'x', due: 'soon' }], tx: [{ d: T, amt: 'NaN' }, { d: T, amt: 5, cat: '<b>' }], lang: 'xx' });
  A.match(S.acts[0].id, /^[\w-]+$/); A.equal(S.acts[0].days, 7); A.ok(S.acts[0].target > 0); A.deepEqual(S.log, {}); A.equal(S.tasks[0].p, 2); A.equal(S.tasks[0].due, ''); A.equal(S.tx.length, 1); A.equal(S.tx[0].cat, 'other'); A.equal(S.lang, 'en'); A.throws(() => C.clean({ a: 1 })); A.throws(() => C.clean(null)); });
/* ---------- sync ---------- */
const two = f => { const b = C.shared(C.demo(T, 'en')), l = structuredClone(b), r = structuredClone(b); f(l, r, b); return C.merge(b, l, r); }, find = (o, k, id) => o[k].find(x => x.id === id);
ok('merge: additions, edits and deletions from both sides', () => {
  const m = two((l, r) => { l.tasks.push({ id: 'L', t: 'laptop', cat: 'personal', p: 2, due: '', done: '' }); r.tasks.push({ id: 'R', t: 'phone', cat: 'personal', p: 2, due: '', done: '' }); r.tx = r.tx.filter(x => x.id !== 'x0'); l.tx = l.tx.filter(x => x.id !== 'x1'); r.budgets.dining = 5; delete l.budgets.housing; l.name = 'A'; });
  A.ok(find(m, 'tasks', 'L') && find(m, 'tasks', 'R')); A.ok(!find(m, 'tx', 'x0') && !find(m, 'tx', 'x1') && find(m, 'tx', 'x2')); A.equal(m.budgets.dining, 5); A.ok(!('housing' in m.budgets)); A.equal(m.name, 'A'); });
ok('merge: ticks and un-ticks on the same day', () => { const d = T, m = two((l, r) => { l.log[d].asr = 1; r.log[d].maghrib = 1; delete r.log[d].fajr; l.log[d].quran = 2; r.log[d].quran = 5; }); A.deepEqual(m.log[d], { read: 1, dhuhr: 1, asr: 1, maghrib: 1, quran: 5 }); });
ok('merge: different fields and milestones of one record', () => { const m = two((l, r) => { find(l, 'tasks', 'd0').t = 'New'; find(r, 'tasks', 'd0').done = T; find(l, 'goals', 'g3').ms[2].done = T; find(r, 'goals', 'g3').ms[3].done = T; }); A.equal(find(m, 'tasks', 'd0').t, 'New'); A.equal(find(m, 'tasks', 'd0').done, T); A.equal(find(m, 'goals', 'g3').ms.filter(x => x.done).length, 4); });
ok('merge: an edit beats a deletion, both notes are kept', () => { const m = two((l, r) => { l.tasks = l.tasks.filter(x => x.id !== 'd1'); find(r, 'tasks', 'd1').t = 'Edited'; l.notes[T] = 'one'; r.notes[T] = 'two'; }); A.equal(find(m, 'tasks', 'd1').t, 'Edited'); A.equal(m.notes[T], 'one\ntwo'); });
ok('merge: a new device takes the Drive data and does not undo it', () => { const b = C.shared(C.blank()), r = structuredClone(b); r.acts = r.acts.filter(a => a.id !== 'water'); r.log[T] = { fajr: 1 }; r.name = 'X'; A.ok(C.sameData(C.merge(b, structuredClone(b), r), r)); });
ok('merge: random edits on both sides converge', () => {
  let s = 7; const R = k => (s = s * 16807 % 2147483647) % k;
  for (let i = 0; i < 150; i++) { const e = o => { for (let j = 0; j < 6; j++) { const q = o.tasks[R(o.tasks.length)], d = C.add(T, -R(30)); [() => { q.t = 't' + R(99); }, () => { o.tasks = o.tasks.filter(x => x !== q); }, () => { q.done = q.done ? '' : T; }, () => { (o.log[d] ||= {}).fajr = 1; }, () => { delete (o.log[d] || {}).asr; }, () => { o.tasks.push({ ...q, id: 'n' + i + '-' + R(1e9) }); }][R(6)](); } };
    let b, r, l; const m = two((x, y, z) => { e(x); e(y); l = x; r = y; b = z; }); A.ok(C.sameData(C.merge(r, r, m), m)); A.ok(C.sameData(C.merge(m, m, m), m)); for (const x of l.tasks) if (!b.tasks.some(y => y.id === x.id)) A.ok(find(m, 'tasks', x.id)); } });
console.log(`\n${n} core checks passed`);
