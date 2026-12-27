'use strict';
/* LifeOS interface. All data stays in this browser (localStorage). */
const C = Core, KEY = 'lifeos', $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const T = {
  en: { today: 'Today', plan: 'Plan', money: 'Money', goals: 'Goals', me: 'Progress', settings: 'Settings', hello: 'Hello', prayers: 'Prayers', worship: 'Quran, Azkar and good deeds', habits: 'Habits', tasks: 'Tasks', todayTasks: "Today's tasks", notes: "Today's note", notePh: 'One line about today. What went well?',
    streak: 'day streak', level: 'Level', points: 'points', toNext: 'points to next level', done: 'Done', save: 'Save', cancel: 'Cancel', del: 'Delete', edit: 'Edit', add: 'Add', close: 'Close', challenge: "This week's challenge", shield: 'Shield ready: one missed day will not break your streak.', shieldUsed: 'Shield used. It returns within a week.',
    ch_good: 'Have 4 good days (80% of your daily activities)', ch_tasks: 'Finish 7 tasks', ch_spend: 'Record money on 5 different days', ch_show: 'Open and record something on 6 days', prevDay: 'Previous day', nextDay: 'Next day', excused: 'Excused', holdHint: 'Tap to tick. Hold for "excused" (travel, illness, rest).', target: 'target', ofToday: 'of today', perWeek: 'x a week', thisWeek: 'this week',
    over: 'Overdue', next: 'Coming up', none: 'No date', recent: 'Finished', nothing: 'Nothing here yet.', newTask: 'New task', task: 'Task', area: 'Area', priority: 'Priority', due: 'Due date', prio: ['Critical', 'High', 'Medium', 'Low'], late: 'days late', inDays: 'in {n} days', tomorrow: 'tomorrow',
    income: 'Income', expense: 'Expense', expenses: 'Expenses', saved: 'Saved', amount: 'Amount (EGP)', category: 'Category', date: 'Date', note: 'Note (optional)', newTx: 'Income or expense', month6: 'Income and expenses, 6 months', byCat: 'Where the money went', cum: 'Savings built up, 12 months', rate: 'Savings rate, 12 months', latest: 'Latest records', budget: 'Monthly budgets', budgets: 'Budgets', accounts: 'Accounts', netWorth: 'Total', liquid: 'Cash and accounts', invest: 'Investments', newAcc: 'Account', accName: 'Name', type: 'Type', balance: 'Current balance (EGP)', left: 'left', overBy: 'over by', prevMonth: 'Previous month', nextMonth: 'Next month', saveRate: 'Savings rate', targetLine: 'target',
    newGoal: 'New goal', goal: 'Goal', startV: 'Start value', targetV: 'Target value', curV: 'Current value', unit: 'Unit', from: 'Start date', by: 'Target date', ms: 'Milestones (one per line)', msHint: 'Leave the target value empty to measure progress by milestones.', complete: 'Mark as completed', reopen: 'Reopen', update: 'Update', ahead: 'On track', behind: 'Needs attention', doneGoals: 'Completed goals', wins: 'Other wins', newWin: 'A win worth remembering', win: 'What did you achieve?',
    heat: 'Your last 16 weeks', less: 'less', more: 'more', trend: 'Consistency by week', weekday: 'Your week, by day', radar: 'Life balance, last 4 weeks', ptsWeek: 'Points per week', byHabit: 'Last 30 days, by activity', streaks: 'Streaks', badges: 'Badges', cur: 'now', best: 'best', days: 'days', weeks: 'weeks', radarHint: 'Share of tasks, habits and goal progress in each area.',
    lang: 'Language', theme: 'Appearance', auto: 'Automatic', light: 'Light', dark: 'Dark', name: 'Your name', manage: 'Habits and worship', newAct: 'New activity', nameEn: 'Name (English)', nameAr: 'Name (Arabic)', kind: 'Type', k_habit: 'Habit', k_pray: 'Prayer', k_spirit: 'Worship', timesW: 'Days per week', dailyT: 'Amount per day (1 = yes/no)', active: 'Active', paused: 'paused', saveT: 'Savings target (%)', spPts: 'Give points for worship', spHint: 'Off by default. Worship always counts for streaks and charts.',
    drive: 'Google Drive sync', drvHint: 'Keeps your phone and laptop the same through one file in your own Google Drive. The app can only see files it created.', drvConnect: 'Connect Google Drive', drvClient: 'Google client ID', drvSetup: 'First time? Create a free client ID (see the README) and give Google this exact address:', drvAcc: 'Connected', drvNow: 'Sync now', drvOff: 'Disconnect', drvOffQ: 'Stop syncing on this device? Your records stay here and in Drive.', drvDemo: 'Remove the sample data first.', drvPreview: 'Sync works only from the online address of the app, not from a file.', lastSync: 'Last sync',
    st_idle: 'Waiting to sync', st_busy: 'Syncing', st_ok: 'Synced', st_offline: 'Offline. Saved on this device.', st_signin: 'Tap to reconnect Google Drive. Your records are saved here.', st_error: 'Sync problem', bkDrive: 'Drive keeps your devices the same, so a deletion is copied too. A backup file is still worth saving now and then.', wipeDrive: 'Delete everything on this device and stop syncing? The copy in Google Drive stays.', restoreDrive: 'Replace the data on this device AND in Google Drive with this backup?',
    e_online: 'Open the app from its online address first.', e_client: 'This client ID is not right. It ends with .apps.googleusercontent.com', e_signin: 'Google sign-in did not finish. Please try again.', e_denied: 'Access was not given. Nothing was changed.', e_scope: 'Please tick the Google Drive box on the Google page, then try again.', e_quota: 'Your Google Drive is full.', e_api: 'Turn on the Google Drive API in Google Cloud, wait a minute, then try again.', e_forbidden: 'Google refused access. Disconnect, then connect again.', e_busy: 'Google Drive did not answer. The app will try again.', e_file: 'The LifeOS file in Drive is damaged. Nothing was overwritten. Restore an older version of it in Drive.', e_newer: 'The Drive file was written by a newer app version. Reload this page.',
    backup: 'Backup', export: 'Save backup file', import: 'Restore from file', bkHint: 'Your data is only on this device. Save a backup now and then, and use it to move to another phone or computer.', lastBk: 'Last backup', never: 'never', bkDue: 'Time for a backup. It takes two taps.', csv: 'Export money as CSV', remind: 'Daily reminder', remindHint: 'Adds a repeating event with an alert to your phone calendar.', time: 'Time', addCal: 'Create calendar reminder', demoOn: 'Try it with sample data', demoOff: 'Remove sample data and start', demoMsg: 'You are looking at sample data.', wipe: 'Delete all data', wipeQ: 'Delete everything on this device? This cannot be undone.', delQ: 'Delete this?', restoreQ: 'Replace the data on this device with this backup?', badFile: 'This file is not a LifeOS backup.', full: 'Could not save: browser storage is full or blocked. Save a backup file now.',
    welcome: 'Welcome to LifeOS', welcomeP: 'Tick one thing now to begin your streak. You can change the list in Settings.', perfect: 'Everything done today. Well done!', lvlUp: 'You reached level', badgeGot: 'New badge', excSet: 'Marked as excused', restored: 'Backup restored', install: 'To install: open the browser menu and choose "Add to Home Screen".', wk: 'week of',
    titles: ['Starter', 'Explorer', 'Builder', 'Steady', 'Focused', 'Strong', 'Leader', 'Master', 'Mentor', 'Legend'],
    cheer: { zero: ['One small action is enough to start.', 'Two minutes counts. Pick the easiest one.', 'Good to see you. What is the first tick?'], some: ['Good start. One more?', 'You are moving. Keep it light.', 'Nice. The next one is easier.'], most: ['Almost there.', 'A good day already. Finish strong.', 'Just a little left.'], all: ['A full day. Enjoy the rest of it.', 'All done. Be proud of today.'], back: ['Welcome back. Today is a fresh page.', 'Glad you are here. Begin with one thing.'] },
    b: { first: 'First step', s3: '3-day streak', s7: '7-day streak', s30: '30-day streak', s100: '100-day streak', back: 'Came back', good1: 'First good day', good20: '20 good days', one30: 'One activity, 30 days', h100: '100 habits', h500: '500 habits', t10: '10 tasks', t50: '50 tasks', ms: 'First milestone', goal: 'Goal reached', save1: 'Savings target met', save6: '6 months of saving' },
    c: { health: 'Health', family: 'Family', career: 'Career', finance: 'Finance', spirit: 'Spirituality', learning: 'Learning', personal: 'Personal', housing: 'Housing', groceries: 'Groceries', dining: 'Dining out', transport: 'Transport', utilities: 'Utilities', mobile: 'Mobile & internet', education: 'Education', clothing: 'Clothing', fun: 'Entertainment', travel: 'Travel', charity: 'Charity', debt: 'Installments & debt', other: 'Other', salary: 'Salary', bonus: 'Bonus', freelance: 'Freelance', returns: 'Investment returns', rental: 'Rental', gift: 'Gift', cash: 'Cash', bank: 'Current account', savings: 'Savings account', cd: 'Certificate', fund: 'Investment fund', stocks: 'Stocks', gold: 'Gold', property: 'Real estate' },
    u: { pages: 'pages' }, dw: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'] },
  ar: { today: 'اليوم', plan: 'المهام', money: 'المال', goals: 'الأهداف', me: 'تقدمي', settings: 'الإعدادات', hello: 'مرحباً', prayers: 'الصلوات', worship: 'القرآن والأذكار وأعمال الخير', habits: 'العادات', tasks: 'المهام', todayTasks: 'مهام اليوم', notes: 'ملاحظة اليوم', notePh: 'سطر عن يومك. ما الذي سار جيداً؟',
    streak: 'يوم متتالٍ', level: 'المستوى', points: 'نقطة', toNext: 'نقطة للمستوى التالي', done: 'تم', save: 'حفظ', cancel: 'إلغاء', del: 'حذف', edit: 'تعديل', add: 'إضافة', close: 'إغلاق', challenge: 'تحدي هذا الأسبوع', shield: 'الدرع جاهز: يوم فائت واحد لن يقطع تتابعك.', shieldUsed: 'استُخدم الدرع، ويعود خلال أسبوع.',
    ch_good: 'حقق 4 أيام جيدة (80% من أنشطتك اليومية)', ch_tasks: 'أنجز 7 مهام', ch_spend: 'سجّل المال في 5 أيام مختلفة', ch_show: 'سجّل أي شيء في 6 أيام', prevDay: 'اليوم السابق', nextDay: 'اليوم التالي', excused: 'معذور', holdHint: 'اضغط للتسجيل. اضغط مطولاً لتسجيل «معذور» (سفر أو مرض أو راحة).', target: 'الهدف', ofToday: 'من اليوم', perWeek: 'مرات أسبوعياً', thisWeek: 'هذا الأسبوع',
    over: 'متأخرة', next: 'القادمة', none: 'بلا تاريخ', recent: 'المنجزة', nothing: 'لا يوجد شيء بعد.', newTask: 'مهمة جديدة', task: 'المهمة', area: 'المجال', priority: 'الأولوية', due: 'تاريخ الاستحقاق', prio: ['حرجة', 'عالية', 'متوسطة', 'منخفضة'], late: 'يوم تأخير', inDays: 'بعد {n} يوم', tomorrow: 'غداً',
    income: 'دخل', expense: 'مصروف', expenses: 'المصروفات', saved: 'المدخر', amount: 'المبلغ (جنيه)', category: 'الفئة', date: 'التاريخ', note: 'ملاحظة (اختياري)', newTx: 'دخل أو مصروف', month6: 'الدخل والمصروفات، 6 أشهر', byCat: 'أين ذهب المال', cum: 'المدخرات المتراكمة، 12 شهراً', rate: 'معدل الادخار، 12 شهراً', latest: 'أحدث السجلات', budget: 'الميزانيات الشهرية', budgets: 'الميزانيات', accounts: 'الحسابات', netWorth: 'الإجمالي', liquid: 'النقد والحسابات', invest: 'الاستثمارات', newAcc: 'حساب', accName: 'الاسم', type: 'النوع', balance: 'الرصيد الحالي (جنيه)', left: 'متبقٍ', overBy: 'تجاوز بمقدار', prevMonth: 'الشهر السابق', nextMonth: 'الشهر التالي', saveRate: 'معدل الادخار', targetLine: 'الهدف',
    newGoal: 'هدف جديد', goal: 'الهدف', startV: 'القيمة الابتدائية', targetV: 'القيمة المستهدفة', curV: 'القيمة الحالية', unit: 'الوحدة', from: 'تاريخ البداية', by: 'التاريخ المستهدف', ms: 'المراحل (كل مرحلة في سطر)', msHint: 'اترك القيمة المستهدفة فارغة لقياس التقدم بالمراحل.', complete: 'تم تحقيق الهدف', reopen: 'إعادة فتح', update: 'تحديث', ahead: 'على المسار', behind: 'يحتاج اهتماماً', doneGoals: 'أهداف مكتملة', wins: 'إنجازات أخرى', newWin: 'إنجاز يستحق التذكر', win: 'ماذا أنجزت؟',
    heat: 'آخر 16 أسبوعاً', less: 'أقل', more: 'أكثر', trend: 'الالتزام حسب الأسبوع', weekday: 'أسبوعك حسب اليوم', radar: 'توازن الحياة، آخر 4 أسابيع', ptsWeek: 'النقاط أسبوعياً', byHabit: 'آخر 30 يوماً حسب النشاط', streaks: 'التتابع', badges: 'الأوسمة', cur: 'الآن', best: 'الأفضل', days: 'يوم', weeks: 'أسبوع', radarHint: 'نسبة المهام والعادات وتقدم الأهداف في كل مجال.',
    lang: 'اللغة', theme: 'المظهر', auto: 'تلقائي', light: 'فاتح', dark: 'داكن', name: 'اسمك', manage: 'العادات والعبادات', newAct: 'نشاط جديد', nameEn: 'الاسم (بالإنجليزية)', nameAr: 'الاسم (بالعربية)', kind: 'النوع', k_habit: 'عادة', k_pray: 'صلاة', k_spirit: 'عبادة', timesW: 'أيام في الأسبوع', dailyT: 'الكمية اليومية (1 = نعم/لا)', active: 'نشط', paused: 'متوقف', saveT: 'هدف الادخار (%)', spPts: 'منح نقاط للعبادات', spHint: 'متوقف افتراضياً. العبادات محسوبة دائماً في التتابع والرسوم.',
    drive: 'مزامنة Google Drive', drvHint: 'تُبقي هاتفك وحاسوبك متطابقين عبر ملف واحد في Google Drive الخاص بك. لا يرى التطبيق إلا الملفات التي أنشأها.', drvConnect: 'ربط Google Drive', drvClient: 'معرّف العميل من Google', drvSetup: 'أول مرة؟ أنشئ معرّف عميل مجانياً (راجع ملف README) وأعطِ Google هذا العنوان بالضبط:', drvAcc: 'متصل', drvNow: 'مزامنة الآن', drvOff: 'قطع الاتصال', drvOffQ: 'إيقاف المزامنة على هذا الجهاز؟ ستبقى سجلاتك هنا وفي Drive.', drvDemo: 'احذف البيانات التجريبية أولاً.', drvPreview: 'تعمل المزامنة من عنوان التطبيق على الإنترنت فقط، وليس من ملف.', lastSync: 'آخر مزامنة',
    st_idle: 'في انتظار المزامنة', st_busy: 'تجري المزامنة', st_ok: 'تمت المزامنة', st_offline: 'لا يوجد اتصال. تم الحفظ على هذا الجهاز.', st_signin: 'اضغط لإعادة الاتصال بـ Google Drive. سجلاتك محفوظة هنا.', st_error: 'مشكلة في المزامنة', bkDrive: 'تُبقي المزامنة أجهزتك متطابقة، لذلك يُنسخ الحذف أيضاً. ما زال من المفيد حفظ نسخة احتياطية من وقت لآخر.', wipeDrive: 'حذف كل شيء على هذا الجهاز وإيقاف المزامنة؟ ستبقى النسخة في Google Drive.', restoreDrive: 'استبدال بيانات هذا الجهاز وبيانات Google Drive بهذه النسخة؟',
    e_online: 'افتح التطبيق من عنوانه على الإنترنت أولاً.', e_client: 'معرّف العميل غير صحيح. ينتهي بـ .apps.googleusercontent.com', e_signin: 'لم يكتمل تسجيل الدخول. حاول مرة أخرى.', e_denied: 'لم يُمنح الإذن. لم يتغير شيء.', e_scope: 'حدد مربع Google Drive في صفحة Google ثم حاول مرة أخرى.', e_quota: 'مساحة Google Drive ممتلئة.', e_api: 'فعّل Google Drive API في Google Cloud وانتظر دقيقة ثم حاول مرة أخرى.', e_forbidden: 'رفضت Google الوصول. اقطع الاتصال ثم اربط من جديد.', e_busy: 'لم يستجب Google Drive. سيحاول التطبيق مرة أخرى.', e_file: 'ملف LifeOS في Drive تالف. لم يُستبدل شيء. استعد إصداراً أقدم منه في Drive.', e_newer: 'كُتب ملف Drive بإصدار أحدث من التطبيق. أعد تحميل الصفحة.',
    backup: 'النسخ الاحتياطي', export: 'حفظ نسخة احتياطية', import: 'استعادة من ملف', bkHint: 'بياناتك على هذا الجهاز فقط. احفظ نسخة من وقت لآخر، واستخدمها للنقل إلى هاتف أو كمبيوتر آخر.', lastBk: 'آخر نسخة', never: 'لا يوجد', bkDue: 'حان وقت النسخة الاحتياطية. ضغطتان فقط.', csv: 'تصدير المال CSV', remind: 'تذكير يومي', remindHint: 'يضيف حدثاً متكرراً بتنبيه إلى تقويم هاتفك.', time: 'الوقت', addCal: 'إنشاء تذكير في التقويم', demoOn: 'جرّبه ببيانات تجريبية', demoOff: 'احذف البيانات التجريبية وابدأ', demoMsg: 'أنت تشاهد بيانات تجريبية.', wipe: 'حذف كل البيانات', wipeQ: 'حذف كل شيء على هذا الجهاز؟ لا يمكن التراجع.', delQ: 'حذف هذا؟', restoreQ: 'استبدال بيانات هذا الجهاز بهذه النسخة؟', badFile: 'هذا الملف ليس نسخة LifeOS.', full: 'تعذر الحفظ: مساحة المتصفح ممتلئة أو محظورة. احفظ نسخة احتياطية الآن.',
    welcome: 'مرحباً بك في LifeOS', welcomeP: 'سجّل شيئاً واحداً الآن لتبدأ التتابع. يمكنك تغيير القائمة من الإعدادات.', perfect: 'أنجزت كل شيء اليوم. أحسنت!', lvlUp: 'وصلت إلى المستوى', badgeGot: 'وسام جديد', excSet: 'سُجل كمعذور', restored: 'تمت الاستعادة', install: 'للتثبيت: افتح قائمة المتصفح واختر «إضافة إلى الشاشة الرئيسية».', wk: 'أسبوع',
    titles: ['مبتدئ', 'مستكشف', 'بنّاء', 'ثابت', 'مركّز', 'قوي', 'قائد', 'متقن', 'ملهم', 'أسطورة'],
    cheer: { zero: ['خطوة صغيرة تكفي للبداية.', 'دقيقتان تكفيان. اختر الأسهل.', 'سعداء بعودتك. ما أول إنجاز؟'], some: ['بداية جيدة. واحدة أخرى؟', 'أنت تتقدم، بهدوء.', 'جميل. التالية أسهل.'], most: ['اقتربت كثيراً.', 'يوم جيد بالفعل. أكمله بقوة.', 'لم يتبق إلا القليل.'], all: ['يوم كامل. استمتع بباقيه.', 'أنجزت الكل. افخر بيومك.'], back: ['أهلاً بعودتك. اليوم صفحة جديدة.', 'سعداء بوجودك. ابدأ بشيء واحد.'] },
    b: { first: 'الخطوة الأولى', s3: '3 أيام متتالية', s7: '7 أيام متتالية', s30: '30 يوماً متتالياً', s100: '100 يوم متتالٍ', back: 'عدت من جديد', good1: 'أول يوم جيد', good20: '20 يوماً جيداً', one30: 'نشاط واحد 30 يوماً', h100: '100 عادة', h500: '500 عادة', t10: '10 مهام', t50: '50 مهمة', ms: 'أول مرحلة', goal: 'هدف محقق', save1: 'هدف الادخار', save6: '6 أشهر ادخار' },
    c: { health: 'الصحة', family: 'الأسرة', career: 'العمل', finance: 'المالية', spirit: 'الروحانيات', learning: 'التعلم', personal: 'شخصي', housing: 'السكن', groceries: 'البقالة', dining: 'المطاعم', transport: 'المواصلات', utilities: 'المرافق', mobile: 'الهاتف والإنترنت', education: 'التعليم', clothing: 'الملابس', fun: 'الترفيه', travel: 'السفر', charity: 'الصدقة', debt: 'الأقساط والديون', other: 'أخرى', salary: 'الراتب', bonus: 'مكافأة', freelance: 'عمل حر', returns: 'عوائد استثمار', rental: 'إيجار', gift: 'هدية', cash: 'نقدية', bank: 'حساب جارٍ', savings: 'حساب توفير', cd: 'شهادة ادخار', fund: 'صندوق استثمار', stocks: 'أسهم', gold: 'ذهب', property: 'عقارات' },
    u: { pages: 'صفحات' }, dw: ['سبت', 'أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'] },
};

let S, tab = 'today', day = C.iso(new Date()), lastNow = day, mBack = 0;
const now = () => C.iso(new Date());
function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); S = raw ? C.clean(JSON.parse(raw)) : null; } catch (e) { S = null; if (raw) { try { localStorage.setItem(KEY + '-damaged', raw); } catch (_) { } } }
  if (!S) { S = C.blank(); if ((navigator.language || '').startsWith('ar')) S.lang = 'ar'; }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { toast(t('full')); return false; } }
