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
console.log(`\n${n} core checks passed`);
