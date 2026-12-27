'use strict';
/* LifeOS core: data model and calculations. No DOM here, so it can be tested in Node. */
const Core = (() => {
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const diff = (a, b) => Math.round((Date.UTC(...ymd(b)) - Date.UTC(...ymd(a))) / 864e5);
  const ymd = s => { const [y, m, d] = s.split('-').map(Number); return [y, m - 1, d]; };
  const wday = s => (parse(s).getDay() + 1) % 7;                 // 0 = Saturday
  const weekStart = s => add(s, -wday(s));
  const monthKey = (s, back = 0) => { const [y, m] = ymd(s); const d = new Date(y, m - back, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };

  const LIFE = ['health', 'family', 'career', 'finance', 'spirit', 'learning', 'personal'];
  const EXP = ['housing', 'groceries', 'dining', 'transport', 'utilities', 'mobile', 'health', 'education', 'family', 'clothing', 'fun', 'travel', 'charity', 'debt', 'other'];
  const INC = ['salary', 'bonus', 'freelance', 'returns', 'rental', 'gift', 'other'];
  const ACC = ['cash', 'bank', 'savings', 'cd', 'fund', 'stocks', 'gold', 'property', 'other'];
  const LIQUID = ['cash', 'bank', 'savings'];

  const act = (id, kind, n, a, days, target = 1, unit = '') => ({ id, kind, n, a, days, target, unit, start: '', off: false });
  function blank() {
    return { v: 1, lang: 'en', theme: 'auto', name: '', saveTarget: 20, spiritPoints: false, lastBackup: '', demo: false,
      acts: [act('fajr', 'pray', 'Fajr', 'الفجر', 7), act('dhuhr', 'pray', 'Dhuhr', 'الظهر', 7), act('asr', 'pray', 'Asr', 'العصر', 7), act('maghrib', 'pray', 'Maghrib', 'المغرب', 7), act('isha', 'pray', 'Isha', 'العشاء', 7),
        act('quran', 'spirit', 'Quran reading', 'قراءة القرآن', 7, 4, 'pages'), act('azkarm', 'spirit', 'Morning Azkar', 'أذكار الصباح', 7), act('azkare', 'spirit', 'Evening Azkar', 'أذكار المساء', 7), act('charity', 'spirit', 'Charity', 'الصدقة', 1),
        act('read', 'habit', 'Read 10 minutes', 'قراءة 10 دقائق', 7), act('move', 'habit', 'Walk or exercise', 'مشي أو رياضة', 5), act('water', 'habit', 'Drink enough water', 'شرب ماء كافٍ', 7)],
      log: {}, notes: {}, tasks: [], tx: [], goals: [], accounts: [], budgets: {}, wins: [] };
  }

  const val = (S, d, a) => (S.log[d] || {})[a.id];
  const hit = (S, d, a) => { const v = val(S, d, a); return typeof v === 'number' && v >= a.target; };
  const credit = (S, d, a) => { const v = val(S, d, a); return typeof v === 'number' ? Math.min(1, v / a.target) : 0; };
  const firstDay = (S, a) => a.start || Object.keys(S.log).filter(d => a.id in S.log[d]).sort()[0] || '';
  const lastDay = (S, a) => a.off ? (Object.keys(S.log).filter(d => a.id in S.log[d]).sort().pop() || '') : '9999-12-31';
  const isWorship = a => a.kind !== 'habit';

  /* Share of what was expected in [from, to]. Today counts once something is logged for it. */
  function pct(S, today, filter, from, to) {
    let X = 0, C = 0;
    for (const a of S.acts.filter(filter)) {
      const f = firstDay(S, a); if (!f) continue;
      const end = [to, today, lastDay(S, a)].sort()[0];
      let n = 0, c = 0;
      for (let d = from > f ? from : f; d <= end; d = add(d, 1)) {
        if (d === today && !Object.keys(S.log[d] || {}).length) continue;
        if (val(S, d, a) === 'E') continue;
        n++; c += credit(S, d, a);
      }
      const x = n * a.days / 7; X += x; C += Math.min(x, c);
    }
    return X ? C / X : null;
  }

  function streak(S, today, a) {
    const f = firstDay(S, a); let cur = 0, best = 0;
    if (!f) return { cur, best, weekly: a.days < 7 };
    if (a.days === 7) {
      for (let d = f; d <= today; d = add(d, 1)) {
        if (hit(S, d, a)) cur++; else if (val(S, d, a) !== 'E' && d !== today) cur = 0;
        best = Math.max(best, cur);
      }
    } else for (let w = weekStart(f); w <= today; w = add(w, 7)) {
      let c = 0, e = 0;
      for (let k = 0; k < 7; k++) { const d = add(w, k); if (hit(S, d, a)) c++; if (val(S, d, a) === 'E') e++; }
      const need = Math.ceil(a.days * (7 - e) / 7);
      if (need) { if (c >= need) cur++; else if (add(w, 6) < today) cur = 0; }
      best = Math.max(best, cur);
    }
    return { cur, best, weekly: a.days < 7 };
  }

  /* A day is "active" when anything was recorded or finished. */
  function activeDays(S, today) {
    const s = new Set();
    for (const d in S.log) if (Object.values(S.log[d]).some(v => typeof v === 'number' && v > 0)) s.add(d);
    S.tasks.forEach(t => t.done && s.add(t.done)); S.tx.forEach(t => s.add(t.d));
    S.goals.forEach(g => { g.done && s.add(g.done); g.ms.forEach(m => m.done && s.add(m.done)); }); S.wins.forEach(w => s.add(w.d));
    return new Set([...s].filter(d => d <= today));
  }
  /* App streak with a shield: one missed day is forgiven if none was forgiven in the 6 days before it. */
  function flame(S, today) {
    const A = activeDays(S, today), days = [...A].sort(); if (!days.length) return { cur: 0, best: 0, shield: true, comeback: false };
    let cur = 0, best = 0, used = '', comeback = false, gap = 0;
    for (let d = days[0]; d <= today; d = add(d, 1)) {
      if (A.has(d)) { if (gap >= 3) comeback = true; cur++; gap = 0; }
      else if (d !== today) { gap++; if (cur && (!used || diff(used, d) >= 7)) used = d; else cur = 0; }
      best = Math.max(best, cur);
    }
    return { cur, best, shield: !used || diff(used, today) >= 7, comeback };
  }

  function goalPct(g) {
    if (g.done) return 1;
    if (g.target !== null && g.target !== undefined && g.target !== '') { const s = +g.start || 0, t = +g.target; return t === s ? 0 : Math.max(0, Math.min(1, ((+g.cur || 0) - s) / (t - s))); }
    return g.ms.length ? g.ms.filter(m => m.done).length / g.ms.length : 0;
  }

  const daily = S => S.acts.filter(a => !a.off && a.days === 7);
  /* 80% of the activities you follow every day */
  function goodDay(S, d) {
    const L = S.acts.filter(a => a.days === 7 && firstDay(S, a) && firstDay(S, a) <= d && lastDay(S, a) >= d && val(S, d, a) !== 'E');
    return L.length > 0 && L.reduce((s, a) => s + credit(S, d, a), 0) / L.length >= .8 - 1e-9;
  }

  const month = (S, key) => {
    let inc = 0, exp = 0; const cat = {};
    for (const t of S.tx) if (t.d.startsWith(key)) { if (t.type === 'inc') inc += t.amt; else { exp += t.amt; cat[t.cat] = (cat[t.cat] || 0) + t.amt; } }
    return { inc, exp, net: inc - exp, rate: inc > 0 ? (inc - exp) / inc : null, cat };
  };

  /* Points are always recomputed from the records, so undoing something takes its points back. */
  function pointsByDay(S, today) {
    const P = {}, put = (d, n) => { if (d && d <= today) P[d] = (P[d] || 0) + n; };
    for (const a of S.acts) if (!isWorship(a) || S.spiritPoints) for (const d in S.log) if (hit(S, d, a)) put(d, 10);
    S.tasks.forEach(t => put(t.done, t.p <= 1 ? 25 : 15));
    S.goals.forEach(g => { put(g.done, 100); g.ms.forEach(m => put(m.done, 40)); });
    S.wins.forEach(w => put(w.d, 20));
    new Set(S.tx.map(t => t.d)).forEach(d => put(d, 5));
    return P;
  }
  function level(xp) { let l = 1; while (100 * l * (l + 1) <= xp) l++; return { l, from: 100 * l * (l - 1), to: 100 * l * (l + 1) }; }

  function challenge(S, today) {
    const w = weekStart(today), k = ((Math.round(diff('2026-01-03', w) / 7) % 4) + 4) % 4;
    const in7 = f => Array.from({ length: 7 }, (_, i) => add(w, i)).filter(d => d <= today && f(d)).length;
    const A = activeDays(S, today);
    return [{ k: 'good', n: 4, v: in7(d => goodDay(S, d)) }, { k: 'tasks', n: 7, v: S.tasks.filter(t => t.done && t.done >= w && t.done <= today).length },
      { k: 'spend', n: 5, v: in7(d => S.tx.some(t => t.d === d)) }, { k: 'show', n: 6, v: in7(d => A.has(d)) }][k];
  }

  function badges(S, today) {
    const fl = flame(S, today), T = S.tasks.filter(t => t.done).length, G = S.goals.filter(g => g.done).length, M = S.goals.reduce((s, g) => s + g.ms.filter(m => m.done).length, 0);
    let H = 0; for (const a of S.acts) if (!isWorship(a)) for (const d in S.log) if (hit(S, d, a)) H++;
    const best = Math.max(0, ...S.acts.filter(a => a.days === 7).map(a => streak(S, today, a).best));
    const good = Object.keys(S.log).filter(d => d <= today && goodDay(S, d)).length;
    const saved = [...new Set(S.tx.map(t => t.d.slice(0, 7)))].filter(k => k < today.slice(0, 7) && month(S, k).rate !== null && month(S, k).rate * 100 >= S.saveTarget).length;
    return [['first', '🌱', activeDays(S, today).size, 1], ['s3', '🔥', fl.best, 3], ['s7', '⚡', fl.best, 7], ['s30', '🏔️', fl.best, 30], ['s100', '💎', fl.best, 100], ['back', '🤝', fl.comeback ? 1 : 0, 1],
      ['good1', '☀️', good, 1], ['good20', '🌟', good, 20], ['one30', '🎯', best, 30], ['h100', '🏃', H, 100], ['h500', '🚀', H, 500], ['t10', '✅', T, 10], ['t50', '🧭', T, 50], ['ms', '🚩', M, 1], ['goal', '🏆', G, 1], ['save1', '🪙', saved, 1], ['save6', '🏦', saved, 6]]
      .map(([k, i, v, n]) => ({ k, i, v: Math.min(v, n), n, got: v >= n }));
  }

  function taskView(S, today) {
    const by = (a, b) => (a.p - b.p) || (a.due < b.due ? -1 : 1), open = S.tasks.filter(t => !t.done);
    return { over: open.filter(t => t.due && t.due < today).sort((a, b) => a.due < b.due ? -1 : 1), today: open.filter(t => t.due === today).sort(by), next: open.filter(t => t.due > today).sort((a, b) => a.due < b.due ? -1 : 1),
      none: open.filter(t => !t.due), done: S.tasks.filter(t => t.done).sort((a, b) => a.done < b.done ? 1 : -1) };
  }

  /* Backup files are untrusted input: rebuild every record from known fields. */
  function clean(x) {
    if (!x || typeof x !== 'object' || !Array.isArray(x.acts) || typeof x.log !== 'object') throw new Error('not a LifeOS backup');
    const B = blank(), str = (v, n = 300) => typeof v === 'string' ? v.slice(0, n) : '', num = (v, d = 0) => Number.isFinite(+v) && v !== null && v !== '' ? +v : d;
    const day = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && iso(parse(v)) === v ? v : '', arr = v => Array.isArray(v) ? v : [], pick = (v, L, d) => L.includes(v) ? v : d;
    let n = 0; const id = v => /^[\w-]{1,40}$/.test(v) && v !== '__proto__' ? v : 'i' + Date.now().toString(36) + n++;
    const S = { ...B, lang: pick(x.lang, ['en', 'ar'], 'en'), theme: pick(x.theme, ['auto', 'light', 'dark'], 'auto'), name: str(x.name, 40), saveTarget: num(x.saveTarget, 20), spiritPoints: !!x.spiritPoints, lastBackup: day(x.lastBackup), demo: !!x.demo };
    S.acts = arr(x.acts).map(a => ({ id: id(a.id), kind: pick(a.kind, ['pray', 'spirit', 'habit'], 'habit'), n: str(a.n, 60), a: str(a.a, 60), days: Math.min(7, Math.max(1, Math.round(num(a.days, 7)))), target: Math.max(.01, num(a.target, 1)), unit: str(a.unit, 20), start: day(a.start), off: !!a.off }));
    const ids = new Set(S.acts.map(a => a.id)); S.log = {};
    for (const d in x.log) if (day(d) && x.log[d] && typeof x.log[d] === 'object') { const r = {}; for (const k in x.log[d]) if (ids.has(k)) { const v = x.log[d][k]; if (v === 'E') r[k] = 'E'; else if (Number.isFinite(v) && v >= 0) r[k] = v; } if (Object.keys(r).length) S.log[d] = r; }
    S.notes = {}; for (const d in x.notes || {}) if (day(d) && str(x.notes[d], 5000)) S.notes[d] = str(x.notes[d], 5000);
    S.tasks = arr(x.tasks).map(t => ({ id: id(t.id), t: str(t.t), cat: pick(t.cat, LIFE, 'personal'), p: Math.min(3, Math.max(0, Math.round(num(t.p, 2)))), due: day(t.due), done: day(t.done) }));
    S.tx = arr(x.tx).filter(t => day(t.d) && num(t.amt) > 0).map(t => { const type = t.type === 'inc' ? 'inc' : 'exp'; return { id: id(t.id), d: t.d, type, cat: pick(t.cat, type === 'inc' ? INC : EXP, 'other'), amt: num(t.amt), note: str(t.note) }; });
    S.goals = arr(x.goals).map(g => ({ id: id(g.id), t: str(g.t), cat: pick(g.cat, LIFE, 'personal'), start: num(g.start), target: g.target === null || g.target === '' || g.target === undefined ? null : num(g.target, null), cur: num(g.cur), unit: str(g.unit, 20), from: day(g.from), by: day(g.by), done: day(g.done), ms: arr(g.ms).map(m => ({ t: str(m.t), done: day(m.done) })) }));
    S.accounts = arr(x.accounts).map(a => ({ id: id(a.id), n: str(a.n, 60), type: pick(a.type, ACC, 'other'), bal: num(a.bal), on: day(a.on) }));
    S.wins = arr(x.wins).filter(w => day(w.d)).map(w => ({ id: id(w.id), t: str(w.t), d: w.d }));
    S.budgets = {}; for (const k of EXP) if (num((x.budgets || {})[k]) > 0) S.budgets[k] = num(x.budgets[k]);
    return S;
  }

  /* ---------- sync ---------- */
  /* What goes to Drive. Language, theme and backup date belong to the device. */
  const shared = S => { const { lang, theme, lastBackup, demo, ...r } = clean(S); return r; };
  const same = (a, b) => canon(a) === canon(b);
  const canon = x => x === undefined ? 'undefined' : Array.isArray(x) ? '[' + x.map(canon).join() + ']' : x && typeof x === 'object' ? '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + canon(x[k])).join() + '}' : JSON.stringify(x);
  const byKey = (L, f) => { const m = new Map(), seen = {}; for (const x of L || []) { let k = f(x); seen[k] = (seen[k] || 0) + 1; if (seen[k] > 1) k += '\n' + seen[k]; m.set(k, x); } return m; };
  /* One value: whoever changed it since the common version wins. If both did, `both` decides (default: this device). */
  const one = (b, l, r, both) => same(l, r) || same(r, b) ? l : same(l, b) ? r : l === undefined ? r : r === undefined ? l : both ? both(l, r, b) : l;
  const objs = (b, l, r, both) => { const o = {}; for (const k of new Set([...Object.keys(l || {}), ...Object.keys(r || {})])) { const v = one((b || {})[k], (l || {})[k], (r || {})[k], both); if (v !== undefined) o[k] = v; } return o; };
  const list = (b, l, r, f) => { const B = byKey(b, f), L = byKey(l, f), R = byKey(r, f), out = [];
    for (const k of new Set([...L.keys(), ...R.keys()])) { const v = one(B.get(k), L.get(k), R.get(k), (x, y, z) => record(z, x, y)); if (v !== undefined) out.push(v); } return out; };
  const record = (b, l, r) => { const o = objs(b, l, r); if (l.ms && r.ms) o.ms = list((b || {}).ms, l.ms, r.ms, m => m.t); return o; };
  /* Three-way merge of shared data. An edit beats a deletion, and two notes on one day are both kept. */
  function merge(base, local, remote) {
    const id = x => x.id, b = base, l = local, r = remote, o = { v: 1 };
    for (const k of ['name', 'saveTarget', 'spiritPoints']) o[k] = one(b[k], l[k], r[k]);
    for (const k of ['acts', 'tasks', 'tx', 'goals', 'accounts', 'wins']) o[k] = list(b[k], l[k], r[k], id);
    o.budgets = objs(b.budgets, l.budgets, r.budgets);
    o.notes = objs(b.notes, l.notes, r.notes, (x, y) => x.includes(y) ? x : y.includes(x) ? y : x + '\n' + y);
    o.log = {}; for (const d of new Set([...Object.keys(l.log), ...Object.keys(r.log)])) o.log[d] = objs(b.log[d], l.log[d], r.log[d], (x, y) => typeof x === 'number' && typeof y === 'number' ? Math.max(x, y) : x);
    return shared(o);
  }
  /* Order of records does not matter when deciding whether something must be uploaded. */
  const sameData = (a, b) => { const f = x => { const o = { ...x }; for (const k in o) if (Array.isArray(o[k])) o[k] = o[k].map(canon).sort(); return o; }; return same(f(a), f(b)); };

  function demo(today, lang) {
    const S = blank(); let seed = 11; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    S.demo = true; S.lang = lang;
    const p = { fajr: .72, dhuhr: .9, asr: .88, maghrib: .95, isha: .9, azkarm: .7, azkare: .62, read: .78, move: .62, water: .82 };
    for (let i = 100; i >= 0; i--) {
      const d = add(today, -i), r = {}, up = .15 * (100 - i) / 100;
      for (const a of S.acts) { if (i === 0 && !['fajr', 'read', 'dhuhr'].includes(a.id)) continue; if (a.id === 'quran') { const v = [4, 4, 5, 2, 6, 0][Math.floor(R() * 6)]; if (v) r.quran = v; } else if (a.id === 'charity') { if (wday(d) === 6 && R() < .85) r.charity = 1; } else if (R() < p[a.id] + up) r[a.id] = 1; }
      S.log[d] = r;
    }
    const T = (t, cat, pr, due, done) => ({ id: 'd' + S.tasks.length, t, cat, p: pr, due: due === null ? '' : add(today, due), done: done === undefined ? '' : add(today, done) });
    const E = lang === 'ar', X = (e, a) => E ? a : e;
    [[X('Pay the electricity bill', 'دفع فاتورة الكهرباء'), 'finance', 1, 0], [X('Prepare the monthly report', 'إعداد التقرير الشهري'), 'career', 0, 0], [X('Call my mother', 'الاتصال بوالدتي'), 'family', 2, 0], [X('Renew car licence', 'تجديد رخصة السيارة'), 'personal', 1, -2], [X('Mock exam 1', 'الاختبار التجريبي 1'), 'career', 1, 4], [X('Annual blood tests', 'التحاليل السنوية'), 'health', 2, 9]].forEach(a => S.tasks.push(T(...a)));
    for (let i = 0; i < 26; i++) S.tasks.push(T([X('Weekly review', 'المراجعة الأسبوعية'), X('Meal plan', 'خطة الوجبات'), X('Finish course module', 'إنهاء وحدة الدورة'), X('Visit relatives', 'زيارة الأقارب')][i % 4] + ' ' + (26 - i), ['personal', 'health', 'learning', 'family'][i % 4], 1 + i % 3, -1 - i * 3, -1 - i * 3));
    let k = 0; const tx = (d, type, cat, amt) => { if (d <= today) S.tx.push({ id: 'x' + k++, d, type, cat, amt, note: 'DEMO' }); };
    for (let b = 11; b >= 0; b--) { const m = monthKey(today, b) + '-'; tx(m + '01', 'inc', 'salary', b > 5 ? 42000 : 46000); tx(m + '05', 'inc', 'returns', 3400); if (b % 3 === 1) tx(m + '12', 'inc', 'freelance', 7000);
      tx(m + '01', 'exp', 'housing', 12000); tx(m + '03', 'exp', 'debt', 5200); for (const q of ['04', '11', '18', '25']) tx(m + q, 'exp', 'groceries', 1100 + Math.round(R() * 70) * 10); tx(m + '06', 'exp', 'transport', 1500 + Math.round(R() * 40) * 10); tx(m + '09', 'exp', 'dining', 700 + Math.round(R() * 90) * 10); tx(m + '10', 'exp', 'utilities', 1000 + Math.round(R() * 70) * 10); tx(m + '12', 'exp', 'charity', 750); tx(m + '15', 'exp', b === 4 ? 'travel' : 'education', b === 4 ? 14500 : 900); }
    S.budgets = { housing: 12000, groceries: 6500, dining: 1200, transport: 1800, utilities: 1500, education: 1000, charity: 800, debt: 5200 };
    let gn = 0; const G = (t, cat, start, target, cur, unit, from, by, ms = []) => ({ id: 'g' + gn++, t, cat, start, target, cur, unit, from: add(today, from), by: add(today, by), done: '', ms });
    S.goals = [G(X('Lose 8 kg', 'خسارة 8 كجم'), 'health', 92, 84, 87.5, X('kg', 'كجم'), -90, 60), G(X('Emergency fund', 'صندوق الطوارئ'), 'finance', 40000, 150000, 96400, 'EGP', -200, 180), G(X('Finish the Quran', 'ختم القرآن'), 'spirit', 0, 604, 380, X('pages', 'صفحة'), -90, 60),
      G(X('Pass the PMP exam', 'اجتياز اختبار PMP'), 'career', 0, null, 0, '', -60, 60, [{ t: X('35 contact hours', '35 ساعة تدريب'), done: add(today, -45) }, { t: X('Submit application', 'تقديم الطلب'), done: add(today, -18) }, { t: X('Two mock exams', 'اختباران تجريبيان'), done: '' }, { t: X('Sit the exam', 'دخول الاختبار'), done: '' }]),
      { ...G(X('Declutter the home office', 'ترتيب مكتب المنزل'), 'personal', 0, null, 0, '', -80, -30), done: add(today, -34) }];
    S.accounts = [{ id: 'a1', n: X('Wallet', 'المحفظة'), type: 'cash', bal: 3200, on: today }, { id: 'a2', n: X('Current account', 'حساب جارٍ'), type: 'bank', bal: 38500, on: today }, { id: 'a3', n: X('Emergency fund', 'صندوق الطوارئ'), type: 'savings', bal: 96400, on: today }, { id: 'a4', n: X('3-year certificate', 'شهادة 3 سنوات'), type: 'cd', bal: 240000, on: today }];
    S.wins = [{ id: 'w1', t: X('Ran my first 5 km', 'ركضت أول 5 كم'), d: add(today, -21) }];
    return S;
  }
  return { iso, parse, add, diff, wday, weekStart, monthKey, LIFE, EXP, INC, ACC, LIQUID, blank, demo, clean, shared, merge, sameData, act, val, hit, credit, firstDay, lastDay, isWorship, pct, streak, activeDays, flame, goalPct, goodDay, daily, month, pointsByDay, level, challenge, badges, taskView };
})();
if (typeof module !== 'undefined') module.exports = Core;