const t = k => T[S.lang][k] ?? k, cat = k => T[S.lang].c[k] || k, nm = a => (S.lang === 'ar' ? a.a || a.n : a.n || a.a) || '–';
const nf = (n, d = 0) => (+n).toLocaleString('en-US', { maximumFractionDigits: d }), pc = x => x === null ? '–' : Math.round(x * 100) + '%';
const dm = s => { const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; }, sd = s => { const [, m, d] = s.split('-'); return `${+d}/${+m}`; };
const mName = k => C.parse(k + '-01').toLocaleDateString(S.lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { month: 'short' });
const uid = () => 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const card = (h, body, cls = '') => `<section class="card ${cls}">${h ? `<h2>${h}</h2>` : ''}${body}</section>`;
const bar = (p, c) => `<div class="bar"><i style="width:${Math.round(Math.max(0, Math.min(1, p || 0)) * 100)}%${c ? `;--c:var(--${c})` : ''}"></i></div>`;
const empty = m => `<p class="mut">${m || t('nothing')}</p>`;
const xp = () => Object.values(C.pointsByDay(S, now())).reduce((a, b) => a + b, 0);

/* ---------- charts (inline SVG) ---------- */
const tp = s => `data-tip="${esc(s)}" tabindex="0" role="img" aria-label="${esc(s)}"`;
const legend = L => `<div class="lg">${L.map(([n, c]) => `<span><i style="background:var(--${c})"></i>${esc(n)}</span>`).join('')}</div>`;
function columns(labels, series, fmt, max, target) {
  const W = 360, H = 170, l = 40, b = 22, w = (W - l) / labels.length, top = max || nice(Math.max(1, ...series.flatMap(s => s.v.map(x => x || 0)))), y = v => H - b - (H - b - 10) * Math.min(1, v / top), bw = Math.min(26, (w - 6) / series.length - 2), step = Math.ceil(labels.length / 8);
  let o = [0, .5, 1].map(k => `<line x1="${l}" x2="${W}" y1="${y(top * k)}" y2="${y(top * k)}" stroke="var(--line)"/><text x="${l - 5}" y="${y(top * k) + 4}" text-anchor="end">${fmt(top * k, 1)}</text>`).join('');
  labels.forEach((lab, i) => {
    const x0 = l + w * i + (w - (bw + 2) * series.length + 2) / 2;
    series.forEach((s, j) => { const v = s.v[i]; if (v === null || v === undefined) return; const h = Math.max(v > 0 ? 2 : 0, H - b - y(Math.max(0, v))); o += `<path d="${round(x0 + j * (bw + 2), H - b - h, bw, h)}" fill="var(--${s.c})"/><rect x="${x0 + j * (bw + 2) - 1}" y="8" width="${bw + 2}" height="${H - b - 8}" fill="transparent" ${tp(`${lab}: ${s.n} ${fmt(v)}`)}/>`; });
    if (i % step === 0) o += `<text x="${l + w * i + w / 2}" y="${H - 5}" text-anchor="middle">${esc(lab)}</text>`;
  });
  if (target) o += `<line x1="${l}" x2="${W}" y1="${y(target)}" y2="${y(target)}" stroke="var(--ink)" stroke-dasharray="4 4"/><text class="v" x="${W}" y="8" text-anchor="end">- - ${esc(t('targetLine'))} ${fmt(target)}</text>`;
  return (series.length > 1 ? legend(series.map(s => [s.n, s.c])) : '') + `<svg class="ch" viewBox="0 0 ${W} ${H}">${o}</svg>`;
}
const nice = v => { const p = 10 ** Math.floor(Math.log10(v)); return [1, 2, 4, 5, 6, 8, 10].map(k => k * p).find(x => x >= v); };
const round = (x, y, w, h) => { const r = Math.min(4, w / 2, h); return `M${x} ${y + h}V${y + r}q0-${r} ${r}-${r}h${w - 2 * r}q${r} 0 ${r} ${r}V${y + h}z`; };
function area(labels, v, fmt, c) {
  const W = 360, H = 170, l = 44, b = 22, hi = nice(Math.max(1, ...v)), lo = Math.min(0, ...v) < 0 ? -nice(-Math.min(...v)) : 0, x = i => l + 8 + (W - l - 16) * i / Math.max(1, v.length - 1), y = q => H - b - (H - b - 10) * (q - lo) / (hi - lo);
  const P = v.map((q, i) => `${x(i)},${y(q)}`).join(' ');
  return `<svg class="ch" viewBox="0 0 ${W} ${H}">${[lo, (hi + lo) / 2, hi].map(k => `<line x1="${l}" x2="${W}" y1="${y(k)}" y2="${y(k)}" stroke="var(--line)"/><text x="${l - 5}" y="${y(k) + 4}" text-anchor="end">${fmt(k, 1)}</text>`).join('')}<polygon points="${x(0)},${y(0)} ${P} ${x(v.length - 1)},${y(0)}" fill="var(--${c})" opacity=".16"/><polyline points="${P}" fill="none" stroke="var(--${c})" stroke-width="2.5" stroke-linejoin="round"/>${v.map((q, i) => `<circle cx="${x(i)}" cy="${y(q)}" r="3.5" fill="var(--${c})"/><rect x="${x(i) - 12}" y="8" width="24" height="${H - b - 8}" fill="transparent" ${tp(`${labels[i]}: ${fmt(q)}`)}/>${i % 2 === 0 ? `<text x="${x(i)}" y="${H - 5}" text-anchor="middle">${esc(labels[i])}</text>` : ''}`).join('')}</svg>`;
}
const hbars = (rows, c) => rows.map(([n, v, txt, full, bad]) => `<div style="margin-top:10px"><div style="display:flex;justify-content:space-between;gap:10px;font-size:14px"><span>${esc(n)}</span><b${bad ? ' style="color:var(--bad)"' : ''}>${esc(txt)}</b></div>${bar(full ? v / full : 0, bad ? 'bad' : c)}</div>`).join('');
function radar(labels, v) {
  const W = 360, H = 270, cx = 180, cy = 138, R = 92, n = labels.length, p = (i, r) => { const a = -Math.PI / 2 + 2 * Math.PI * i / n; return [cx + R * r * Math.cos(a), cy + R * r * Math.sin(a)]; }, ring = r => labels.map((_, i) => p(i, r).join()).join(' ');
  return `<svg class="ch" viewBox="0 0 ${W} ${H}">${[.25, .5, .75, 1].map(r => `<polygon points="${ring(r)}" fill="none" stroke="var(--line)"/>`).join('')}<polygon points="${v.map((q, i) => p(i, q).join()).join(' ')}" fill="var(--s1)" fill-opacity=".2" stroke="var(--s1)" stroke-width="2.5"/>${labels.map((s, i) => { const [x, y] = p(i, v[i]), [a, b] = p(i, 1.2); return `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--s1)" ${tp(`${s}: ${pc(v[i])}`)}/><text class="v" x="${a}" y="${b}" text-anchor="${Math.abs(a - cx) < 12 ? 'middle' : a > cx ? 'start' : 'end'}">${esc(s)}<tspan x="${a}" dy="13" fill="var(--mut)">${pc(v[i])}</tspan></text>`; }).join('')}</svg>`;
}
function heat(today) {
  const w0 = C.add(C.weekStart(today), -7 * 15), s = 19; let o = '';
  for (let w = 0; w < 16; w++) for (let k = 0; k < 7; k++) {
    const d = C.add(w0, w * 7 + k); if (d > today) continue;
    const L = S.acts.filter(a => a.days === 7 && C.firstDay(S, a) && C.firstDay(S, a) <= d && C.lastDay(S, a) >= d && C.val(S, d, a) !== 'E'), r = L.length ? L.reduce((q, a) => q + C.credit(S, d, a), 0) / L.length : 0;
    o += `<rect x="${40 + w * s}" y="${16 + k * s}" width="${s - 3}" height="${s - 3}" rx="4" fill="var(--h${r >= .999 ? 4 : r >= .8 ? 3 : r >= .5 ? 2 : r > 0 ? 1 : 0})" ${tp(`${dm(d)}: ${pc(r)}`)}/>`;
  }
  for (let w = 0; w < 16; w += 4) o += `<text x="${40 + w * s}" y="10">${sd(C.add(w0, w * 7))}</text>`;
  [0, 2, 4, 6].forEach(k => o += `<text x="34" y="${28 + k * s}" text-anchor="end">${t('dw')[k]}</text>`);
  return `<svg class="ch" viewBox="0 0 346 150">${o}</svg><div class="lg" style="margin:8px 0 0;align-items:center;gap:5px"><span>${t('less')}</span>${[0, 1, 2, 3, 4].map(k => `<i style="background:var(--h${k});width:14px;height:14px;margin:0"></i>`).join('')}<span>${t('more')}</span></div>`;
}
function ring(p, txt, sub) {
  const r = 44, c = 2 * Math.PI * r;
  return `<svg width="112" height="112" viewBox="0 0 112 112" role="img" aria-label="${esc(txt + ' ' + sub)}"><circle cx="56" cy="56" r="${r}" fill="none" stroke="var(--soft)" stroke-width="11"/><circle cx="56" cy="56" r="${r}" fill="none" stroke="var(--fire)" stroke-width="11" stroke-linecap="round" stroke-dasharray="${c * Math.min(1, p)} ${c}" transform="rotate(-90 56 56)" ${p ? '' : 'opacity="0"'}/><text x="56" y="57" text-anchor="middle" font-size="24" font-weight="700" fill="var(--ink)">${txt}</text><text x="56" y="74" text-anchor="middle" font-size="11" fill="var(--mut)">${esc(sub)}</text></svg>`;
}

/* ---------- views ---------- */
function progressOf(d) {
  const L = C.daily(S).filter(a => C.val(S, d, a) !== 'E'), T_ = S.tasks.filter(x => x.done === d || (!x.done && x.due && x.due === d));
  const n = L.length + T_.length; return n ? (L.reduce((s, a) => s + C.credit(S, d, a), 0) + T_.filter(x => x.done).length) / n : 0;
}
function actRow(a) {
  const v = C.val(S, day, a), on = C.hit(S, day, a), st = C.streak(S, now(), a), c = a.kind === 'habit' ? 'hab' : 'spi';
  let sub = '';
  if (a.days < 7) { const w = C.weekStart(day); let n = 0; for (let k = 0; k < 7; k++) if (C.hit(S, C.add(w, k), a)) n++; sub = `${n}/${a.days} ${t('thisWeek')}`; }
  if (st.cur > 1) sub += `${sub ? ' · ' : ''}🔥 ${st.cur} ${t(st.weekly ? 'weeks' : 'days')}`;
  if (a.target > 1) return `<div class="row ${on ? 'on' : v === 'E' ? 'ex' : ''}" style="--c:var(--${c})"><span class="g">${esc(nm(a))}<small>${t('target')} ${nf(a.target, 2)} ${esc(T[S.lang].u[a.unit] || a.unit)}${sub ? ' · ' + sub : ''}</small></span><span class="step"><button data-act="dec" data-id="${a.id}" aria-label="−">−</button><b style="color:var(--${on ? c : 'ink'})">${v === 'E' ? 'E' : nf(v || 0, 2)}</b><button data-act="inc" data-id="${a.id}" aria-label="+">+</button></span></div>`;
  return `<button class="row ${on ? 'on' : v === 'E' ? 'ex' : ''}" style="--c:var(--${c})" data-act="tick" data-hold="1" data-id="${a.id}" aria-pressed="${on}"><span class="g">${esc(nm(a))}${sub ? `<small>${sub}</small>` : ''}</span><span class="tick">${v === 'E' ? 'E' : '✓'}</span></button>`;
}
function dueText(x) { const n = C.diff(now(), x.due); return !x.due ? '' : n < 0 ? `<span style="color:var(--bad)">${-n} ${t('late')}</span>` : n === 0 ? t('today') : n === 1 ? t('tomorrow') : `${dm(x.due)} · ${t('inDays').replace('{n}', n)}`; }
const taskRow = x => `<div class="row ${x.done ? 'on' : ''}"><button class="tick" style="--c:var(--task)" data-act="task" data-id="${x.id}" aria-pressed="${!!x.done}" aria-label="${esc(t('done') + ': ' + x.t)}">✓</button><button class="g" style="text-align:start;min-height:44px" data-act="edtask" data-id="${x.id}">${esc(x.t)}<small>${[x.done ? dm(x.done) : dueText(x), esc(cat(x.cat)), x.p < 2 && !x.done ? `<b>${t('prio')[x.p]}</b>` : ''].filter(Boolean).join(' · ')}</small></button></div>`;

const V = {
  today() {
    const n = now(), p = progressOf(day), f = C.flame(S, n), L = C.level(xp()), act = S.acts.filter(a => !a.off), ch = C.challenge(S, n), tv = C.taskView(S, n);
    const away = !C.activeDays(S, n).has(n) && !C.activeDays(S, n).has(C.add(n, -1)) && C.activeDays(S, n).size > 0, set = t('cheer')[p >= .999 ? 'all' : p >= .6 ? 'most' : p > 0 ? 'some' : away ? 'back' : 'zero'];
    const isNew = !C.activeDays(S, n).size, tasks = day === n ? [...tv.over, ...tv.today, ...S.tasks.filter(x => x.done === n)] : S.tasks.filter(x => x.done === day || x.due === day), pr = act.filter(a => a.kind === 'pray');
    const bk = !S.demo && C.activeDays(S, n).size >= 7 && (!S.lastBackup || C.diff(S.lastBackup, n) >= 14) && Date.now() - Sync.last > 14 * 864e5;
    return (S.demo ? card('', `<div class="hero"><span class="t">${t('demoMsg')}</span><button class="btn" data-act="demooff">${t('demoOff')}</button></div>`, 'wide') : '') +
      (isNew ? card(t('welcome'), `<p>${t('welcomeP')}</p><div class="btns"><button class="btn" data-act="demoon">${t('demoOn')}</button><button class="btn s" data-act="settings">${t('settings')}</button></div><p class="mut">${t('install')}</p>`, 'wide') : '') +
      (bk ? card('', `<div class="hero"><span class="t">${t('bkDue')}</span><button class="btn" data-act="export">${t('export')}</button></div>`, 'wide') : '') +
      card('', `<div class="hero">${ring(p, pc(p), t('ofToday'))}<div class="t"><strong>${esc(set[C.parse(day).getDate() % set.length])}</strong><p class="mut" style="margin:6px 0 0">${f.cur > 0 ? (f.shield ? '🛡️ ' + t('shield') : t('shieldUsed')) : ''}</p></div></div>
        <div class="stats"><div class="stat"><b>🔥 ${f.cur}</b><span>${t('streak')}</span></div><div class="stat"><b>⭐ ${L.l}</b><span>${t('level')} · ${t('titles')[Math.min(9, L.l - 1)]}</span></div><div class="stat"><b>${nf(xp())}</b><span>${t('points')}</span></div></div>`) +
      card(`${t('challenge')}<small>${Math.min(ch.v, ch.n)} / ${ch.n}</small>`, `<div>${t('ch_' + ch.k)} ${ch.v >= ch.n ? '🏅' : ''}</div>${bar(ch.v / ch.n, 'fire')}`, 'chal') +
      `<div class="wide" style="display:flex;align-items:center;justify-content:space-between"><button class="icon" data-act="day" data-n="-1" aria-label="${t('prevDay')}">${S.lang === 'ar' ? '▶' : '◀'}</button><b>${day === n ? t('today') + ' · ' : ''}${dm(day)}</b><button class="icon" data-act="day" data-n="1" aria-label="${t('nextDay')}" ${day >= n ? 'disabled style="opacity:.25"' : ''}>${S.lang === 'ar' ? '◀' : '▶'}</button></div>` +
      (pr.length ? card(`${t('prayers')}<small>${pr.filter(a => C.hit(S, day, a)).length} / ${pr.length}</small>`, `<div class="dots">${pr.map(a => { const v = C.val(S, day, a), on = C.hit(S, day, a); return `<button class="pray ${on ? 'on' : v === 'E' ? 'ex' : ''}" data-act="tick" data-hold="1" data-id="${a.id}" aria-pressed="${on}"><span class="tick">${v === 'E' ? 'E' : '✓'}</span>${esc(nm(a))}</button>`; }).join('')}</div>`) : '') +
      card(t('worship'), act.filter(a => a.kind === 'spirit').map(actRow).join('') || empty()) +
      card(`${t('habits')}<button class="link" data-act="newact">+ ${t('add')}</button>`, (act.filter(a => a.kind === 'habit').map(actRow).join('') || empty()) + `<p class="mut" style="margin:8px 0 0">${t('holdHint')}</p>`) +
      card(`${t('todayTasks')}<button class="link" data-act="newtask">+ ${t('add')}</button>`, tasks.map(taskRow).join('') || empty()) +
      card(t('notes'), `<textarea id="note" rows="3" aria-label="${t('notes')}" placeholder="${t('notePh')}">${esc(S.notes[day] || '')}</textarea>`);
  },
  plan() {
    const v = C.taskView(S, now()), sec = (h, L, m = 50) => L.length ? card(`${h}<small>${L.length}</small>`, L.slice(0, m).map(taskRow).join('')) : '';
    const w = Array.from({ length: 8 }, (_, i) => C.add(C.weekStart(now()), -7 * (7 - i)));
    return (sec(t('over'), v.over) + sec(t('today'), v.today) + sec(t('next'), v.next) + sec(t('none'), v.none) || card(t('tasks'), empty() + `<div class="btns"><button class="btn" data-act="newtask">${t('newTask')}</button></div>`)) +
      sec(t('recent'), v.done, 15) + (v.done.length ? card(`${t('recent')}, 8 ${t('weeks')}`, columns(w.map(sd), [{ n: t('tasks'), c: 'task', v: w.map(a => v.done.filter(x => x.done >= a && x.done <= C.add(a, 6)).length) }], x => nf(x, 1))) : '');
  },
  money() {
    const n = now(), key = C.monthKey(n, mBack), m = C.month(S, key), k6 = [5, 4, 3, 2, 1, 0].map(b => C.monthKey(n, b)), k12 = Array.from({ length: 12 }, (_, i) => C.monthKey(n, 11 - i)), M12 = k12.map(k => C.month(S, k));
    const short = x => Math.abs(x) >= 1000 ? nf(x / 1000, 1) + 'k' : nf(x), cats = Object.entries(m.cat).sort((a, b) => b[1] - a[1]), top = cats.length ? cats[0][1] : 1; let s = 0; const cum = M12.map(x => s += x.net), sum = L => S.accounts.filter(a => C.LIQUID.includes(a.type) === L).reduce((q, a) => q + a.bal, 0);
    const list = S.tx.filter(x => x.d.startsWith(key)).sort((a, b) => a.d < b.d ? 1 : -1), bud = C.EXP.filter(c => S.budgets[c]);
    return card(`<button class="icon" data-act="mon" data-n="1" aria-label="${t('prevMonth')}">${S.lang === 'ar' ? '▶' : '◀'}</button>${key.slice(5)}/${key.slice(0, 4)}<button class="icon" data-act="mon" data-n="-1" aria-label="${t('nextMonth')}" ${mBack ? '' : 'disabled style="opacity:.25"'}>${S.lang === 'ar' ? '◀' : '▶'}</button>`,
      `<div class="stats" style="margin-top:0"><div class="stat"><b>${nf(m.inc)}</b><span>${t('income')}</span></div><div class="stat"><b>${nf(m.exp)}</b><span>${t('expenses')}</span></div><div class="stat"><b style="color:var(--${m.net < 0 ? 'bad' : 'good'})">${nf(m.net)}</b><span>${t('saved')} ${pc(m.rate)}</span></div></div><div class="btns"><button class="btn" data-act="newtx">+ ${t('newTx')}</button></div>`) +
      card(t('byCat'), cats.length ? hbars(cats.slice(0, 8).map(([c, v]) => [cat(c), v, nf(v), top]), 'fin') : empty()) +
      card(`${t('budget')}<button class="link" data-act="budgets">${t('edit')}</button>`, bud.length ? hbars(bud.map(c => { const v = m.cat[c] || 0, r = S.budgets[c] - v; return [cat(c), v, r >= 0 ? `${nf(r)} ${t('left')}` : `${t('overBy')} ${nf(-r)}`, S.budgets[c], r < 0]; }), 'fin') : empty()) +
      (S.tx.length ? card(t('month6'), columns(k6.map(mName), [{ n: t('income'), c: 's1', v: k6.map(k => C.month(S, k).inc) }, { n: t('expenses'), c: 's2', v: k6.map(k => C.month(S, k).exp) }], short)) +
        card(t('cum'), area(k12.map(mName), cum, short, 'fin')) + card(t('rate'), columns(k12.map(mName), [{ n: t('saveRate'), c: 'fin', v: M12.map(x => x.rate === null ? null : Math.max(0, x.rate)) }], pc, 1, S.saveTarget / 100)) : '') +
      card(`${t('accounts')}<button class="link" data-act="newacc">+ ${t('add')}</button>`, S.accounts.length ? `<div class="stats" style="margin:0 0 8px"><div class="stat"><b>${nf(sum(true))}</b><span>${t('liquid')}</span></div><div class="stat"><b>${nf(sum(false))}</b><span>${t('invest')}</span></div><div class="stat"><b>${nf(sum(true) + sum(false))}</b><span>${t('netWorth')}</span></div></div>` + S.accounts.map(a => `<button class="row" data-act="edacc" data-id="${a.id}"><span class="g">${esc(a.n)}<small>${cat(a.type)}${a.on ? ' · ' + dm(a.on) : ''}</small></span><b>${nf(a.bal)}</b></button>`).join('') : empty()) +
      card(t('latest'), list.slice(0, 40).map(x => `<button class="row" data-act="edtx" data-id="${x.id}"><span class="g">${cat(x.cat)}<small>${dm(x.d)}${x.note ? ' · ' + esc(x.note) : ''}</small></span><b style="color:var(--${x.type === 'inc' ? 'good' : 'ink'})">${x.type === 'inc' ? '+' : '−'}${nf(x.amt, 2)}</b></button>`).join('') || empty());
  },
  goals() {
    const n = now(), open = S.goals.filter(g => !g.done), done = S.goals.filter(g => g.done);
    const one = g => { const p = C.goalPct(g), e = g.from && g.by && g.by > g.from ? Math.max(0, Math.min(1, C.diff(g.from, n) / C.diff(g.from, g.by))) : null, ok = e === null || p >= e - .1;
      return card(`${esc(g.t)}<button class="link" data-act="edgoal" data-id="${g.id}">${t('edit')}</button>`, `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="font-size:24px">${pc(p)}</b><span class="pill">${cat(g.cat)}</span><span class="pill ${ok ? '' : 'bad'}">${ok ? '● ' + t('ahead') : '▲ ' + t('behind')}</span>${g.by ? `<span class="mut">${t('by')} ${dm(g.by)}</span>` : ''}</div>${bar(p, 'goal')}` +
        (g.target !== null ? `<p class="mut">${nf(g.cur, 2)} / ${nf(g.target, 2)} ${esc(g.unit)}</p>` : '') + g.ms.map((m, i) => `<button class="row ${m.done ? 'on' : ''}" style="--c:var(--goal)" data-act="ms" data-id="${g.id}" data-n="${i}" aria-pressed="${!!m.done}"><span class="g">${esc(m.t)}${m.done ? `<small>${dm(m.done)}</small>` : ''}</span><span class="tick">✓</span></button>`).join('') +
        `<div class="btns">${g.target !== null ? `<button class="btn s" data-act="upgoal" data-id="${g.id}">${t('update')}</button>` : ''}<button class="btn" data-act="donegoal" data-id="${g.id}">🏆 ${t('complete')}</button></div>`); };
    return (open.map(one).join('') || card(t('goals'), empty())) + card('', `<button class="btn" data-act="newgoal">+ ${t('newGoal')}</button>`) +
      (done.length ? card(t('doneGoals'), done.map(g => `<div class="row"><span class="g">🏆 ${esc(g.t)}<small>${cat(g.cat)} · ${dm(g.done)}</small></span><button class="link" data-act="reopen" data-id="${g.id}">${t('reopen')}</button></div>`).join('')) : '') +
      card(`${t('wins')}<button class="link" data-act="newwin">+ ${t('add')}</button>`, S.wins.slice().sort((a, b) => a.d < b.d ? 1 : -1).map(w => `<button class="row" data-act="edwin" data-id="${w.id}"><span class="g">🌟 ${esc(w.t)}<small>${dm(w.d)}</small></span></button>`).join('') || empty());
  },
  me() {
    const n = now(), L = C.level(xp()), P = C.pointsByDay(S, n), B = C.badges(S, n), w = Array.from({ length: 12 }, (_, i) => C.add(C.weekStart(n), -7 * (11 - i))), wk = f => w.map(a => C.pct(S, n, f, a, C.add(a, 6)));
    const dayAvg = Array.from({ length: 7 }, (_, k) => { let s = 0, c = 0; for (let i = 1; i <= 84; i++) { const d = C.add(n, -i); if (C.wday(d) !== k) continue; const p = C.pct(S, n, a => a.days === 7, d, d); if (p !== null) { s += p; c++; } } return c ? s / c : null; });
    const from = C.add(n, -27), areaPct = c => { const x = [], tk = S.tasks.filter(q => q.cat === c && ((q.done && q.done >= from) || (!q.done && q.due && q.due >= from && q.due <= n))); if (tk.length) x.push(tk.filter(q => q.done).length / tk.length); const g = S.goals.filter(q => q.cat === c && (!q.done || q.done >= from)); if (g.length) x.push(g.reduce((s, q) => s + C.goalPct(q), 0) / g.length);
      const h = c === 'spirit' ? C.isWorship : c === 'health' ? a => a.kind === 'habit' : null; if (h) { const p = C.pct(S, n, h, from, n); if (p !== null) x.push(p); } if (c === 'finance') { const m = C.month(S, C.monthKey(n)).rate; if (m !== null && S.saveTarget) x.push(Math.max(0, Math.min(1, m * 100 / S.saveTarget))); } return x.length ? x.reduce((a, b) => a + b) / x.length : 0; };
    const acts = S.acts.filter(a => !a.off && C.firstDay(S, a)).map(a => ({ a, p: C.pct(S, n, x => x === a, C.add(n, -29), n), s: C.streak(S, n, a) })), best = B.filter(b => b.got).length;
    return card(`${t('level')} ${L.l} · ${t('titles')[Math.min(9, L.l - 1)]}<small>${nf(xp())} ${t('points')}</small>`, bar((xp() - L.from) / (L.to - L.from), 'fire') + `<p class="mut">${nf(L.to - xp())} ${t('toNext')}</p>`) +
      card(t('heat'), heat(n)) + card(t('trend'), columns(w.map(sd), [{ n: t('habits'), c: 's1', v: wk(a => !C.isWorship(a)) }, { n: cat('spirit'), c: 'spi', v: wk(C.isWorship) }], pc, 1)) +
      card(t('weekday'), columns(t('dw'), [{ n: t('done'), c: 'h3', v: dayAvg }], pc, 1)) + card(t('radar'), radar(C.LIFE.map(cat), C.LIFE.map(areaPct)) + `<p class="mut">${t('radarHint')}</p>`) +
      card(t('ptsWeek'), columns(w.map(sd), [{ n: t('points'), c: 'fire', v: w.map(a => { let s = 0; for (let k = 0; k < 7; k++) s += P[C.add(a, k)] || 0; return s; }) }], x => nf(x))) +
      card(t('byHabit'), acts.length ? acts.filter(x => x.p !== null).sort((x, y) => y.p - x.p).map(x => hbars([[nm(x.a), x.p, pc(x.p), 1]], x.a.kind === 'habit' ? 'hab' : 'spi')).join('') : empty()) +
      card(t('streaks'), acts.slice().sort((x, y) => y.s.cur * (y.s.weekly ? 7 : 1) - x.s.cur * (x.s.weekly ? 7 : 1)).map(x => `<div class="row"><span class="g">${esc(nm(x.a))}</span><span>🔥 <b>${x.s.cur}</b> <span class="mut">/ ${t('best')} ${x.s.best} ${t(x.s.weekly ? 'weeks' : 'days')}</span></span></div>`).join('') || empty()) +
      card(`${t('badges')}<small>${best} / ${B.length}</small>`, `<div class="badges">${B.map(b => `<div class="badge ${b.got ? 'got' : ''}"><b>${b.i}</b>${T[S.lang].b[b.k]}${b.got ? '' : `<div>${nf(b.v)} / ${b.n}</div>`}</div>`).join('')}</div>`, 'wide');
  },
  settings() {
    const seg = (k, L) => `<div class="seg">${L.map(([v, n]) => `<button data-act="set" data-k="${k}" data-v="${v}" aria-pressed="${S[k] === v}">${n}</button>`).join('')}</div>`;
    return card(t('lang'), seg('lang', [['en', 'English'], ['ar', 'العربية']])) + card(t('theme'), seg('theme', [['auto', t('auto')], ['light', t('light')], ['dark', t('dark')]])) +
      card(`${t('manage')}<button class="link" data-act="newact">+ ${t('add')}</button>`, S.acts.map(a => `<button class="row" data-act="edact" data-id="${a.id}"><span class="g">${esc(nm(a))}<small>${t('k_' + a.kind)} · ${a.days} ${t('perWeek')}${a.off ? ' · ' + t('paused') : ''}</small></span><span class="mut">${t('edit')}</span></button>`).join('')) +
      driveCard() +
      card(t('settings'), `<label>${t('name')}<input id="s_name" maxlength="40" value="${esc(S.name)}"></label><label>${t('saveT')}<input id="s_save" type="number" inputmode="numeric" min="0" max="100" value="${S.saveTarget}"></label><label class="chk"><input type="checkbox" id="s_sp" ${S.spiritPoints ? 'checked' : ''}>${t('spPts')}</label><p class="mut" style="margin:0">${t('spHint')}</p>`) +
      card(t('remind'), `<p class="mut" style="margin:0">${t('remindHint')}</p><label>${t('time')}<input type="time" id="s_time" value="21:00"></label><div class="btns"><button class="btn" data-act="ics">${t('addCal')}</button></div>`) +
      card(`${t('backup')}<small>${t('lastBk')}: ${S.lastBackup ? dm(S.lastBackup) : t('never')}</small>`, `<p class="mut" style="margin:0">${t(Sync.on() ? 'bkDrive' : 'bkHint')}</p><div class="btns"><button class="btn" data-act="export">${t('export')}</button><button class="btn s" data-act="import">${t('import')}</button><button class="btn s" data-act="csv">${t('csv')}</button></div><input type="file" id="file" accept=".json,application/json" hidden><div class="btns"><button class="btn d" data-act="wipe">${t('wipe')}</button></div>`) + `<p class="mut wide">${t('install')}</p>`;
  },
};
const ICON = { today: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M9 14l2 2 4-4"/>', plan: '<path d="M4 6h2m4 0h10M4 12h2m4 0h10M4 18h2m4 0h10"/>', money: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M15 15h3"/>', goals: '<path d="M6 21V4h11l-2 4 2 4H6"/>', me: '<path d="M4 20V10m6 10V4m6 16v-7m5 7H2"/>' };

function render(top) {
  document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.dataset.theme = S.theme === 'auto' ? (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light') : S.theme;
  $('#hi').textContent = tab === 'today' ? (S.name ? `${t('hello')}, ${S.name}` : 'LifeOS') : t(tab);
  $('#day').textContent = `${new Date().toLocaleDateString(S.lang === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'long' })} ${dm(now())}`;
  const st = tab === 'settings'; $('#gear').textContent = st ? '✕' : '⚙'; $('#gear').setAttribute('aria-label', st ? t('close') : t('settings')); $('#gear').dataset.act = st ? 'tab' : 'settings'; $('#gear').dataset.v = 'today';
  $('#fab').hidden = !['plan', 'money', 'goals'].includes(tab); $('#fab').setAttribute('aria-label', t('add'));
  $('#tabs').innerHTML = Object.keys(ICON).map(k => `<button data-act="tab" data-v="${k}" ${tab === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${t(k)}</button>`).join('');
  $('#view').innerHTML = V[tab](); $('#tip').hidden = true; syncStatus();
  if (top) scrollTo(0, 0);
}
/* ---------- Google Drive ---------- */
const syncText = () => Sync.status === 'error' ? t(Sync.error) : t('st_' + Sync.status);
const syncTime = () => { if (!Sync.last) return t('never'); const d = new Date(Sync.last); return `${dm(C.iso(d))} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
function driveCard() {
  let b;
  if (!Sync.usable) b = `<p class="mut">${t('drvPreview')}</p>`;
  else if (S.demo) b = `<p class="mut">${t('drvDemo')}</p>`;
  else if (Sync.on()) b = `<div class="row"><span class="g">${t('drvAcc')}<small><bdi id="drvmail">${esc(Sync.email)}</bdi></small></span></div><p class="mut" id="drvst" style="margin:0">${esc(syncText())}</p><div class="btns"><button class="btn" data-act="sync">${t('drvNow')}</button><button class="btn d" data-act="drvoff">${t('drvOff')}</button></div>`;
  else b = `${Sync.builtIn ? '' : `<label>${t('drvClient')}<input id="s_client" dir="ltr" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="….apps.googleusercontent.com" value="${esc(Sync.clientId())}"></label><p class="mut" style="margin-bottom:0">${t('drvSetup')}<br><b dir="ltr" style="overflow-wrap:anywhere;user-select:all">${esc(Sync.redirect())}</b></p>`}<div class="btns"><button class="btn" data-act="drvon">${t('drvConnect')}</button></div>`;
  return card(`${t('drive')}${Sync.on() ? `<small id="drvlast">${t('lastSync')}: ${syncTime()}</small>` : ''}`, `<p class="mut" style="margin:0">${t('drvHint')}</p>${b}`);
}
function syncStatus() {
  const b = $('#sync'), s = Sync.status; b.hidden = !Sync.on() || S.demo; b.dataset.s = s; b.textContent = { busy: '↻', ok: '✓', offline: '⏸', signin: '!', error: '!' }[s] || '↻';
  b.setAttribute('aria-label', `${t('drive')}: ${syncText()}`); b.title = syncText();
  if ($('#drvst')) { $('#drvst').textContent = syncText(); $('#drvmail').textContent = Sync.email; $('#drvlast').textContent = `${t('lastSync')}: ${syncTime()}`; }
}
/* New data arrived while the user may be typing: keep their text and redraw when they finish. */
let stale = false;
function refresh() { if ($('#dlg').open || document.activeElement?.matches('#view input,#view textarea,#view select')) stale = true; else { stale = false; const y = scrollY; render(); scrollTo(0, y); } }
document.addEventListener('focusout', () => setTimeout(() => stale && refresh(), 50));

/* Run a change, save it, then celebrate anything it unlocked. */
function change(fn, quiet) {
  const n = now(), b0 = new Set(C.badges(S, n).filter(b => b.got).map(b => b.k)), l0 = C.level(xp()).l, p0 = progressOf(n);
  const focus = document.activeElement?.dataset, sel = focus?.act && !document.activeElement.closest('dialog') ? `#view [data-act="${focus.act}"]${focus.id ? `[data-id="${focus.id}"]` : ''}${focus.n ? `[data-n="${focus.n}"]` : ''}` : '';
  fn(); save(); render(); Sync.soon(); if (sel) $(sel)?.focus({ preventScroll: true });
  if (quiet) return;
  const l1 = C.level(xp()).l, nb = C.badges(S, n).filter(b => b.got && !b0.has(b.k));
  if (nb.length) { toast(`${nb[0].i} ${t('badgeGot')}: ${T[S.lang].b[nb[0].k]}`); confetti(); } else if (l1 > l0) { toast(`⭐ ${t('lvlUp')} ${l1}: ${t('titles')[Math.min(9, l1 - 1)]}`); confetti(); } else if (p0 < .999 && progressOf(n) >= .999) { toast('🎉 ' + t('perfect')); confetti(); }
}
let tt; function toast(m) { const e = $('#toast'); e.textContent = m; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => e.hidden = true, 3500); }
function confetti() { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; for (let i = 0; i < 60; i++) { const e = document.createElement('i'); e.className = 'conf'; e.style.cssText = `left:${Math.random() * 100}vw;background:${['#f47230', '#257de0', '#00b894', '#f2a600', '#6a4ce2'][i % 5]};animation-duration:${1.6 + Math.random() * 1.6}s;animation-delay:${Math.random() * .4}s`; document.body.append(e); setTimeout(() => e.remove(), 3800); } }

/* ---------- forms ---------- */
const F = { text: (k, l, v = '', x = '') => `<label>${l}<input name="${k}" value="${esc(v)}" maxlength="120" ${x}></label>`, num: (k, l, v = '', x = '') => `<label>${l}<input name="${k}" type="number" step="any" inputmode="decimal" value="${esc(v ?? '')}" ${x}></label>`, date: (k, l, v = '', x = '') => `<label>${l}<input name="${k}" type="date" value="${esc(v)}" ${x}></label>`, sel: (k, l, O, v) => `<label>${l}<select name="${k}">${O.map(([a, b]) => `<option value="${a}" ${String(a) === String(v) ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></label>`, two: (...a) => `<div class="two">${a.join('')}</div>` };
const cats = L => L.map(c => [c, cat(c)]);
let onSubmit, onDelete;
function form(title, body, submit, del) { onSubmit = submit; onDelete = del; $('#dlg').innerHTML = `<form method="dialog"><h2>${title}</h2>${body}<div class="btns"><button class="btn" value="ok">${t('save')}</button><button type="button" class="btn s" data-act="close">${t('cancel')}</button>${del ? `<button type="button" class="btn d" data-act="dodel">${t('del')}</button>` : ''}</div></form>`; $('#dlg').showModal(); }
$('#dlg').addEventListener('submit', e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); $('#dlg').close(); change(() => onSubmit(d)); });
const put = (L, x) => { const i = L.findIndex(y => y.id === x.id); if (i < 0) L.push(x); else L[i] = x; }, rm = (k, id) => () => { S[k] = S[k].filter(x => x.id !== id); };
const forms = {
  task(x) { const q = x || { t: '', cat: 'personal', p: 2, due: now(), done: '' }; form(x ? t('edit') : t('newTask'), F.text('t', t('task'), q.t, 'required') + F.two(F.sel('p', t('priority'), t('prio').map((a, i) => [i, a]), q.p), F.date('due', t('due'), q.due)) + F.sel('cat', t('area'), cats(C.LIFE), q.cat), d => put(S.tasks, { ...q, id: q.id || uid(), t: d.t.trim(), cat: d.cat, p: +d.p, due: d.due }), x && rm('tasks', x.id)); },
  tx(x, type) { const q = x || { type: type || 'exp', d: now(), cat: '', amt: '', note: '' }, inc = q.type === 'inc'; form(inc ? t('income') : t('expense'), (x ? '' : `<div class="seg"><button type="button" data-act="txtype" data-v="exp" aria-pressed="${!inc}">${t('expense')}</button><button type="button" data-act="txtype" data-v="inc" aria-pressed="${inc}">${t('income')}</button></div>`) + F.num('amt', t('amount'), q.amt, 'required min="0.01" autofocus') + F.two(F.sel('cat', t('category'), cats(inc ? C.INC : C.EXP), q.cat), F.date('d', t('date'), q.d, 'required')) + F.text('note', t('note'), q.note), d => put(S.tx, { id: q.id || uid(), type: q.type, d: d.d, cat: d.cat, amt: +d.amt, note: d.note.trim() }), x && rm('tx', x.id)); },
  goal(x) { const q = x || { t: '', cat: 'personal', start: 0, target: null, cur: 0, unit: '', from: now(), by: '', done: '', ms: [] }; form(x ? t('edit') : t('newGoal'), F.text('t', t('goal'), q.t, 'required') + F.sel('cat', t('area'), cats(C.LIFE), q.cat) + F.two(F.date('from', t('from'), q.from), F.date('by', t('by'), q.by)) + F.two(F.num('start', t('startV'), q.start), F.num('target', t('targetV'), q.target)) + F.two(F.num('cur', t('curV'), q.cur), F.text('unit', t('unit'), q.unit)) + `<label>${t('ms')}<textarea name="ms" rows="4">${esc(q.ms.map(m => m.t).join('\n'))}</textarea></label><p class="mut">${t('msHint')}</p>`,
    d => put(S.goals, { ...q, id: q.id || uid(), t: d.t.trim(), cat: d.cat, from: d.from, by: d.by, start: +d.start || 0, target: d.target === '' ? null : +d.target, cur: d.cur === '' ? +d.start || 0 : +d.cur, unit: d.unit.trim(), ms: d.ms.split('\n').map(s => s.trim()).filter(Boolean).map(s => q.ms.find(m => m.t === s) || { t: s, done: '' }) }), x && rm('goals', x.id)); },
  up(g) { const id = g.id; form(esc(g.t), F.num('cur', `${t('curV')} (${esc(g.unit) || nf(g.target, 2)})`, g.cur, 'required autofocus'), d => { const x = S.goals.find(q => q.id === id); if (x) x.cur = +d.cur; }); },
  acc(x) { const q = x || { n: '', type: 'bank', bal: '' }; form(t('newAcc'), F.text('n', t('accName'), q.n, 'required') + F.two(F.sel('type', t('type'), cats(C.ACC), q.type), F.num('bal', t('balance'), q.bal, 'required')), d => put(S.accounts, { id: q.id || uid(), n: d.n.trim(), type: d.type, bal: +d.bal, on: now() }), x && rm('accounts', x.id)); },
  win(x) { const q = x || { t: '', d: now() }; form(t('newWin'), F.text('t', t('win'), q.t, 'required') + F.date('d', t('date'), q.d, `required max="${now()}"`), d => put(S.wins, { id: q.id || uid(), t: d.t.trim(), d: d.d }), x && rm('wins', x.id)); },
  act(x) { const q = x || { kind: 'habit', n: '', a: '', days: 7, target: 1, unit: '', start: now(), off: false }; form(x ? t('edit') : t('newAct'), F.two(F.text('n', t('nameEn'), q.n), F.text('a', t('nameAr'), q.a)) + F.two(F.sel('kind', t('kind'), [['habit', t('k_habit')], ['spirit', t('k_spirit')], ['pray', t('k_pray')]], q.kind), F.sel('days', t('timesW'), [1, 2, 3, 4, 5, 6, 7].map(n => [n, n]), q.days)) + F.two(F.num('target', t('dailyT'), q.target, 'min="0.01"'), F.text('unit', t('unit'), q.unit)) + `<label class="chk"><input type="checkbox" name="on" ${q.off ? '' : 'checked'}>${t('active')}</label>`,
    d => { if (!d.n.trim() && !d.a.trim()) return; put(S.acts, { ...q, id: q.id || uid(), n: d.n.trim(), a: d.a.trim(), kind: d.kind, days: +d.days, target: +d.target > 0 ? +d.target : 1, unit: d.unit.trim(), off: !d.on }); }, x && (() => { S.acts = S.acts.filter(a => a.id !== x.id); for (const k in S.log) { delete S.log[k][x.id]; if (!Object.keys(S.log[k]).length) delete S.log[k]; } })); },
  budgets() { form(t('budgets'), C.EXP.map(c => F.num(c, cat(c), S.budgets[c] ?? '', 'min="0"')).join(''), d => { S.budgets = {}; C.EXP.forEach(c => { if (+d[c] > 0) S.budgets[c] = +d[c]; }); }); },
};
function setLog(id, v) { const r = S.log[day] || (S.log[day] = {}); if (v === null || v === 0) delete r[id]; else r[id] = v; if (!Object.keys(r).length) delete S.log[day]; }
function file(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
const byId = (L, e) => L.find(x => x.id === e.dataset.id);
const A = {
  tab: e => { tab = e.dataset.v; day = now(); mBack = 0; render(true); }, settings: () => { tab = 'settings'; render(true); }, close: () => $('#dlg').close(), dodel: () => { if (confirm(t('delQ'))) { $('#dlg').close(); change(onDelete, true); } },
  add: () => tab === 'money' ? forms.tx() : tab === 'goals' ? forms.goal() : forms.task(),
  day: e => { const d = C.add(day, +e.dataset.n); if (d <= now()) { day = d; render(); } }, mon: e => { mBack = Math.max(0, mBack + +e.dataset.n); render(); },
  tick: e => { const a = byId(S.acts, e); change(() => setLog(a.id, C.val(S, day, a) ? null : a.target)); }, inc: e => { const a = byId(S.acts, e), v = C.val(S, day, a); change(() => setLog(a.id, (typeof v === 'number' ? v : 0) + 1)); }, dec: e => { const a = byId(S.acts, e), v = C.val(S, day, a); change(() => setLog(a.id, v === 'E' ? null : Math.max(0, (v || 0) - 1) || null)); },
  task: e => { const x = byId(S.tasks, e); change(() => { x.done = x.done ? '' : day; }); }, edtask: e => forms.task(byId(S.tasks, e)), newtask: () => forms.task(), newtx: () => forms.tx(), edtx: e => forms.tx(byId(S.tx, e)), txtype: e => forms_tx(e.dataset.v),
  newacc: () => forms.acc(), edacc: e => forms.acc(byId(S.accounts, e)), budgets: () => forms.budgets(), newgoal: () => forms.goal(), edgoal: e => forms.goal(byId(S.goals, e)), upgoal: e => forms.up(byId(S.goals, e)), donegoal: e => { const g = byId(S.goals, e); change(() => { g.done = now(); }); confetti(); }, reopen: e => change(() => { byId(S.goals, e).done = ''; }),
  ms: e => { const m = byId(S.goals, e).ms[+e.dataset.n]; change(() => { m.done = m.done ? '' : now(); }); }, newwin: () => forms.win(), edwin: e => forms.win(byId(S.wins, e)), newact: () => forms.act(), edact: e => forms.act(byId(S.acts, e)),
  set: e => change(() => { S[e.dataset.k] = e.dataset.v; }, true), demoon: () => change(() => { Sync.forget(); S = C.demo(now(), S.lang); }, true), demooff: () => change(() => { Sync.forget(); S = { ...C.blank(), lang: S.lang, theme: S.theme }; }, true),
  sync: () => { if (Sync.status === 'error' || tab !== 'settings') toast(syncText()); Sync.tap(); }, drvon: () => { Sync.signIn($('#s_client')?.value.trim()); if (Sync.status === 'error') toast(syncText()); }, drvoff: () => { if (confirm(t('drvOffQ'))) { Sync.off(); render(); } },
  wipe: () => { if (confirm(t(Sync.on() ? 'wipeDrive' : 'wipeQ'))) change(() => { if (Sync.on()) Sync.off(); S = { ...C.blank(), lang: S.lang, theme: S.theme }; tab = 'today'; }, true); },
  export: () => { S.lastBackup = now(); file(`LifeOS-backup-${now()}.json`, JSON.stringify(S), 'application/json'); save(); render(); }, import: () => $('#file').click(),
  csv: () => { const q = s => '"' + String(s).replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""') + '"'; file(`LifeOS-money-${now()}.csv`, '\ufeffDate,Type,Category,Amount,Note\r\n' + S.tx.slice().sort((a, b) => a.d < b.d ? -1 : 1).map(x => [dm(x.d), x.type === 'inc' ? 'Income' : 'Expense', q(T.en.c[x.cat]), x.amt, q(x.note)].join()).join('\r\n'), 'text/csv'); },
  ics: () => { const [h, m] = ($('#s_time').value || '21:00').split(':'), d = now().replace(/-/g, ''); file('LifeOS-reminder.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LifeOS//EN', 'BEGIN:VEVENT', `UID:${uid()}@lifeos`, `DTSTAMP:${d}T000000Z`, `DTSTART:${d}T${h}${m}00`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY', 'SUMMARY:LifeOS ✓', `DESCRIPTION:${location.protocol === 'file:' ? 'LifeOS' : location.href.split('#')[0]}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:LifeOS', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'), 'text/calendar'); },
};
function forms_tx(type) { const f = $('#dlg form'), amt = f.amt.value, d = f.d.value, note = f.note.value; $('#dlg').close(); forms.tx(null, type); const g = $('#dlg form'); g.amt.value = amt; g.d.value = d; g.note.value = note; }

/* ---------- events ---------- */
let held = false, hold;
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; if (held) { held = false; return; } A[b.dataset.act]?.(b); });
document.addEventListener('pointerdown', e => { held = false; const b = e.target.closest('[data-hold]'); if (!b) return; hold = setTimeout(() => { held = true; change(() => setLog(b.dataset.id, C.val(S, day, byId(S.acts, b)) === 'E' ? null : 'E'), true); toast(t('excSet')); }, 550); });
['pointerup', 'pointercancel', 'pointerleave', 'scroll'].forEach(n => document.addEventListener(n, () => clearTimeout(hold), true));
document.addEventListener('pointerup', () => setTimeout(() => { held = false; }, 60));
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-hold]')) e.preventDefault(); });
document.addEventListener('change', e => {
  const x = e.target;
  if (x.id === 'note') change(() => { const v = x.value.trim(); if (v) S.notes[day] = v; else delete S.notes[day]; }, true);
  if (x.id === 's_name') change(() => { S.name = x.value.trim(); }, true);
  if (x.id === 's_save') change(() => { S.saveTarget = Math.max(0, Math.min(100, +x.value || 0)); }, true);
  if (x.id === 's_sp') change(() => { S.spiritPoints = x.checked; }, true);
  if (x.id === 'file' && x.files[0]) x.files[0].text().then(s => { const n = C.clean(JSON.parse(s)); if (confirm(t(Sync.on() ? 'restoreDrive' : 'restoreQ'))) { change(() => { S = n; }, true); toast(t('restored')); } }).catch(() => toast(t('badFile'))).finally(() => { x.value = ''; });
});
const tip = e => { const b = e.target.closest?.('[data-tip]'), q = $('#tip'); if (!b) { q.hidden = true; return; } q.textContent = b.dataset.tip; q.hidden = false; const r = b.getBoundingClientRect(), w = q.offsetWidth; q.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; q.style.top = Math.max(8, r.top - q.offsetHeight - 6) + 'px'; };
['pointerover', 'pointerdown', 'focusin'].forEach(n => document.addEventListener(n, tip)); addEventListener('scroll', () => { $('#tip').hidden = true; }, true);
addEventListener('storage', e => { if (e.key === KEY) { load(); refresh(); } });          // another tab changed the data
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => render());
document.addEventListener('visibilitychange', () => { if (!document.hidden && now() !== lastNow) { if (day === lastNow) day = now(); lastNow = now(); render(); } });

load(); render();
const back = Sync.start({ get: () => S, paused: () => S.demo, status: syncStatus,
  put: d => { const o = S; S = { ...C.clean(d), lang: o.lang, theme: o.theme, lastBackup: o.lastBackup }; if (!save()) { S = o; return false; } refresh(); return true; } });
if (back) { tab = 'settings'; render(true); if (Sync.status === 'error') toast(syncText()); }
navigator.storage?.persist?.().catch(() => 0);
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => 0);
