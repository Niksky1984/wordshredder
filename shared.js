/* Word Shredder: code shared by the son's app (index.html), Dad's desk (admin.html) and the parent remote (parent.html).
   ONE copy: change it here and every page gets it. Loaded before each page's own script (<script src="shared.js">).
   It may only use page things (CFG, LOG, STATE, clock(), render()…) inside functions, never while loading. */

/* =========================================================
   Shared by the app and the admin page: rules, schedule and reward maths.
   Both must calculate exactly the same way.
   Needs globals: CFG (rules), LOG (sessions), peakLearned(), peakVerbs() and clock().
   ========================================================= */
const DATA_REPO = 'wordshredder-data';                    // private repo: rules.json (signed by Dad) + log/
const DEFAULT_LEVEL_NAMES = ['Rental Boots', 'Bunny Slope Tourist', 'Falls Off the Lift', 'Hot Chocolate Enthusiast', 'Accidentally Went Down a Blue',
  'Carves Occasionally', 'Knows What Wax Is', 'Red Run Regular', 'Chairlift Philosopher', 'Powder Hound',
  'Black Diamond, Allegedly', 'Off-Piste Menace', 'Avalanche Whisperer', "Santa's Snowboard Instructor", 'Legend of the Lodge'];
const LEVELS = DEFAULT_LEVEL_NAMES.length;               // 15
const CFG_DEFAULT = {
  v: 0,                   // version: goes up every time Dad saves
  name: 'Dobrynia',
  slots: [{ from: '07:00', to: '12:00' }, { from: '12:00', to: '17:00' }, { from: '17:00', to: '21:30' }],
  minutes: 10,            // session length
  minCorrect: 15,         // correct answers needed for a session to count
  target: 5,              // correct tests to learn an item
  missPenalty: 3,         // points lost on a miss
  perLevel: 10,           // learned items per level (10 × 15 levels fits the 200-word list)
  verbMinutes: 5,         // length of an irregular-verb practice (its own button, its own score)
  exam: { on: true, questions: 20, minutes: 8, pass: 80, minLearned: 10 },   // weekly "Black Run"
  fixMinutes: 5,          // "Fix my mistakes" practice length
  verbActive: 6,          // verbs in rotation at a time in verb practice, in order
  time: { choose: 9, type: 10, perChar: 1.6, order: 8, perWord: 2.5, hear: 6 },   // seconds
  rewards: [
    { id: 'r-week', title: 'Perfect week', text: 'Reward: set by Dad', rule: { type: 'perfect_week' } },
    { id: 'r-extra', title: 'Extra mile', text: 'Reward: set by Dad', rule: { type: 'extra', n: 3 } },
    { id: 'r-words', title: 'Every 30 words learned', text: 'Reward: set by Dad', rule: { type: 'words', n: 30 } },
  ],
  paid: {},               // rewardKey -> time Dad tapped "Payment done"
  coinOk: {},             // rewardKey -> coins Dad approved (rewards set to "needs my approval")
  coinNo: {},             // rewardKey -> time Dad declined the coins
  bank: [],               // coins Dad added (+) or took (−) by hand: {id, at, amount, note}
  wd: {},                 // withdrawal requests Dad decided: id -> {ok, at, amount}
  shop: [],               // what coins can buy: {id, name, price, icon}
  spots: [],              // spot checks Dad started: {id, at, by}
  spot: { auto: 0, hours: 2, questions: 5, pass: 80, seed: '' },   // auto = random spot checks per week
  tasks: [],              // assignments: {id, title, ids, due (YYYY-MM-DD), coins, at}
  game: { on: true, price: 500, perSession: 1 },   // snowboard mini-game: lift tickets per counted session, or bought with coins
  wrapped: 'auto',        // year-end recap: 'auto' (15 Dec – 15 Jan), 'on', 'off'
  penalties: [],          // fines: {id, title, text, amount, rule: {type}, approve, anim, since}
  fines: [],              // fines Dad gave by hand: {id, pid, at, amount, note}
  penOk: {},              // key -> amount Dad confirmed (rules set to "needs my approval")
  penNo: {},              // key -> time Dad forgave it
  floor: -20000,          // the balance never goes below this
  tiers: { baby: { unlock: 1, pct: 30 }, boy: { unlock: 5, pct: 45 }, pro: { unlock: 15, pct: 70 } },   // difficulty tiers: unlock level, % of each reward's coins
  excused: {},            // days Dad excused (illness, travel): 'YYYY-MM-DD' -> note. Never breaks a streak or a perfect week.
  events: [],             // seasonal events: {id, name, icon, from, to (YYYY-MM-DD), mult, weather}
  rates: [],              // weekly interest history: {from, pct} (0 = off)
  weather: null,          // snow settings; null = WEATHER_DEFAULT
  speak: true,            // speaking test (Chrome speech recognition)
  adaptive: true,         // each word's timer shrinks as he answers it fast
  hardMult: 1.5,          // Hard mode: coins × this for sessions played in Hard mode
  chores: [],             // 📋 small tasks from Mom / Dad: {id, title, coins, by, at}
  choreOk: {},            // his 'done' claims decided by a parent: requestId -> {ok, at, coins, title, by}
  alert: { on: false, every: 7, delay: 0 },
  // 📱 phone control (Shredder Guard as Device Owner): mode off / study (apps that follow the rules pause until English is done) / lock;
  // night lock; free time until a moment; per app: always / rules / off; protections
  notify: { on: false, topic: '', server: 'https://ntfy.sh', ev: { done: true, missed: true, quit: true, chore: true, speak: true, ask: true, punish: true, request: true, cheat: true, guard: true } },   // 🔔 alerts on Mom's / Dad's phones (ntfy app)
  ask: { on: true, mins: [15, 30, 60], cool: 15, wait: 180, price: 0 },   // ⏰ he asks Mom / Dad for phone time: one at a time; after a No he waits `cool` min; no answer in `wait` min = expired
  askOk: {},              // ask id -> {ok, min, coins, by, at}
  msgs: [],               // 💬 messages to him (pop up on his phone, with a GIF/MP4 from the Studio animation set): last 20
  talk: { on: true, coins: 300 },    // 🎤 speaking challenge: coins when Mom or Dad approve
  speakOk: {},            // recording id -> {ok, at, coins, by}
  keys: [],               // 🔑 parent remotes allowed to sign rules: {id, name, pub, at} (only the master key changes this list)
  control: { mode: 'off', night: { on: false, from: '23:10', to: '06:10', all: true }, freeUntil: 0, apps: {}, earn: { on: false, rate: 3, cap: 120, base: 0 }, protect: { reset: true, safe: true, unknown: true, appsCtl: true, time: true, users: true, debug: false, accounts: false, hide: false } },   // 🚨 strict alerts: his alert video every N minutes while a session window is open and not done (in the app and by Shredder Guard)
  needNet: true,          // sessions start only online, after checking the phone's clock against the internet
};
const RULE_TYPES = {
  daily: { label: 'Perfect day: every session of the day', n: false },
  session: { label: 'Every session that counts', n: false },
  vsession: { label: 'Every finished verb practice', n: false },
  perfect_week: { label: 'Perfect week: every session, all 7 days', n: false },
  extra: { label: 'Extra sessions in one week', n: 'How many extra sessions' },
  words: { label: 'Every N items learned', n: 'N items' },
  verbs: { label: 'Every N irregular verbs learned', n: 'N verbs' },
  streak: { label: 'Perfect days in a row', n: 'How many days' },
  exam: { label: 'Weekly Black Run exam passed', n: false },
  exam_top: { label: 'Black Run with 95% or more', n: false },
  badge: { label: 'Every new badge', n: false },
  spot: { label: 'Spot check passed', n: false },
  manual: { label: 'Special: I give it by hand', n: false },
};
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
const norm = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const ymd = (d = clock()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hm = s => { const [h, m] = String(s).split(':').map(Number); return h * 60 + (m || 0); };
const nowMin = (d = clock()) => d.getHours() * 60 + d.getMinutes();
const addDays = (d, n) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return ymd(x); };
/* ---------- schedule ---------- */
const slotName = s => { const m = hm(s.from); return m < 12 * 60 ? 'Morning' : m < 17 * 60 ? 'Day' : 'Evening'; };
const slotIcon = s => { const m = hm(s.from); return m < 12 * 60 ? '☀️' : m < 17 * 60 ? '🏂' : '🌙'; };
const sessOn = d => LOG.filter(x => x.day === d && x.ok && !x.kind);   // verb practice and 'fix my mistakes' never fill a word slot
// How many sessions were scheduled on a day. Past days keep the number that applied then, even if Dad changed the schedule later.
const slotsOn = d => { const rec = LOG.find(x => x.day === d && x.slots && !x.kind); return d < ymd() && rec ? rec.slots : CFG.slots.length; };
// status of every slot on a given day: done / open (now) / later / missed
const excused = d => !!CFG.excused?.[d];
/* 🗂 session plan (2.16): CFG.plan = {on, from, tasks: [[task id…] per slot]}. From plan.from a session = 📚 the words drill + its tasks, all done inside
   that session's time window (a task counts in the window it was started in). Word Shredder writes a {kind: 'slot', slot} marker into the log when all are done:
   Shredder Guard counts only the marker; here a slot also counts when its tasks are all done (the robot). Tasks: verbs · story · speak · odd (a run of 10). */
const PLAN_TASKS = ['verbs', 'story', 'speak', 'odd'];
const PLAN_DEF = [['verbs'], ['story', 'odd'], ['speak']];
const planOn = (C = CFG, d = ymd()) => !!(C?.plan?.on && (!C.plan.from || d >= C.plan.from));
const planTasks = (C, i) => ['words', ...[...new Set((C.plan?.tasks || PLAN_DEF)[i] || [])].filter(k => PLAN_TASKS.includes(k) && (k !== 'speak' || C.talk?.on !== false) && (k !== 'odd' || C.odd?.on !== false))];
function planTaskState(d, i, k) {                            // 'done' · 'part' (started, not finished) · 'todo'. Uses CFG / LOG
  const sl = CFG.slots?.[i]; if (!sl) return 'todo';
  const a = hm(sl.from), b = hm(sl.to), inW = x => { if (x.day !== d || !x.start) return false; const t = new Date(x.start), m = t.getHours() * 60 + t.getMinutes(); return m >= a && m <= b; };
  if (k === 'words') return LOG.some(x => x.day === d && x.ok && !x.kind && x.slot === i) ? 'done' : LOG.some(x => !x.kind && inW(x)) ? 'part' : 'todo';
  const L = LOG.filter(x => x.kind === k && inW(x));
  if (k === 'odd') { const n = L.reduce((t, x) => t + (x.n || 0), 0); return n >= 10 ? 'done' : n ? 'part' : 'todo'; }
  if (k === 'speak') return L.length ? 'done' : 'todo';
  return L.some(x => x.ok && !x.quit) ? 'done' : L.length ? 'part' : 'todo';
}
const planSlotDone = (d, i) => planTasks(CFG, i).every(k => planTaskState(d, i, k) === 'done');
const planMarked = (d, i) => LOG.some(x => x.kind === 'slot' && x.day === d && x.slot === i);
function dayStatus(d = ymd(), now = clock()) {
  const today = ymd(now), ex = excused(d), done = planOn(CFG, d) ? new Set(Array.from({ length: slotsOn(d) }, (_, i) => i).filter(i => planMarked(d, i) || planSlotDone(d, i)))
    : new Set(sessOn(d).filter(x => x.slot >= 0).map(x => x.slot));
  return Array.from({ length: slotsOn(d) }, (_, i) => {
    if (done.has(i)) return 'done';
    if (ex) return 'excused';
    if (d < today) return 'missed';
    if (d > today) return 'later';
    const s = CFG.slots[i], m = nowMin(now);
    return !s ? 'missed' : m < hm(s.from) ? 'later' : m <= hm(s.to) ? 'open' : 'missed';
  });
}
const openSlot = (now = clock()) => dayStatus(ymd(now), now).indexOf('open');
const extrasOn = d => sessOn(d).filter(x => x.slot < 0).length;
const perfectDay = d => { const s = dayStatus(d); return s.length > 0 && s.every(x => x === 'done'); };
function mondayOf(d = clock()) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
function weekDays(mon = mondayOf()) { return Array.from({ length: 7 }, (_, i) => { const x = new Date(mon); x.setDate(mon.getDate() + i); return ymd(x); }); }
const firstDay = () => LOG.length ? LOG.reduce((m, x) => x.day < m ? x.day : m, ymd()) : ymd();
// every run of perfect days: [{start, len}], oldest first; the last one may still be running
function perfectRuns() {
  const runs = []; let cur = null;
  for (let d = firstDay(); d <= ymd(); d = addDays(d, 1)) {
    if (perfectDay(d)) { if (cur) { cur.len++; cur.last = d; } else runs.push(cur = { start: d, len: 1, last: d }); }
    else if (excused(d)) continue;                        // an excused day pauses the run, never breaks it
    else if (d < ymd()) cur = null;                       // today not perfect yet does not break the run
  }
  return runs;
}
// 🧠 memory: of the learned words asked again (spaced reviews at 2, 5, 12, 30, 60, 120 days), how many he still knew. Sessions log rv = {n, ok, on, ook} (on/ook: words learned 30+ days ago)
function memoryRate(days = 30, now = Date.now()) {
  const R = { n: 0, ok: 0, on: 0, ook: 0 };
  for (const x of LOG) if (x.rv && (x.end || 0) > now - days * 864e5) for (const k in R) R[k] += x.rv[k] || 0;
  return { ...R, pct: R.n ? Math.round(R.ok / R.n * 100) : null, opct: R.on ? Math.round(R.ook / R.on * 100) : null };
}
function streakDays() { const r = perfectRuns().at(-1); if (!r) return 0; let d = addDays(r.last, 1); while (d < ymd() && excused(d)) d = addDays(d, 1); return d >= ymd() ? r.len : 0; }
// For one reward: progress now + every earned instance {key,label}. Keys never change, so "paid" marks stay attached.
function rewardState(r) {
  const t = r.rule?.type, n = Math.max(1, r.rule?.n || 1), out = { cur: '', pct: 0, status: 'progress', earned: [] };
  if (t === 'perfect_week' || t === 'extra') {
    for (let mon = mondayOf(new Date(firstDay() + 'T12:00')); mon <= mondayOf(); mon.setDate(mon.getDate() + 7)) {
      const days = weekDays(mon), isCur = ymd(mon) === ymd(mondayOf()), label = `week of ${days[0].slice(8)}.${days[0].slice(5, 7)}`;
      if (t === 'perfect_week') {
        const st = days.flatMap(d => dayStatus(d)), done = st.filter(s => s === 'done' || s === 'excused').length, missed = st.filter(s => s === 'missed').length;
        if (st.length && done === st.length) out.earned.push({ key: `${r.id}@${days[0]}`, label });
        if (isCur) { out.cur = `${done} of ${st.length} sessions`; out.pct = st.length ? done / st.length : 0; out.status = done === st.length ? 'earned' : missed ? 'lost' : 'progress'; if (missed) out.cur += ` · ${missed} missed`; }
      } else {
        const ex = days.reduce((a, d) => a + extrasOn(d), 0);
        if (ex >= n) out.earned.push({ key: `${r.id}@${days[0]}`, label });
        if (isCur) { out.cur = `${Math.min(ex, n)} of ${n} extra sessions this week`; out.pct = Math.min(1, ex / n); out.status = ex >= n ? 'earned' : 'progress'; }
      }
    }
  } else if (t === 'daily') {
    const today = ymd();
    for (let d = firstDay(); d <= today; d = addDays(d, 1)) if (perfectDay(d)) out.earned.push({ key: `${r.id}@${d}`, label: `perfect day ${d.slice(8)}.${d.slice(5, 7)}`, at: new Date(d + 'T23:00').getTime() });
    const st = dayStatus(today), done = st.filter(x => x === 'done').length;
    out.cur = `${done} of ${st.length} sessions today`; out.pct = st.length ? done / st.length : 0; out.status = st.includes('missed') ? 'lost' : done === st.length ? 'earned' : 'progress';
  } else if (t === 'session' || t === 'vsession') {
    const vb = t === 'vsession', list = LOG.filter(x => x.ok && (vb ? x.kind === 'verbs' : !x.kind));
    for (const x of list) out.earned.push({ mult: x.hard ? (CFG.hardMult || 1.5) : 1, key: `${r.id}@${x.id}`, label: `${vb ? 'verb practice' : 'session'} ${x.day.slice(8)}.${x.day.slice(5, 7)} ${new Date(x.end).toTimeString().slice(0, 5)}`, at: x.end });
    const today = list.filter(x => x.day === ymd()).length; out.cur = `${today} today`; out.pct = 0;
  } else if (t === 'exam' || t === 'exam_top') {
    const list = LOG.filter(x => x.kind === 'exam' && x.passed && (t === 'exam' || x.score >= 95));
    for (const x of list) out.earned.push({ key: `${r.id}@${x.id}`, label: `Black Run ${x.score}% · ${x.day.slice(8)}.${x.day.slice(5, 7)}`, at: x.end });
    const wk = LOG.find(x => x.kind === 'exam' && x.day >= weekDays()[0]);
    out.cur = wk ? `this week: ${wk.score}%${wk.passed ? ' ✓' : ''}` : 'not run this week'; out.pct = wk ? Math.min(1, wk.score / 100) : 0; out.status = wk && !wk.passed ? 'lost' : 'progress';
  } else if (t === 'spot') {
    for (const x of LOG.filter(x => x.kind === 'spot' && x.passed)) out.earned.push({ key: `${r.id}@${x.spotId}`, label: `spot check ${x.score}% · ${x.day.slice(8)}.${x.day.slice(5, 7)}`, at: x.end });
    const sp = allSpots(), passed = sp.filter(s => spotStatus(s) === 'passed').length; out.cur = `${passed} of ${sp.filter(s => s.at <= Date.now()).length} passed`; out.pct = 0;
  } else if (t === 'badge') {
    for (const bd of earnedBadges()) out.earned.push({ key: `${r.id}@${bd.id}`, label: `${bd.icon} ${bd.name}`, at: 0 });
    out.cur = `${out.earned.length} of ${BADGES.length} badges`; out.pct = out.earned.length / BADGES.length;
  } else if (t === 'words') {
    const L = peakLearned(), got = Math.floor(L / n);
    for (let k = 1; k <= got; k++) out.earned.push({ key: `${r.id}@${k * n}`, label: `${k * n} learned` });
    out.cur = `${L % n} of ${n} to the next one`; out.pct = (L % n) / n;
  } else if (t === 'verbs') {
    const L = peakVerbs(), got = Math.floor(L / n);
    for (let k = 1; k <= got; k++) out.earned.push({ key: `${r.id}@${k * n}`, label: `${k * n} verbs learned` });
    out.cur = `${L % n} of ${n} verbs to the next one`; out.pct = (L % n) / n;
  } else if (t === 'streak') {
    for (const run of perfectRuns()) for (let k = 1; k <= Math.floor(run.len / n); k++) out.earned.push({ key: `${r.id}@${run.start}#${k}`, label: `${n} perfect days from ${addDays(run.start, (k - 1) * n).slice(5)}` });
    const s = streakDays(); out.cur = `${s % n} of ${n} perfect days in a row`; out.pct = (s % n) / n;
  } else if (t === 'manual') {
    for (const g of r.granted || []) out.earned.push({ key: `${r.id}@${g.at}`, label: g.note || 'special' });
    out.cur = 'Given by Dad'; out.pct = 0; out.status = 'manual';
  }
  return out;
}
const paidAt = key => CFG.paid?.[key] || 0;
/* ---------- treasury: game coins ----------
   In:  rewards that pay coins (automatically, or after Dad approves) + coins Dad adds by hand.
   Out: withdrawals Dad approved. Everything Dad decides lives in his signed rules, so the phone cannot fake it. */
function fmtCoins(n) {
  const a = Math.abs(Math.round(n)), sg = n < 0 ? '−' : '', cut = (v, d) => String(+v.toFixed(d));
  if (a >= 1e6) return sg + cut(a / 1e6, a < 1e7 ? 2 : 1) + 'M';
  if (a >= 1e3) return sg + cut(a / 1e3, a < 1e4 ? 2 : a < 1e5 ? 1 : 0) + 'K';
  return sg + a;
}
const fullCoins = n => (Math.round(n) || 0).toLocaleString('en-US');   // never "-0"
function treasury(requests = [], opt = {}) {
  const hist = [], awaiting = [];
  for (const r of CFG.rewards || []) {
    const c0 = Math.max(0, Math.round(r.coins || 0)); if (!c0 || (opt.noBadge && r.rule?.type === 'badge')) continue;
    for (const e of rewardState(r).earned) {
      const tr = tierAt(e.at); if (Array.isArray(r.tiers) && r.tiers.length && !r.tiers.includes(tr)) continue;   // reward limited to some tiers
      const tm = tierCfg(tr).mult, c = Math.round(c0 * multAt(e.at) * (e.mult || 1) * tm);
      if (CFG.coinNo?.[e.key]) continue;
      if (r.approve && !CFG.coinOk?.[e.key]) { awaiting.push({ key: e.key, title: r.title, label: e.label, amount: c, at: e.at || 0 }); continue; }
      hist.push({ kind: 'reward', amount: r.approve ? CFG.coinOk[e.key] : c, title: r.title, label: e.label + (multAt(e.at) > 1 ? ` · ×${multAt(e.at)}` : '') + ((e.mult || 1) > 1 ? ' · 🔥 hard' : '') + (tm !== 1 ? ` · ${tierById(tr).icon} ${Math.round(tm * 100)}%` : ''), at: e.at || 0 });
    }
  }
  for (const t of CFG.tasks || []) { const st = taskState(t); if (st.status === 'done' && t.coins > 0) hist.push({ kind: 'task', amount: Math.round(t.coins * multAt(st.doneAt)), title: `📌 ${t.title}`, label: `assignment done · ${st.total} words`, at: st.doneAt }); }
  for (const x of LOG) if (x.kind === 'odd' && x.coins > 0) hist.push({ kind: 'odd', amount: Math.round(x.coins), title: '🧠 Logic', label: `${x.right}/${x.n} right`, at: x.end, id: x.id });
  const penAwait = [];
  for (const p of CFG.penalties || []) {
    const amt = Math.max(0, Math.round(p.amount || 0)); if (!amt || p.rule?.type === 'manual') continue;
    for (const e of penaltyEvents(p)) {
      if (CFG.penNo?.[e.key]) continue;
      if (p.approve && !CFG.penOk?.[e.key]) { penAwait.push({ key: e.key, title: p.title, label: e.label, amount: amt, at: e.at, pid: p.id }); continue; }
      hist.push({ kind: 'penalty', amount: -(p.approve ? CFG.penOk[e.key] : amt), title: `⚠️ ${p.title}`, label: e.label, at: e.at, key: e.key, pid: p.id });
    }
  }
  for (const f of CFG.fines || []) if (!CFG.penNo?.[f.id]) { const p = (CFG.penalties || []).find(x => x.id === f.pid); hist.push({ kind: 'penalty', amount: -Math.abs(f.amount), title: `⚠️ ${p?.title || 'Fine'}`, label: f.note || '', at: f.at, key: f.id, pid: f.pid }); }
  for (const [id, d] of Object.entries(CFG.speakOk || {})) if (d.ok && d.coins > 0) hist.push({ kind: 'speak', amount: Math.round(d.coins), title: '🎤 Speaking challenge', label: d.by ? `OK from ${d.by}` : '', at: d.at || 0, id });
  for (const [id, d] of Object.entries(CFG.askOk || {})) if (d.ok && d.coins > 0) hist.push({ kind: 'ask', amount: -Math.round(d.coins), title: `⏰ ${d.min} min phone time`, label: d.by ? `from ${d.by}` : '', at: d.at || 0, id });
  for (const b of CFG.bank || []) if (!b.ask || requests.some(q => q.rw === b.id && q.ok)) hist.push({ kind: 'bank', amount: b.amount, title: b.amount >= 0 ? `${b.reward ? '🏆 ' : ''}From ${b.by || 'Dad'}` : `Taken by ${b.by || 'Dad'}`, label: b.note || '', at: b.at });
  const pending = [];
  for (const q of requests) {
    if (q.ask) continue;                           // ⏰ asking for phone time (coins it cost: from CFG.askOk below)
    if (q.earn) continue;                          // ⚡ earning time off a punishment (no coins)
    if (q.rw) continue;                            // 🏆 his answer to a reward from the remote (the coins count above, only when he took it)
    if (q.chore) {                                 // 📋 a task he says is done: coins once Mom or Dad approve
      const d = CFG.choreOk?.[q.id];
      if (d?.ok && d.coins > 0) hist.push({ kind: 'chore', amount: Math.round(d.coins), title: `📋 ${d.title || 'Task'}`, label: d.by ? `OK from ${d.by}` : '', at: d.at || q.at, id: q.id });
      continue;
    }
    if (q.deal) {                                  // 🏦 a bank deal: coins go in, maybe some come out early, all come back with interest at the end
      const D = dealState(q); if (!D) continue;
      hist.push({ kind: 'deal', amount: -q.amount, title: `🏦 Into the bank: ${D.T.title}`, label: `${D.T.weeks} week${D.T.weeks === 1 ? '' : 's'} · ${D.rate}%`, at: q.at, id: q.id });
      let room = D.maxEarly; for (const k of q.takes || []) { const a = Math.min(room, Math.max(0, Math.round(k.amount || 0))); if (a > 0) { room -= a; hist.push({ kind: 'deal', amount: a, title: `🏦 Taken out early: ${D.T.title}`, label: '', at: k.at, id: q.id }); } }
      if (D.paid) hist.push({ kind: 'deal', amount: D.payout, title: `🏦 Deal done: ${D.T.title}`, label: `${fullCoins(D.left)} + ${fullCoins(D.interest)} interest (${D.rate}%)`, at: Math.max(q.collected, D.end), id: q.id });
      continue;
    }
    const d = CFG.wd?.[q.id];
    if (q.auto) { if (!q.cancelled) hist.push({ kind: 'ticket', amount: -q.amount, title: `🎟️ ${q.item || 'Lift ticket'}`, label: '', at: q.at, id: q.id }); continue; }
    if (d) { if (d.ok) hist.push({ kind: 'wd', amount: -d.amount, title: q.item ? `Bought: ${q.item}` : 'Withdrawn', label: '', at: d.at, id: q.id }); }
    else if (!q.cancelled) pending.push(q);
  }
  // approvals whose request the phone no longer lists still count
  for (const [id, d] of Object.entries(CFG.wd || {})) if (d.ok && !requests.some(q => q.id === id)) hist.push({ kind: 'wd', amount: -d.amount, title: 'Withdrawn', label: '', at: d.at, id });
  // the floor: a fine never takes the balance below CFG.floor (e.g. −20,000)
  { const fl = Math.min(0, CFG.floor ?? -20000); hist.sort((a, b) => a.at - b.at); let bal = 0;
    for (const h of hist) { if (h.kind === 'penalty' && bal + h.amount < fl) { const cut = Math.min(0, fl - bal); h.capped = h.amount !== cut; h.amount = cut; if (h.capped) h.label = (h.label ? h.label + ' · ' : '') + 'stopped at the floor'; } bal += h.amount; } }
  // weekly interest: every Monday, on what he kept over the week (the rate that was set at that moment)
  const rates = (CFG.rates || []).slice().sort((a, b) => a.from - b.from);
  if (rates.some(r => r.pct > 0) && hist.length) {
    hist.sort((a, b) => a.at - b.at);
    const first = Math.max(rates.find(r => r.pct > 0).from, hist[0].at), end = mondayOf().getTime();
    const B = mondayOf(new Date(first)); B.setDate(B.getDate() + 7);
    for (; B.getTime() <= end; B.setDate(B.getDate() + 7)) {
      const t = B.getTime(), rate = [...rates].reverse().find(r => r.from <= t)?.pct || 0; if (!rate) continue;
      const bal = hist.reduce((a, h) => a + (h.at < t ? h.amount : 0), 0), amt = Math.floor(bal * rate / 100);
      if (amt > 0) { const k = hist.findIndex(h => h.at >= t); hist.splice(k < 0 ? hist.length : k, 0, { kind: 'interest', amount: amt, title: 'Interest', label: `${rate}% on ${fullCoins(bal)}`, at: t }); }
    }
  }
  hist.sort((a, b) => b.at - a.at);
  const balance = hist.reduce((a, h) => a + h.amount, 0), held = pending.reduce((a, q) => a + q.amount, 0);
  const deals = requests.filter(q => q.deal).map(q => dealState(q)).filter(Boolean), inBank = deals.filter(D => !D.paid).reduce((a, D) => a + D.left, 0);
  return { balance, available: balance - held, pending, awaiting, penAwait, hist, deals, inBank };
}
/* ---------- signed rules: only Dad's key can change them ---------- */
const b64 = { enc: buf => btoa(String.fromCharCode(...new Uint8Array(buf))), dec: s => Uint8Array.from(atob(s), c => c.charCodeAt(0)),
  utf8: t => { const u = new TextEncoder().encode(t); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); },
  text: s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0))) };
const SIG = { name: 'ECDSA', namedCurve: 'P-256' }, SIGH = { name: 'ECDSA', hash: 'SHA-256' };
async function verifyRules(file, pubJwk) {                // file = {text, sig}; returns the rules or null
  try {
    const key = await crypto.subtle.importKey('jwk', pubJwk, SIG, false, ['verify']);
    const good = await crypto.subtle.verify(SIGH, key, b64.dec(file.sig), new TextEncoder().encode(file.text));
    return good ? JSON.parse(file.text) : null;
  } catch { return null; }
}
/* ---------- GitHub contents API (private data repo) ---------- */
function ghClient(get) {                                  // get() -> {owner, token, api}
  const base = p => `${(get().api || 'https://api.github.com').replace(/\/$/, '')}/repos/${get().owner}/${DATA_REPO}/contents/${p}`;
  const call = async (p, opt = {}, accept = 'application/vnd.github+json') => fetch(base(p), { cache: 'no-store', ...opt, headers: { Accept: accept, Authorization: 'Bearer ' + get().token, ...(opt.body ? { 'Content-Type': 'application/json' } : {}) } });
  return {
    async meta(p) { const r = await call(p); if (r.status === 404) return null; if (!r.ok) throw new Error('GitHub ' + r.status); return r.json(); },
    async text(p) { const m = await this.meta(p); return m ? { text: b64.text(m.content || ''), sha: m.sha } : null; },
    async commits(p) {                                     // upload history of a file, with GitHub's own clock (newest first)
      const r = await fetch(`${(get().api || 'https://api.github.com').replace(/\/$/, '')}/repos/${get().owner}/${DATA_REPO}/commits?path=${encodeURIComponent(p)}&per_page=100`, { cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + get().token } });
      if (!r.ok) throw new Error('GitHub ' + r.status); return (await r.json()).map(c => ({ sha: c.sha, at: Date.parse(c.commit.committer.date), msg: c.commit.message || '' }));
    },
    async textAt(p, ref) { const r = await call(`${p}?ref=${ref}`); if (!r.ok) return null; const m = await r.json(); return b64.text(m.content || ''); },
    async blob(p) { const r = await call(p, {}, 'application/vnd.github.raw'); if (!r.ok) throw new Error('GitHub ' + r.status); return r.blob(); },
    // create or replace; finds the current sha itself and retries once if someone wrote in between
    async put(p, content64, message, sha, strict = false) {   // strict: never overwrite a newer copy from another device
      for (let attempt = 0; attempt < 2; attempt++) {
        if (sha === undefined) sha = (await this.meta(p))?.sha || null;
        const r = await call(p, { method: 'PUT', body: JSON.stringify({ message, content: content64, ...(sha ? { sha } : {}) }) });
        if (r.ok) return (await r.json()).content.sha;
        if (r.status !== 409 && r.status !== 422) throw new Error('GitHub ' + r.status);
        if (strict) throw new Error('CONFLICT');
        sha = undefined;
      }
      throw new Error('GitHub conflict');
    },
  };
}
/* =========================================================
   Weather: realistic snow from a few slow flakes to a blizzard.
   Used by his app (full screen, behind everything) and by Dad's desk (live preview).
   ========================================================= */
const WEATHER_DEFAULT = {
  mode: 'cycle',     // 'fixed' = always `level` · 'cycle' = changes by itself between `min` and `max` · 'off'
  level: 40,         // 0–100: 0 a few lazy flakes … 100 blizzard
  min: 10, max: 100, // range for 'cycle'
  period: 8,         // minutes for one full change in 'cycle'
  wind: 35,          // 0–100: steady wind
  gusts: 50,         // 0–100: how often and how hard gusts hit
  size: 100,         // % flake size
  speed: 100,        // % falling speed
  haze: true,        // white-out haze in heavy snow
};
const WEATHER_PRESETS = [
  ['calm', 'Calm', { mode: 'fixed', level: 6, wind: 10, gusts: 10 }],
  ['light', 'Light snow', { mode: 'fixed', level: 25, wind: 25, gusts: 30 }],
  ['snow', 'Snowfall', { mode: 'fixed', level: 50, wind: 35, gusts: 45 }],
  ['heavy', 'Heavy snow', { mode: 'fixed', level: 75, wind: 55, gusts: 60 }],
  ['blizzard', 'Blizzard', { mode: 'fixed', level: 100, wind: 85, gusts: 85 }],
  ['cycle', 'Changing weather', { mode: 'cycle', min: 5, max: 100, period: 8, wind: 40, gusts: 55 }],
];
const weatherOf = w => ({ ...WEATHER_DEFAULT, ...(w || {}) });
const weatherName = l => l < 12 ? 'Calm' : l < 35 ? 'Light snow' : l < 60 ? 'Snowfall' : l < 85 ? 'Heavy snow' : 'Blizzard';
// Where 'cycle' is at a moment t (seconds): slow, irregular, with blizzards rarer than light snow
function weatherCycle(w, t) {
  const P = Math.max(1, w.period) * 60, k = 2 * Math.PI / P;
  let s = .5 + .5 * (.55 * Math.sin(k * t) + .3 * Math.sin(k * 2.73 * t + 1.7) + .15 * Math.sin(k * 6.1 * t + 4.2));
  s = Math.pow(Math.min(1, Math.max(0, s)), 1.35);
  return w.min + (w.max - w.min) * s;
}
function makeSnow(cv, getW, opts = {}) {
  const ctx = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timeScale = opts.timeScale || 1, cap = opts.cap || 650;
  const sprite = soft => { const s = 64, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'), gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(soft ? .25 : .55, `rgba(255,255,255,${soft ? .55 : .9})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); return c; };
  const SPR = [sprite(false), sprite(true)];
  let W = 0, H = 0, flakes = [], last = performance.now(), t = Math.random() * 1e4, ct = Date.now() / 1000,   // ct: weather clock, the same on every device
    raf = 0, I = -1, stopped = false;
  let gust = 0, gustT = 0, gustLen = 0, gustAmp = 0, dir = 1, nextGust = 2;
  const make = anywhere => {
    const z = Math.pow(Math.random(), 1.7), bokeh = z > .93;
    return { z, x: Math.random() * (W + 160) - 80, y: anywhere ? Math.random() * H : -14 - Math.random() * 60, bokeh,
      r: bokeh ? 6 + Math.random() * 5 : .9 + z * 3.2 + Math.random() * .6, vy: 16 + z * 78 + Math.random() * 14,
      a: bokeh ? .16 + Math.random() * .12 : .35 + z * .5 + Math.random() * .15, soft: bokeh || z > .6 ? 1 : 0,
      ph: Math.random() * 6.28, sf: .5 + Math.random() * 1.1, sa: 6 + z * 16 + Math.random() * 6, tw: Math.random() * 6.28, fi: anywhere ? 1 : 0 };
  };
  const want = () => { const area = W * H / 4200 * (opts.density || 1); return Math.min(cap, Math.round(area * (.3 + 6 * Math.pow(Math.max(0, I), 1.35)))); };
  const resize = () => {
    const d = Math.min(2, devicePixelRatio || 1), r = cv.getBoundingClientRect();
    W = opts.fixed ? r.width : innerWidth; H = opts.fixed ? r.height : innerHeight; if (!W || !H) return;
    cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    if (I < 0) I = level(); flakes = Array.from({ length: want() }, () => make(true)); if (still) frame(performance.now(), true);
  };
  const level = () => { const w = weatherOf(getW()); if (w.mode === 'off') return 0; return Math.min(100, Math.max(0, w.mode === 'cycle' ? weatherCycle(w, ct) : w.level)) / 100; };
  function frame(now, once) {
    if (stopped) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; ct += dt * timeScale;
    const w = weatherOf(getW()), off = w.mode === 'off';
    const target = level(); I += (target - I) * Math.min(1, dt * (timeScale > 1 ? 2 : .25));   // the sky changes gently, never in a jump
    if (opts.onLevel) opts.onLevel(I, target);
    // gusts: random bursts, stronger and more often in heavy snow
    const G = w.gusts / 100;
    nextGust -= dt;
    if (gustT <= 0 && nextGust <= 0 && G > 0) { gustLen = 2 + Math.random() * 4; gustT = gustLen; gustAmp = G * (50 + 380 * I) * (.6 + Math.random() * .7); nextGust = (3 + Math.random() * 14) / (.3 + G + I); if (Math.random() < .12) dir = -dir; }
    if (gustT > 0) { gustT -= dt; gust = Math.sin(Math.PI * (1 - gustT / gustLen)); } else gust = 0;
    const steady = (w.wind / 100) * (20 + 260 * Math.pow(I, 1.4));
    const wind = dir * (steady + gust * gustAmp) + Math.sin(t * .11) * 14 * (1 - I) + Math.sin(t * .37 + 1.3) * 8;
    const spd = (w.speed / 100) * (.55 + 1.9 * I), sz = (w.size / 100) * (1 + .3 * (1 - I)), sway = 1.35 - I;
    const n = off ? 0 : want();
    ctx.clearRect(0, 0, W, H);
    // add flakes when the snow gets heavier; extra ones simply are not replaced when it calms down
    for (let k = 0; flakes.length < n && k < 8; k++) { const f = make(true); f.fi = 0; flakes.push(f); }   // fades in where it is: the snow thickens all over, not only from the top
    const streak = I > .5;
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      const vx = wind * (.35 + f.z) + Math.cos(t * f.sf + f.ph) * f.sa * .6 * sway, vy = f.vy * spd * (1 + gust * .25 * I);
      f.y += vy * dt; f.x += vx * dt;
      if (f.y > H + 16 || f.x < -120 || f.x > W + 120) {
        if (flakes.length > n) { flakes.splice(i--, 1); continue; }
        const nf = make(false);
        if (f.x < -120 || f.x > W + 120) { nf.y = Math.random() * H; nf.x = vx > 0 ? -60 - Math.random() * 40 : W + 60 + Math.random() * 40; }   // blown in from the side
        flakes[i] = nf; continue;
      }
      const x = f.x + Math.sin(t * f.sf + f.ph) * f.sa * .35 * sway, d = f.r * 2.4 * sz;
      if (f.fi < 1) f.fi = Math.min(1, f.fi + dt * 1.2);
      const a = f.a * f.fi * (.82 + .18 * Math.sin(t * 2.3 + f.tw));
      if (streak && !f.bokeh && f.z > .35) {      // fast snow smears into short streaks along its path
        const len = Math.min(42, Math.hypot(vx, vy) * .035 * (I - .4) * 2.2);
        ctx.globalAlpha = a * .85; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1, f.r * .9 * sz);
        const m = Math.hypot(vx, vy) || 1; ctx.beginPath(); ctx.moveTo(x, f.y); ctx.lineTo(x - vx / m * len, f.y - vy / m * len); ctx.stroke();
      } else { ctx.globalAlpha = a; ctx.drawImage(SPR[f.soft], x - d / 2, f.y - d / 2, d, d); }
    }
    ctx.globalAlpha = 1;
    if (w.haze && I > .55) {                       // white-out: the air itself goes milky in a blizzard, pulsing with the gusts
      const h = Math.min(1, (I - .55) / .45); ctx.fillStyle = `rgba(214,230,245,${(h * h * .2 + gust * h * .1).toFixed(3)})`; ctx.fillRect(0, 0, W, H);
    }
    if (!once) raf = requestAnimationFrame(frame);
  }
  const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden && !stopped) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  addEventListener('resize', resize); resize();
  if (!still) { document.addEventListener('visibilitychange', onVis); raf = requestAnimationFrame(frame); }
  return { stop() { stopped = true; cancelAnimationFrame(raf); removeEventListener('resize', resize); document.removeEventListener('visibilitychange', onVis); }, level: () => I };
}
/* ---------- seasonal events: coins × N and their own weather for a few days ---------- */
const EVENT_PRESETS = [
  ['xmas', '🎄', 'Christmas week', '12-24', '12-31', 2, 'snow'],
  ['ny', '🎆', 'New Year blizzard', '12-31', '01-02', 3, 'blizzard'],
  ['birthday', '🎂', 'Birthday week', '10-11', '10-17', 2, 'light'],
];
const activeEvents = (d = ymd()) => (CFG.events || []).filter(e => e.from <= d && d <= e.to);
const multAt = at => { if (!at) return 1; const d = ymd(new Date(at)); return activeEvents(d).reduce((m, e) => Math.max(m, e.mult || 1), 1); };
const eventWeather = () => { const e = activeEvents().find(x => x.weather); const p = e && WEATHER_PRESETS.find(x => x[0] === e.weather); return p ? { ...weatherOf(CFG.weather), ...p[2] } : null; };
/* ---------- badges: worked out from his real history, so they can't be faked ---------- */
const BADGES = [
  ['first', '🎿', 'First Tracks', 'First session that counts', c => c.sess >= 1],
  ['s25', '🚡', 'Lift Regular', '25 sessions that count', c => c.sess >= 25],
  ['s100', '🏔️', 'Mountain Local', '100 sessions that count', c => c.sess >= 100],
  ['w50', '📘', 'Word Collector', '50 words learned', c => c.words >= 50],
  ['w100', '📗', 'Word Hoarder', '100 words learned', c => c.words >= 100],
  ['w250', '📙', 'Walking Dictionary', '250 words learned', c => c.words >= 250],
  ['w500', '📕', 'Lexicon Legend', '500 words learned', c => c.words >= 500],
  ['v25', '🔁', 'Verb Rookie', '25 irregular verbs learned', c => c.verbs >= 25],
  ['v50', '🔂', 'Verb Bender', '50 irregular verbs learned', c => c.verbs >= 50],
  ['v100', '👑', 'Verb Master', 'All 100 irregular verbs learned', c => c.verbs >= 100],
  ['r7', '🔥', 'Hot Streak', '7 perfect days in a row', c => c.run >= 7],
  ['r30', '☄️', 'Unstoppable', '30 perfect days in a row', c => c.run >= 30],
  ['r100', '🌋', 'Volcano', '100 perfect days in a row', c => c.run >= 100],
  ['ex1', '⛷️', 'Black Run Survivor', 'Pass a Black Run', c => c.exams >= 1],
  ['ex5', '🏂', 'Black Run Regular', 'Pass 5 Black Runs', c => c.exams >= 5],
  ['flaw', '💎', 'Flawless', 'A Black Run with 95% or more', c => c.flaw >= 1],
  ['fix10', '🎯', 'Mistake Hunter', '10 "Fix my mistakes" practices', c => c.fix >= 10],
  ['c10k', '💰', 'Gold Digger', 'Earn 10,000 coins in total', c => c.earned >= 1e4],
  ['c100k', '🏦', 'Tycoon', 'Earn 100,000 coins in total', c => c.earned >= 1e5],
  ['save', '🐷', 'Iron Piggy', 'Have 10,000 coins in the treasury', c => c.bal >= 1e4],
].map(([id, icon, name, desc, test]) => ({ id, icon, name, desc, test }));
const allReqs = () => typeof REQ !== 'undefined' ? REQ : (typeof STATE !== 'undefined' && STATE ? STATE.requests || [] : []);
function badgeCtx() {
  const T = treasury(allReqs(), { noBadge: true });
  return { sess: LOG.filter(x => x.ok && !x.kind).length, words: peakLearned(), verbs: peakVerbs(), run: perfectRuns().reduce((m, r) => Math.max(m, r.len), 0),
    exams: LOG.filter(x => x.kind === 'exam' && x.passed).length, flaw: LOG.filter(x => x.kind === 'exam' && x.score >= 95).length, fix: LOG.filter(x => x.kind === 'fix' && x.ok).length,
    earned: T.hist.filter(h => h.amount > 0).reduce((a, h) => a + h.amount, 0), bal: T.balance };
}
const earnedBadges = () => { const c = badgeCtx(); return BADGES.filter(b => b.test(c)); };
/* ---------- spot checks: a surprise 5-word typed quiz he must do within a few hours ---------- */
const spotCfg = () => ({ auto: 0, hours: 2, questions: 5, pass: 80, seed: '', ...(CFG.spot || {}) });
const hash32 = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
// random checks: which days and what time, from a secret in Dad's signed rules (same answer on his phone and in Dad's desk)
function autoSpots() {
  const S = spotCfg(); if (!S.auto || !CFG.slots.length) return [];
  const out = [], from = Math.min(...CFG.slots.map(s => hm(s.from))), to = Math.max(...CFG.slots.map(s => hm(s.to))) - S.hours * 60;
  if (to <= from) return [];
  const start = mondayOf(new Date(Math.max(Date.parse(firstDay() + 'T12:00'), Date.now() - 35 * DAY))), end = new Date(Date.now() + 7 * DAY);
  for (const mon = new Date(start); mon < end; mon.setDate(mon.getDate() + 7)) {
    const days = weekDays(mon), pick = [...days].sort((a, b) => hash32(S.seed + a) - hash32(S.seed + b)).slice(0, Math.min(7, S.auto));
    for (const d of pick) { if (S.since && d < S.since) continue; const m = from + hash32(S.seed + d + 't') % (to - from), x = new Date(d + 'T00:00'); x.setMinutes(m); out.push({ id: 'auto-' + d, at: x.getTime(), auto: true }); }
  }
  return out;
}
const allSpots = () => [...(CFG.spots || []), ...autoSpots()].sort((a, b) => a.at - b.at);
const spotLog = s => LOG.find(x => x.kind === 'spot' && x.spotId === s.id);
function spotStatus(s, now = Date.now()) {
  const x = spotLog(s), end = s.at + spotCfg().hours * 3600000;
  if (x) return x.passed ? 'passed' : 'failed';
  if (now < s.at) return 'later';
  return now <= end ? 'open' : 'missed';
}
const openSpot = () => allSpots().find(s => spotStatus(s) === 'open') || null;
/* ---------- assignments: "these words by Friday" ---------- */
const itemsNow = () => typeof words !== 'undefined' ? words : (typeof STATE !== 'undefined' && STATE ? STATE.items || [] : []);
function taskState(t) {
  const items = itemsNow(), map = new Map(items.map(i => [i.id, i])), list = (t.ids || []).map(id => map.get(id)).filter(Boolean);
  const learned = list.filter(i => i.learned || (i.learnedAt && i.learnedAt >= (t.at || 0))), dueEnd = Date.parse(t.due + 'T23:59:59');
  const doneAt = learned.length === list.length && list.length ? Math.max(...learned.map(i => i.learnedAt || 0)) : 0;
  const status = doneAt ? (doneAt <= dueEnd ? 'done' : 'late') : Date.now() > dueEnd ? 'missed' : 'open';
  return { total: list.length, learned: learned.length, doneAt, status, daysLeft: Math.ceil((dueEnd - Date.now()) / DAY) };
}
/* ---------- lift tickets for the mini-game ---------- */
const gameCfg = () => ({ on: true, price: 500, perSession: 1, ...(CFG.game || {}) });
const ticketsEarned = () => LOG.filter(x => x.ok && !x.kind).length * gameCfg().perSession;
const ticketsBought = reqs => reqs.filter(q => q.auto && !q.cancelled && q.tickets).reduce((a, q) => a + q.tickets, 0);
/* ---------- penalties: automatic ones come from his real history (only after Dad made the rule), manual ones Dad gives ---------- */
const PEN_TYPES = {
  missed_session: 'Missed a session',
  missed_day: 'Missed a whole day (every session)',
  failed_exam: 'Failed the Black Run',
  missed_spot: 'Missed a spot check',
  failed_spot: 'Failed a spot check',
  quit: 'Quit a session early',
  clock: 'Changed the phone\'s clock',
  manual: 'By hand: I press "Fine now" (teeth, dishes, …)',
};
function penaltyEvents(p) {
  const t = p.rule?.type, since = p.since || 0, out = [], dd = d => `${d.slice(8)}.${d.slice(5, 7)}`;
  if (t === 'missed_session' || t === 'missed_day') {
    for (let d = ymd(new Date(Math.max(since, Date.parse(firstDay() + 'T00:00')))); d <= ymd(); d = addDays(d, 1)) {
      const st = dayStatus(d);
      if (t === 'missed_day') { if (st.length && st.every(s => s === 'missed')) { const at = Date.parse(d + 'T23:59'); if (at >= since && at <= Date.now()) out.push({ key: `${p.id}@${d}`, label: `missed all of ${dd(d)}`, at }); } continue; }
      st.forEach((s, i) => { if (s !== 'missed') return; const sl = CFG.slots[i], at = sl ? Date.parse(`${d}T${sl.to}`) : Date.parse(d + 'T23:59');
        if (at >= since && at <= Date.now()) out.push({ key: `${p.id}@${d}#${i}`, label: `missed ${sl ? slotName(sl).toLowerCase() : 'a'} session ${dd(d)}`, at }); });
    }
  } else if (t === 'failed_exam') for (const x of LOG.filter(x => x.kind === 'exam' && !x.passed && x.end >= since)) out.push({ key: `${p.id}@${x.id}`, label: `Black Run ${x.score}% · ${dd(x.day)}`, at: x.end });
  else if (t === 'failed_spot') for (const x of LOG.filter(x => x.kind === 'spot' && !x.passed && x.end >= since)) out.push({ key: `${p.id}@${x.id}`, label: `spot check ${x.score}% · ${dd(x.day)}`, at: x.end });
  else if (t === 'missed_spot') for (const s of allSpots()) { const end = s.at + spotCfg().hours * 3600000; if (end >= since && spotStatus(s) === 'missed') out.push({ key: `${p.id}@${s.id}`, label: `spot check ${dd(ymd(new Date(s.at)))} not done`, at: end }); }
  else if (t === 'quit') for (const x of LOG.filter(x => x.quit && x.kind !== 'exam' && x.end >= since)) out.push({ key: `${p.id}@${x.id}`, label: `quit ${dd(x.day)} ${new Date(x.end).toTimeString().slice(0, 5)}`, at: x.end });
  else if (t === 'clock') { const ev = typeof EV !== 'undefined' ? EV : (typeof STATE !== 'undefined' && STATE ? STATE.events || [] : []);
    const seen = new Set(); for (const e of ev.filter(e => e.kind === 'clock' && e.t >= since)) { const d = ymd(new Date(e.t)); if (seen.has(d)) continue; seen.add(d); out.push({ key: `${p.id}@clock-${d}`, label: `clock changed ${dd(d)}`, at: e.t }); } }
  return out;
}
/* ---------- difficulty tiers: Baby → Boy-shmoi (level 5) → Pro-Snowboarder (level 15) ---------- */
const TIERS = [
  { id: 'baby', icon: '🍼', name: 'Baby', note: 'Easy everyday words' },
  { id: 'boy', icon: '🧢', name: 'Boy-shmoi', note: 'Average words' },
  { id: 'pro', icon: '🏂', name: 'Pro-Snowboarder', note: 'Hard words' },
];
const TIER_IDS = TIERS.map(t => t.id);
const tierById = id => TIERS.find(t => t.id === id) || TIERS[0];
const tierCfg = id => {                        // pct = % of the reward's coins on this slope (older rules saved a multiplier)
  const d = CFG_DEFAULT.tiers[id] || {}, s = (CFG.tiers || {})[id] || {};
  const pct = s.pct != null ? +s.pct : s.mult != null ? Math.round(s.mult * 100) : (d.pct ?? 100);
  return { unlock: s.unlock ?? d.unlock ?? 1, pct, mult: pct / 100 };
};
const tierOfWord = w => TIER_IDS.includes(w.tier) ? w.tier : 'baby';           // words without a level count as Baby
const levelNow = () => Math.min(LEVELS, Math.floor(peakLearned() / (CFG.perLevel || 10)) + 1);
const tierOpen = id => levelNow() >= tierCfg(id).unlock;                         // by his best-ever level: never locked again
const topTier = () => [...TIER_IDS].reverse().find(tierOpen) || 'baby';
// which tier a moment belongs to: the tier of the last session that ended by then (a tier he can't have reached counts as his top one)
function tierAt(t) {
  let tr = 'baby';
  for (const x of LOG) if (x.tier && x.end <= (t || Date.now())) tr = x.tier;
  if (!t) { const last = [...LOG].reverse().find(x => x.tier); if (last) tr = last.tier; }
  return TIER_IDS.indexOf(tr) > TIER_IDS.indexOf(topTier()) ? topTier() : tr;
}
/* ---------- 🏦 Bank deals: Dad's offers (signed) + his deals (kept with his requests) ----------
   offer: {id, title, text, weeks, pct (interest for the whole term), early (% he may take out before the end, 0 = none),
           flex (Dad may change the interest of a running deal), min, animName, off, log:[{from, weeks, pct, early, flex}]}
   deal (in REQ): {id, at, amount, deal: offerId, skew, takes:[{at, amount}], collected}
   The terms of a deal are the offer's terms at the moment he signed (from the signed log), so they can't be faked or changed later. */
const offerById = id => (CFG.offers || []).find(o => o.id === id);
const offerTerms = o => ({ title: o.title || 'Deal', weeks: Math.max(1, +o.weeks || 1), pct: Math.max(0, +o.pct || 0), early: Math.max(0, Math.min(100, +o.early || 0)), flex: !!o.flex });
function termsAt(o, t) {
  const L = (o.log || []).slice().sort((a, b) => a.from - b.from); let x = L.length ? L[0] : null;
  for (const e of L) if (e.from <= t) x = e;
  return { ...offerTerms(o), ...(x ? offerTerms({ ...o, ...x }) : {}), title: o.title || 'Deal' };
}
function dealState(q, now = Date.now()) {
  const o = offerById(q.deal); if (!o) return null;
  const T = termsAt(o, q.at), end = q.at + T.weeks * 7 * DAY, maxEarly = Math.floor(q.amount * T.early / 100);
  let taken = 0; for (const k of q.takes || []) taken = Math.min(maxEarly, taken + Math.max(0, Math.round(k.amount || 0)));
  const left = q.amount - taken, rate = T.flex && CFG.dealRate?.[q.id] != null ? +CFG.dealRate[q.id] : T.pct, interest = Math.floor(left * rate / 100);
  return { q, o, T, end, maxEarly, taken, canTake: maxEarly - taken, left, rate, interest, payout: left + interest, due: now >= end, paid: !!q.collected && q.collected >= end - 5 * 60000 };
}
// open: not done yet · wait: he said done, waiting for Mom/Dad · ok / no: decided (no = do it again)
function choreState(ch, requests) {
  const mine = requests.filter(q => q.chore === ch.id && !q.cancelled).sort((a, b) => b.at - a.at);
  for (const q of mine) { const d = CFG.choreOk?.[q.id]; if (!d) return { st: 'wait', q }; if (d.ok) return { st: 'ok', q, d }; }
  const last = mine[0], d = last && CFG.choreOk?.[last.id];
  return { st: d && !d.ok ? 'no' : 'open', q: last, d };
}
/* ---------- ⏰ asking for phone time · 💬 messages to him ---------- */
const askCfg = () => ({ ...CFG_DEFAULT.ask, ...(CFG.ask || {}) });
/* 🏆 rewards from the remote wait for his answer: he takes them (coins go in) or says no (nothing). */
const rewardAnswer = (b, requests = []) => requests.find(q => q.rw === b.id);
const rewardsWaiting = (requests = []) => (CFG.bank || []).filter(b => b.ask && b.id && !rewardAnswer(b, requests));
function askState(requests = [], now = Date.now()) {
  const A = askCfg(), asks = requests.filter(q => q.ask && !q.cancelled).sort((a, b) => b.at - a.at), last = asks[0], d = last && CFG.askOk?.[last.id];
  const pending = last && !d && now - last.at < A.wait * 60000 ? last : null, cool = d && !d.ok ? d.at + A.cool * 60000 : 0;
  return { last, d, pending, coolUntil: cool > now ? cool : 0 };
}
const parentNames = () => [...new Set(['Mom', 'Dad', ...(CFG.keys || []).map(k => k.name).filter(Boolean)])];
const fmtDur = m => { m = Math.max(0, Math.round(m)); const h = Math.floor(m / 60), r = m % 60; return h ? `${h} h${r ? ` ${r} min` : ''}` : `${r} min`; };
const hhmm = t => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const untilFromTime = s => { const [h, m] = String(s).split(':').map(Number); const d = new Date(); d.setHours(h || 0, m || 0, 0, 0); if (d.getTime() <= Date.now() + 30000) d.setDate(d.getDate() + 1); return d.getTime(); };   // "21:30" → the next 21:30
/* 📥 videos kept on the phone (Cache API): the remotes and the app play them from the phone, not from the internet each time.
   Studio puts a content hash in every file name, so a kept file never goes stale; a new video = a new name = downloaded once. */
const MBLOB = {};
async function mediaLocal(u, store = 'ws-media') {
  if (!u) return ''; if (MBLOB[u]) return MBLOB[u];
  if (!('caches' in self) || !/^https?:/.test(u)) return u;
  try { const c = await caches.open(store); let r = await c.match(u);
    if (!r) { const f = await fetch(u); if (!f.ok) return u; await c.put(u, f.clone()); r = f; }
    return MBLOB[u] = URL.createObjectURL(await r.blob()); } catch { return u; }
}
async function mediaWarm(urls, store = 'ws-media') {        // download what's missing, switch the players on screen to the phone's copy, forget videos no longer used
  const want = [...new Set(urls.filter(Boolean))];
  try { if ('caches' in self) { const c = await caches.open(store); for (const k of await c.keys()) if (!want.includes(k.url)) await c.delete(k); } } catch {}
  for (const u of want) { const b = await mediaLocal(u, store); if (b !== u) document.querySelectorAll('video[data-u]').forEach(v => { if (v.dataset.u === u && v.getAttribute('src') !== b) { v.src = b; v.play().catch(() => {}); } }); }
}
const vsrc = u => `data-u="${esc(u)}" src="${esc(MBLOB[u] || u)}"`;
/* 🌙 weekly sleep time: night.days[0..6] (0 = Sunday) = {on, from, to}. A night belongs to the evening's day: Friday's row = Friday 23:15 → Saturday 06:00.
   Without days every day uses night.from / night.to (older settings). */
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], DOW_ORDER = [1, 2, 3, 4, 5, 6, 0];
/* 🗓 modes: Holiday / Sick / Travel for some days. Starting one WRITES the rules (sleep time shifted, days excused) and remembers what it changed;
   "Back to normal" puts them back. Nothing reads the mode itself, so Shredder Guard needs nothing new. CFG.profile = {id, from, to, shift, excuse, by, at, saved: {night}, added: [days]} */
const PROFILES = { holiday: { icon: '🎄', name: 'Holiday', shift: 60, excuse: false, days: 7 }, sick: { icon: '🤒', name: 'Sick', shift: 0, excuse: true, days: 1 }, travel: { icon: '✈️', name: 'Travel', shift: 0, excuse: true, days: 3 } };
const hmAdd = (t, n) => { const m = ((hm(t) + n) % 1440 + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
function profileOff(C) {
  const P0 = C.profile; if (!P0) return;
  C.control = C.control || {}; if (P0.saved?.night) C.control.night = P0.saved.night; else delete C.control.night;
  (P0.added || []).forEach(d => { if (C.excused && d >= ymd()) delete C.excused[d]; });   // days already gone stay excused
  C.profile = null;
}
function profileOn(C, o) {        // o: {id, to (YYYY-MM-DD, last day), shift (min later), excuse, by}
  profileOff(C);
  const night = C.control?.night ? structuredClone(C.control.night) : null, from = ymd(), added = [], shift = Math.round(o.shift || 0);
  if (shift && night) { night.from = hmAdd(night.from || '23:10', shift); night.to = hmAdd(night.to || '06:10', shift);
    if (night.days) night.days = night.days.map(r => r ? { ...r, ...(r.from ? { from: hmAdd(r.from, shift) } : {}), ...(r.to ? { to: hmAdd(r.to, shift) } : {}) } : r); }
  if (o.excuse) { C.excused = C.excused || {}; for (let d = from; d <= o.to && added.length < 62; d = addDays(d, 1)) if (!C.excused[d]) { C.excused[d] = `${PROFILES[o.id]?.name || 'Mode'} (${o.by})`; added.push(d); } }
  C.profile = { id: o.id, from, to: o.to, shift, excuse: !!o.excuse, by: o.by, at: Date.now(), saved: { night: C.control?.night ? structuredClone(C.control.night) : null }, added };
  if (shift && night) { C.control = C.control || {}; C.control.night = night; }
}
const profileNow = (C = CFG) => C?.profile ? { ...PROFILES[C.profile.id], ...C.profile, over: ymd() > C.profile.to } : null;
function sleepDays(night) { return DOW.map((_, i) => { const r = night?.days?.[i]; return { on: r ? r.on !== false : true, from: r?.from || night?.from || '23:10', to: r?.to || night?.to || '06:10' }; }); }
function asleepAt(night, ms) {
  if (!night?.on) return false;
  const d = new Date(ms), m = d.getHours() * 60 + d.getMinutes(), w = d.getDay(), D = sleepDays(night);
  const a = D[w], af = hm(a.from), at = hm(a.to); if (a.on && (af <= at ? m >= af && m < at : m >= af)) return true;
  const y = D[(w + 6) % 7], yf = hm(y.from), yt = hm(y.to); return y.on && yf > yt && m < yt;      // last night's sleep, still running this morning
}
function awakeMs(a, b, night = ctlCfg().night) {           // ms between a and b that are NOT in sleep time
  if (b <= a) return 0; if (!night?.on) return b - a;
  let ms = 0;
  for (let x = a; x < b;) { const d = new Date(x), asleep = asleepAt(night, x);
    const next = Math.min(b, x - (d.getSeconds() * 1000 + d.getMilliseconds()) + 60000); if (!asleep) ms += next - x; x = next; }
  return ms;
}
/* 🎲 random activation (a parent switches it on): his waiting punishments get a secret time (p.due) and start by themselves then,
   one after another, after a running one, never two at once. The same in Shredder Guard (Pun.java): keep them equal. */
function awakeEnd(from, ms, night) {                        // when ms of awake time (not sleep time) after from have passed
  if (!night?.on) return from + ms;
  let x = from, left = ms;
  for (let i = 0; i < 400000 && left > 0; i++) { const d = new Date(x), next = x - (d.getSeconds() * 1000 + d.getMilliseconds()) + 60000;
    if (!asleepAt(night, x)) { if (next - x >= left) return x + left; left -= next - x; } x = next; }
  return x;
}
function punSched(C = CFG, now = Date.now()) {              // {run: {owner, ids, from, rand} | null, done: [{id, from, end}]}
  const out = { run: null, done: [] }, list = (C.puns || []).filter(p => p.st === 'wait' && p.due && p.due <= now).sort((a, b) => a.due - b.due || (a.id < b.id ? -1 : 1));
  if (!list.length) return out;
  const night = { ...CFG_DEFAULT.control.night, ...(C.control?.night || {}) }, r = C.punRun;
  let t = 0; if (r?.ids?.length) t = awakeEnd(r.from, r.ids.reduce((a, id) => a + ((C.puns || []).find(p => p.id === id)?.min || 0) * 60000, 0), night);
  for (const p of list) { const from = Math.max(p.due, t); if (from > now) break; const end = awakeEnd(from, p.min * 60000, night);
    if (end > now) { out.run = { owner: p.owner, ids: [p.id], from, rand: true }; break; } out.done.push({ id: p.id, from, end }); t = end; }
  return out;
}
/* ⚡ earn time off: CFG.punEarn = {Dad: {on, min, cap}} (cap = % of the punishment that can be earned off at most).
   A good extra session during his punishment asks for `min` minutes off; Mom or Dad approve → the running punishment gets shorter (p.min, original in p.min0). */
const PUN_EARN_DEF = { on: false, min: 10, cap: 50, need: 90 };
/* 💲 punishment prices: CFG.punPrice = {min, types: {typeId: minutes}} set ONLY on Dad's desk (the remotes keep the desk's copy when they save).
   A punishment is never shorter than its price (and never under `min`, 15 by default): not when given, not after earning time off. */
const PUN_PRICE_MIN = 15;
const punPriceCfg = (C = CFG) => ({ min: Math.max(1, C?.punPrice?.min ?? PUN_PRICE_MIN), types: { ...(C?.punPrice?.types || {}) } });
const punPriceOf = (type, C = CFG) => { const P = punPriceCfg(C); return Math.max(P.min, Math.round(+P.types[type] || 0)); };
function punEarnCfg(owner, C = CFG) { return { ...PUN_EARN_DEF, ...(C.punEarn?.[owner] || {}) }; }
function punEarnRoom(p, C = CFG) {                         // minutes that can still be earned off this punishment
  const E = punEarnCfg(p.owner, C), base = p.min0 || p.min, cut = base - p.min;
  return Math.max(0, Math.min(Math.floor(base * E.cap / 100) - cut, p.min - punPriceOf(p.type, C)));   // never below its price
}
function punEarnApply(C, q, ok, by, now = Date.now()) {     // the remote answers an earn request q (inside change())
  punTidy(C, now); const reqId = q.id;
  const p = (C.puns || []).find(x => x.id === q?.earn);
  let min = 0;
  if (ok && p && p.st === 'run') { min = Math.min(q.min || 0, punEarnRoom(p, C)); if (min > 0) { p.min0 = p.min0 || p.min; p.min -= min; } }
  C.earnOk = { ...(C.earnOk || {}), [reqId]: { ok: ok && min > 0, min, at: now, by } };
  return min;
}
function punRandDue(C, hours, now = Date.now()) {          // a secret random moment in the next `hours`, not in sleep time
  const night = { ...CFG_DEFAULT.control.night, ...(C.control?.night || {}) }, span = Math.max(1, hours) * 3600000 - 600000;
  let t = 0; for (let i = 0; i < 80; i++) { t = now + 600000 + Math.floor(Math.random() * span); if (!asleepAt(night, t)) break; }
  return Math.floor(t / 60000) * 60000;
}
function punNow(now = Date.now(), C = CFG) {                // {owner, cur, left, total, done: [ids finished so far], rand} or null
  return punRunNow(C.punRun, now, C) || punRunNow(punSched(C, now).run, now, C);
}
function punRunNow(r, now, C) {
  if (!r || !r.ids?.length) return null;
  const items = r.ids.map(id => (C.puns || []).find(p => p.id === id)).filter(Boolean), total = items.reduce((a, p) => a + p.min * 60000, 0);
  const night = { ...CFG_DEFAULT.control.night, ...(C.control?.night || {}) }, el = awakeMs(r.from, now, night);
  if (el >= total) return null;
  let acc = 0, cur = null; const done = [];
  for (const p of items) { if (el < acc + p.min * 60000) { cur = p; break; } acc += p.min * 60000; done.push(p.id); }
  return { owner: r.owner, cur, left: total - el, curLeft: acc + cur.min * 60000 - el, total, done, items, rand: !!r.rand };
}
function punState(p, now = Date.now(), C = CFG) {          // active | queued | wait | sched (🎲 secret time) | done | cancel
  if (p.st === 'wait' && p.due) { const s = punSched(C, now); return s.run?.ids[0] === p.id ? 'active' : s.done.some(d => d.id === p.id) ? 'done' : 'sched'; }
  if (p.st !== 'run') return p.st; const n = punNow(now, C); if (!n) return 'done';
  return n.cur.id === p.id ? 'active' : n.done.includes(p.id) ? 'done' : 'queued';
}
// 🗄 punishments finished more than `age` ago (they can leave rules.json for log/punish-archive.json). 🎲 secret-time ones stay "wait" in the file
// even after they ran, so their end comes from punSched; done / cancelled ones use their end (or when they were given).
function punOld(C, now = Date.now(), age = 30 * 86400000) {
  const ran = new Map(punSched(C, now).done.map(d => [d.id, d.end]));
  return (C.puns || []).filter(p => p.st === 'done' || p.st === 'cancel' ? (p.end || p.act || p.at || now) < now - age : p.st === 'wait' && p.due && ran.has(p.id) && ran.get(p.id) < now - age);
}
function punTidy(C, now = Date.now()) {                     // a finished run: its punishments become "done"
  const r = C.punRun, night = { ...CFG_DEFAULT.control.night, ...(C.control?.night || {}) };
  if (r && !punRunNow(r, now, C)) {
    let acc = 0, end = r.from; for (const id of r.ids) { const p = (C.puns || []).find(x => x.id === id); if (!p) continue; acc += p.min * 60000;
      end = Math.min(awakeEnd(r.from, acc, night), now); p.st = 'done'; p.end = end; }
    (C.puns || []).forEach(p => { if (p.st === 'wait' && p.due && p.due < end) p.due = end; });   // 🎲 secret times that fell inside it come after it
    C.punRun = null;
  }
  const s = punSched(C, now), find = id => (C.puns || []).find(x => x.id === id);   // 🎲 random ones that ran become done / the running one a normal run
  s.done.forEach(d => { const p = find(d.id); if (p) Object.assign(p, { st: 'done', act: d.from, end: d.end, rand: true }); delete p?.due; });
  if (s.run && !C.punRun) { const p = find(s.run.ids[0]); Object.assign(p, { st: 'run', act: s.run.from, rand: true }); delete p.due; C.punRun = { owner: p.owner, ids: [p.id], from: s.run.from, rand: true }; }
}
function punAct(C, a) {     // a: {act: add | activate | cancel | terminate, by, ids, type, name, min, override, why}; throws a message when not allowed
  const now = Date.now(); C.puns = C.puns || []; punTidy(C, now);
  const mine = p => p.owner === a.by || a.override, find = id => C.puns.find(p => p.id === id);
  if (a.act === 'add') { const p = { id: 'p-' + uid().slice(0, 8), type: a.type, name: a.name, owner: a.by, min: Math.max(punPriceOf(a.type, C), Math.round(a.min) || 0), at: now, st: 'wait' };   // 💲 never under its price
    const R = C.punRand?.[a.by]; if (R?.on) p.due = punRandDue(C, R.hours, now); C.puns.push(p); return [p]; }
  if (a.act === 'random') {       // 🎲 {on, hours}: his waiting punishments start by themselves at secret random times (or not any more)
    C.punRand = { ...(C.punRand || {}), [a.by]: { on: !!a.on, hours: Math.max(1, a.hours || 24), at: now } };
    const w = C.puns.filter(p => p.owner === a.by && p.st === 'wait');
    w.forEach(p => { if (a.on) { if (!p.due) p.due = punRandDue(C, a.hours, now); } else delete p.due; }); return w;
  }
  const sel = (a.ids || []).map(find).filter(Boolean);
  if (!sel.length) throw new Error('Choose a punishment first.');
  if (sel.some(p => !mine(p))) throw new Error(`Only ${sel.find(p => !mine(p)).owner} can change ${sel.find(p => !mine(p)).owner === 'Mom' ? 'her' : 'his'} punishment.`);
  const waiting = p => p.st === 'wait' && !p.due || punState(p, now, C) === 'sched';
  if (a.act === 'cancel') { const w = sel.filter(waiting); if (!w.length) throw new Error('Only waiting punishments can be cancelled. A running punishment can not be stopped.'); w.forEach(p => { p.st = 'cancel'; p.end = now; p.endBy = a.by + (a.override ? ' (desk override)' : ''); if (a.why) p.why = a.why; }); return w; }
  if (a.act === 'activate') {
    const w = sel.filter(waiting); if (!w.length) throw new Error('These punishments are not waiting any more.');
    const n = punNow(now, C); if (n) throw new Error(`${n.owner}'s punishment is running (${fmtDur(n.left / 60000)} left). You can activate yours after it ends.`);
    w.forEach(p => { p.st = 'run'; p.act = now; delete p.due; }); C.punRun = { owner: a.by, ids: w.map(p => p.id), from: now }; return w;
  }
  if (a.act === 'terminate') {
    const n = punNow(now, C); const r = sel.filter(p => p.st === 'run' && (!n || !n.done.includes(p.id))); if (!r.length) throw new Error('None of these is running.');
    if (!n) return [];
    const stopAll = r.some(p => p.id === n.cur.id);
    for (const id of C.punRun.ids) { const p = find(id); if (!p) continue;
      if (n.done.includes(id)) { p.st = 'done'; p.end = p.end || now; }
      else if (stopAll || r.includes(p)) { p.st = 'cancel'; p.term = true; p.end = now; p.endBy = a.by + (a.override ? ' (desk override)' : ''); if (a.why) p.why = a.why; } }
    if (stopAll) C.punRun = null; else C.punRun.ids = C.punRun.ids.filter(id => find(id).st === 'run');
    return r;
  }
  throw new Error('Unknown action');
}
/* 🕊 full pardon (Dad's desk): every punishment that has not been served ends now (waiting, 🎲 secret, running), every day until o.to is excused
   (no sessions needed: no missed sessions, no logic, no alerts), and the robot adds no penalty that would land on a pardon day. CFG.pardon = {from, to, by, why, at, n} */
function pardonAll(C, o) {                                   // o: {to: 'YYYY-MM-DD' last pardoned day, by, why, now}; returns the punishments it ended
  const now = o.now || Date.now(), today = ymd(new Date(now)), by = o.by || 'Dad', tag = by + ' (pardon)', out = [];
  if (!o.to || o.to < today) throw new Error('Pick the last day of the pardon (today or later).');
  C.puns = C.puns || []; punTidy(C, now);
  const st = new Map(C.puns.map(p => [p.id, punState(p, now, C)]));
  for (const p of C.puns) { const s = st.get(p.id);
    if (s === 'done' && p.st === 'run') { p.st = 'done'; p.end = p.end || now; }
    else if (['wait', 'sched', 'queued', 'active'].includes(s)) { if (s === 'active' || s === 'queued') p.term = true; p.st = 'cancel'; p.end = now; p.endBy = tag; p.why = o.why || 'Full pardon'; out.push(p); } }
  C.punRun = null;
  C.excused = C.excused || {}; const added = [];
  for (let d = today; d <= o.to && added.length < 62; d = addDays(d, 1)) if (!C.excused[d]) { C.excused[d] = `🕊 Pardon (${by})`; added.push(d); }
  C.pardon = { from: today, to: o.to, by, why: o.why || '', at: now, n: out.length, added };
  sendMsg(C, { kind: 'gift', by, title: '🕊 Full pardon!', text: `${out.length ? `All your punishments are cancelled (${out.length}). ` : ''}No sessions needed and no penalties until ${new Date(o.to + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}.${o.why ? ' ' + o.why : ''}` });
  return out;
}
function pardonEnd(C, now = Date.now()) {                    // ends the pardon early: from tomorrow the normal rules are back (today stays pardoned)
  const P = C.pardon; if (!P) return; const today = ymd(new Date(now));
  (P.added || []).forEach(d => { if (d > today && C.excused?.[d]?.startsWith('🕊')) delete C.excused[d]; });
  C.pardon = { ...P, to: today, ended: now };
}
const pardonOn = (C = CFG, d = ymd()) => !!(C?.pardon && d >= C.pardon.from && d <= C.pardon.to);
/* ⛔ penalties for missed sessions (CFG.pen, set ONLY on Dad's desk). Each session he missed on day D = one penalty on D + 1 (at most `max` a day).
   The 🤖 robot (Shredder Guard repo → .github/workflows/robot.yml runs tools/robot.js every 30 min) adds them after midnight as Dad's punishments
   with a secret start time (p.due) in his free time: not sleep time, not school / training / tutor (CFG.busy). one of 5 tiers (10–30 min) is chosen by chance (penChances).
   Shredder Guard needs nothing new: a punishment with p.due starts by itself (punSched ↔ Pun.java), with its type's video. */
const PEN_TIERS = [{ k: 'easy', icon: '🟢', name: 'Easy', min: 10, w: 5 }, { k: 'light', icon: '🟡', name: 'Light', min: 15, w: 4 }, { k: 'mid', icon: '🟠', name: 'Middle', min: 20, w: 3 },
  { k: 'tough', icon: '🟤', name: 'Tough', min: 25, w: 2 }, { k: 'hard', icon: '🔴', name: 'Hard', min: 30, w: 1 }];   // w: how often, 0 never … 5 very often (Dad: the shorter, the likelier)
const PEN_W = [[0, 'never'], [1, 'very rare'], [2, 'rare'], [3, 'normal'], [4, 'often'], [5, 'very often']];
const PEN_DEF = { on: false, from: '', max: 3, gap: 30, tell: true, owner: 'Dad', early: '07:00', late: '22:00', warn: 40, esc: true, bonus: 0, tiers: {} };   // warn: ⏰ last-chance message N min before a session closes (0 = off) · esc: 📈 2 days in a row = Hard more likely, 3+ = always Hard · bonus: 🌟 coins for a clean week (0 = off)   // early / late: never before / after, even without sleep time   // tiers: {easy: {min, type (Studio punishment id), w (chance)}}
function penCfg(C = CFG) {
  const p = { ...PEN_DEF, ...(C?.pen || {}) };
  p.tiers = Object.fromEntries(PEN_TIERS.map(t => { const s = { ...(p.tiers?.[t.k] || {}) }; if ((p.wv || 0) < 2) delete s.w;   // weights saved before the 0–5 scale (wv 2) are ignored
    return [t.k, { ...t, type: 'pen-' + t.k, ...s }]; }));   // Studio types pen-easy / pen-mid / pen-hard = the penalty videos
  return p;
}
// 🏫 busy time each week: CFG.busy = [[{from, to, what}] × 7] (0 = Sunday): school, training, tutor. No penalty starts or runs then.
const busyDay = (C, w) => (Array.isArray(C?.busy?.[w]) ? C.busy[w] : []).filter(b => b && b.from && b.to);
// 📅 one-off busy times (Mom / Dad in the remote): CFG.busyOnce = [{id, day, from, to, what, by}]. Only the penalties' times move, never their number.
const busyAt = (C, ms) => { const d = new Date(ms), m = d.getHours() * 60 + d.getMinutes(), dy = ymd(d), inside = b => { const a = hm(b.from), e = hm(b.to); return a <= e ? m >= a && m < e : m >= a || m < e; };
  return busyDay(C, d.getDay()).some(inside) || (C?.busyOnce || []).some(b => b && b.day === dy && b.from && b.to && inside(b)); };
function penFree(C, day) {                                   // his free time on a day: [[fromMs, toMs]] (awake, not busy)
  const night = { ...CFG_DEFAULT.control.night, ...(C.control?.night || {}) }, [y, mo, d] = day.split('-').map(Number), out = [], P = penCfg(C), e0 = hm(P.early || '00:00');
  let e1 = hm(P.late || '00:00') || 1440; if (e1 <= e0) e1 = 1440;   // "until 00:00" = until midnight; a window that makes no sense = the whole day
  for (let m = e0; m < Math.min(1440, e1); m++) { const t = new Date(y, mo - 1, d, 0, m).getTime(), free = !asleepAt(night, t) && !busyAt(C, t), last = out[out.length - 1];
    if (!free) continue; if (last && last[1] === t) last[1] = t + 60000; else out.push([t, t + 60000]); }
  return out;
}
function penTier(P, rnd, streak = 1) {                       // 📈 streak = days in a row with a missed session: 2 = the longest 2× as likely, the shortest half; 3+ = always the longest
  const L = penChances(P, streak); let x = rnd(); for (const t of L) { if ((x -= t.p) < 0) return t; } return L[L.length - 1] || P.tiers.easy; }
function penChances(P, streak = 1) {                       // [{...tier, p}] the real chance of each tier (robot, desk and remote use this one)
  const on = PEN_TIERS.map(t => P.tiers[t.k]).filter(t => t.w > 0 && t.min > 0); if (!on.length) return [];
  if (P.esc && streak >= 3) { const h = on.reduce((a, t) => t.min > a.min ? t : a); return [{ ...h, p: 1 }]; }   // 3+ days in a row: the longest one
  const n = on.length, W = on.map((t, i) => t.w * (P.esc && streak === 2 && n > 1 ? .5 * 4 ** (i / (n - 1)) : 1)), sum = W.reduce((a, w) => a + w, 0);   // 2 in a row: the shortest ×0.5 … the longest ×2
  return on.map((t, i) => ({ ...t, p: W[i] / sum }));
}
function penPlan(C, day, n, rnd = Math.random, now = Date.now(), streak = 1, skip = '') {   // n penalties on `day`: [{k, icon, name, min, type, due}]
  const P = penCfg(C);
  const taken = (C.puns || []).filter(p => p.st === 'wait' && p.due && p.id !== skip).map(p => [p.due, p.due + p.min * 60000]);   // never close to another secret one
  return Array.from({ length: n }, () => { const T = penTier(P, rnd, streak), due = penPlace(C, day, T.min * 60000, taken, rnd, now); taken.push([due, due + T.min * 60000]); return { ...T, due }; })
    .sort((a, b) => a.due - b.due);
}
function penPlace(C, day, ms, taken, rnd, now) {             // one secret start time for ms of penalty on `day` (or the day after), away from `taken`
  const P = penCfg(C), gap = Math.max(0, P.gap) * 60000, soon = Math.ceil(now / 60000) * 60000 + 10 * 60000;
  const free = [day, addDays(day, 1)].map(d => penFree(C, d).map(([a, b]) => [Math.max(a, soon), b]).filter(([a, b]) => b > a));
  {
    let due = null;
    for (const F of free) {                                  // that day first; only if it has no room left, the day after
      const ok = []; for (const [a, b] of F) for (let t = a; t + ms <= b; t += 60000) if (taken.every(([x, y]) => t + ms + gap <= x || t >= y + gap)) ok.push(t);
      if (ok.length) { due = ok[Math.floor(rnd() * ok.length)]; break; }
    }
    if (due === null) { const aw = penFree({ ...C, busy: [], pen: { ...(C.pen || {}), early: '', late: '' } }, day).filter(([a, b]) => b > soon);   // no free time at all: any awake time that day, never at night
      due = aw.length ? Math.max(aw[0][0], soon) : (free[1][0] || [soon])[0];
      for (let i = 0; i < 20; i++) { const hit = taken.find(([x, y]) => !(due + ms + gap <= x || due >= y + gap)); if (!hit) break; due = hit[1] + gap; } }   // after the others, never on top of them
    return due;
  }
}
const penFits = (C, p) => { const F = penFree(C, ymd(new Date(p.due))); return F.some(([a, b]) => p.due >= a && p.due + p.min * 60000 <= b); };
function penReplan(C, now = Date.now(), rnd = Math.random) {   // 📅 a busy time was added later: secret penalties that now fall into it move (same day if possible)
  const moved = [];
  for (const p of (C.puns || []).filter(p => p.auto && p.st === 'wait' && p.due > now + 120000 && !penFits(C, p))) {
    const taken = (C.puns || []).filter(q => q.st === 'wait' && q.due && q.id !== p.id).map(q => [q.due, q.due + q.min * 60000]);
    const due = penPlace(C, ymd(new Date(p.due)), p.min * 60000, taken, rnd, now); if (due !== p.due) { moved.push({ id: p.id, from: p.due, to: due }); p.due = due; }
  }
  return moved;
}
function penStreak(C, day, missed) {                       // days in a row with a missed session, ending on `day`
  if (!missed) return 0; let n = 1;
  for (let d = addDays(day, -1); C.penDone?.[d]?.missed > 0 && n < 30; d = addDays(d, -1)) n++;
  return n;
}
const penMissed = d => dayStatus(d, new Date(`${addDays(d, 1)}T12:00`)).filter(s => s === 'missed').length;   // uses CFG / LOG
/* 🧠 daily logic: CFG.odd.daily = logic tasks he must do each day (0 = off), from CFG.odd.dailyFrom. Not done = one more missed session (a penalty the next day). */
const logicDaily = (C = CFG) => { const O = C?.odd || {}; return O.on !== false && O.daily > 0 ? { n: Math.round(O.daily), from: O.dailyFrom || '' } : null; };
const logicDone = d => LOG.filter(x => x.kind === 'odd' && x.day === d).reduce((a, x) => a + (x.n || 0), 0);   // uses LOG
const logicMissed = (d, C = CFG) => { const L = logicDaily(C); return L && (!L.from || d >= L.from) && !C.excused?.[d] && logicDone(d) < L.n ? 1 : 0; };
function penApply(C, day, missed, o = {}) {                 // day = the day he missed them; adds the penalties for the next day. o: {now, rnd, types, logic: 1 = his 🧠 logic was not done (counted in missed)}
  const now = o.now || Date.now(), P = penCfg(C), at = addDays(day, 1), n = pardonOn(C, at) ? 0 : Math.max(0, Math.min(missed, P.max));   // 🕊 none during a pardon
  C.puns = C.puns || []; punTidy(C, now);
  const name = t => { const s = (o.types || []).find(x => x.id === t.type); return s?.name || `${t.icon} ${t.name} penalty`; };
  const streak = penStreak(C, day, missed), lg = o.logic ? 1 : 0, ses = missed - lg;
  const why = [ses ? `${ses} missed session${ses === 1 ? '' : 's'}` : '', lg ? 'logic not done' : ''].filter(Boolean).join(' + ');
  const add = penPlan(C, at, n, o.rnd || Math.random, now, streak).map((t, i) => ({ id: `p-a${day.replace(/-/g, '')}${i}`, type: t.type || 'pen-' + t.k, name: name(t), owner: P.owner,
    min: t.min, at: now, st: 'wait', due: t.due, auto: day, tier: t.k, note: `${why} on ${day}` }));
  C.puns.push(...add);
  C.penDone = Object.fromEntries([...Object.entries(C.penDone || {}), [day, { missed, n, at: now, ...(lg ? { logic: 1 } : {}), ...(streak > 1 ? { streak } : {}) }]].sort().slice(-40));
  if (add.length && P.tell) sendMsg(C, { kind: 'msg', by: P.owner, title: `⛔ ${add.length} penalt${add.length === 1 ? 'y' : 'ies'} today`,
    text: `Yesterday: ${why}. How long? Open Word Shredder and pull the lever 🎰 to see. ${add.length === 1 ? 'It starts' : 'They start'} by surprise in your free time today.${P.esc && streak >= 3 ? ` ${streak} days in a row: only the longest now.` : P.esc && streak === 2 ? ' 2 days in a row: longer ones are more likely.' : ''}` });
  // 🌟 a clean week: 7 days in a row without a missed session (since penalties started) → bonus coins, once per 7 days
  if (!missed && P.bonus > 0) { const week = Array.from({ length: 7 }, (_, i) => addDays(day, -i));
    if (week.every(d => C.penDone?.[d] && C.penDone[d].missed === 0 && (!P.from || d >= P.from)) && !(C.penBonus && C.penBonus > addDays(day, -7))) {
      C.bank = [...(C.bank || []), { id: 'b-pen' + day.replace(/-/g, ''), at: now, amount: Math.round(P.bonus), note: '🌟 Clean week: no missed session' }]; C.penBonus = day; o.bonus = P.bonus;
      sendMsg(C, { kind: 'gift', by: P.owner, title: `🌟 Clean week! +${Math.round(P.bonus)} coins`, text: '7 days without a missed session. No penalties, and a bonus. Keep it going!' }); } }
  return add;
}
/* ⏰ last chance: N min before a session window closes and it is not done, a message pops up on his phone (the robot sends it). CFG.penWarned = {day: [slot]} */
function penWarn(C, now = Date.now()) {                     // uses CFG / LOG (his sessions); returns the slots warned now
  const P = penCfg(C), d = new Date(now), today = ymd(d); if (!P.on || !P.warn || (P.from && today < P.from)) return [];
  const st = dayStatus(today, d), m = d.getHours() * 60 + d.getMinutes(), done = C.penWarned?.[today] || [], out = [];
  st.forEach((s, i) => { const sl = C.slots?.[i]; if (s !== 'open' || !sl || done.includes(i)) return; const left = hm(sl.to) - m; if (left > 0 && left <= P.warn) out.push(i); });
  if (!out.length) return out;
  C.penWarned = Object.fromEntries([...Object.entries(C.penWarned || {}).filter(([k]) => k >= addDays(today, -3)), [today, [...done, ...out]]]);
  for (const i of out) sendMsg(C, { kind: 'msg', by: P.owner, title: `⏰ Last chance: ${C.slots[i].from}–${C.slots[i].to} session`,
    text: `It closes at ${C.slots[i].to} and it is not done yet. Miss it = a penalty tomorrow. Open Word Shredder now!` });
  return out;
}
const penToday = (C = CFG, d = ymd()) => (C.puns || []).filter(p => p.auto && p.auto === addDays(d, -1));   // today's penalties (for yesterday)
/* 📬 mailbox: letters from Mom / Dad (CFG.mail, last 40): {id, at, by, title, text, urgent}. A new one pops up on his phone as a 📦 delivery
   (Shredder Guard shows it as a message with the Studio "mailbox" video; Word Shredder opens the box). He reads them in 📬 Mailbox; read times → log/state.json mailRead. */
function mailSend(C, m, url) {                              // m: {by, title, text, urgent, quiz: [{q, a: [right, wrong, wrong]}]}
  const quiz = (m.urgent && Array.isArray(m.quiz) ? m.quiz : []).map(x => ({ q: String(x.q || '').trim().slice(0, 200), a: (x.a || []).map(s => String(s || '').trim().slice(0, 80)).filter(Boolean).slice(0, 3) })).filter(x => x.q && x.a.length >= 2).slice(0, 3);
  const L = { id: 'l-' + uid().slice(0, 8), at: Date.now(), by: m.by, title: String(m.title || '').slice(0, 120), text: String(m.text || '').slice(0, 4000), urgent: !!m.urgent, ...(quiz.length ? { quiz } : {}) };   // 🧠 quiz: he answers before he can accept
  C.mail = [...(C.mail || []), L].slice(-40);
  sendMsg(C, { kind: 'msg', by: m.by, title: `${L.urgent ? '❗ URGENT · ' : ''}📬 A letter from ${m.by}`, text: `“${L.title}” — open Word Shredder → 📬 Mailbox to read it.`, ...(url ? { url, anim: 'mailbox' } : {}), mail: L.id });
  return L;
}
/* ⏱ live punishment clock (index + parent: keep both copies equal). A 60-minute kitchen timer on the frame picture (Studio → ⏱ Punishment clock, else img/punclock.webp):
   red = time left (all red while more than 60 min are left), the minute hand on the edge of the red, a ticking second hand, "PUNISHMENT TIME: h:mm:ss" on the sign.
   It stands still with "⏸ Sleep time" during sleep time. When it ends the ice cracks and Mom's / Dad's "punishment: unlocked" video plays.
   A page puts <div data-pclock></div> where pclkShow() is true and sets PCLK.media(key) (clock · mom_pun_off · dad_pun_off → URL) and PCLK.redraw(). */
const PCLK = { run: null, end: null, media: () => '', redraw: () => {}, mount: () => {} };   // mount: the page shows the clock where it belongs (a punishment just started)
const PCLK_G = { cx: 415, cy: 432.5, r: 229, sx: 417, sy: 764 };                   // the dial and the sign in the frame picture (830 × 865)
const pclkShow = () => !!((CFG && punNow()) || (PCLK.end && !PCLK.end.done) || (PCLK.run && Date.now() - PCLK.run.at < 5000));
const pclkFmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
function pclkFlake() {   // ❄ the cap in the middle
  const { cx, cy } = PCLK_G; let d = '';
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, p = (r, da = 0) => `${(cx + r * Math.sin(a + da)).toFixed(1)} ${(cy - r * Math.cos(a + da)).toFixed(1)}`;
    d += `M${cx} ${cy}L${p(25)}M${p(15)}L${p(22, .38)}M${p(15)}L${p(22, -.38)}`; }
  return `<circle cx="${cx}" cy="${cy}" r="17" fill="#0e3550" stroke="#bfeaff" stroke-width="2"/><path d="${d}" stroke="#fff" stroke-width="3.2" stroke-linecap="round" fill="none"/><circle cx="${cx}" cy="${cy}" r="4" fill="#fff"/>`;
}
function pclkHTML() {
  const { cx, cy, r, sx, sy } = PCLK_G;
  return `<div class="pclk"><img src="${esc(PCLK.media('clock') || 'img/punclock.webp')}" alt="" onerror="this.onerror=null;this.src='img/punclock.webp'"><svg viewBox="0 0 830 865" aria-hidden="true">
    <defs><radialGradient id="pclk-rg"><stop offset="0" stop-color="#ff5a4a" stop-opacity=".45"/><stop offset=".8" stop-color="#e01a2a" stop-opacity=".62"/><stop offset="1" stop-color="#b0001a" stop-opacity=".78"/></radialGradient></defs>
    <path class="pclk-red" fill="url(#pclk-rg)" stroke="#ff8b7d" stroke-width="3" d=""/>
    <g class="pclk-hands"><g class="pclk-min"><path d="M${cx - 9} ${cy + 22}L${cx - 5} ${cy - r * .8}L${cx} ${cy - r * .9}L${cx + 5} ${cy - r * .8}L${cx + 9} ${cy + 22}Z" fill="#1d1208" stroke="#f3d9a6" stroke-width="2.5"/></g>
      <g class="pclk-sec"><line x1="${cx}" y1="${cy + 40}" x2="${cx}" y2="${cy - r * .93}" stroke="#ff2b3a" stroke-width="4" stroke-linecap="round"/><circle cx="${cx}" cy="${cy + 40}" r="7" fill="#ff2b3a"/></g>
      ${pclkFlake()}</g>
    <g class="pclk-crack"></g><circle class="pclk-flash" cx="${cx}" cy="${cy}" r="${r}"/>
    <text class="pclk-t" x="${sx}" y="${sy}" text-anchor="middle" dominant-baseline="central"></text></svg></div>`;
}
function pclkCrack() {   // jagged cracks from a point near the middle, and a ring of them round it
  const { cx, cy, r } = PCLK_G, ox = cx + 18, oy = cy - 26; let s = 7, d = [];
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 11; i++) { let a = i / 11 * Math.PI * 2 + rnd() * .4, x = ox, y = oy, p = `M${x} ${y}`;
    for (let k = 1; k <= 6; k++) { const rr = r * k / 6 * (.88 + rnd() * .14); a += (rnd() - .5) * .5; x = ox + rr * Math.sin(a); y = oy - rr * Math.cos(a); p += `L${x.toFixed(1)} ${y.toFixed(1)}`; }
    d.push(p); }
  let ring = ''; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2, rr = r * (.34 + rnd() * .1); ring += `${i ? 'L' : 'M'}${(ox + rr * Math.sin(a)).toFixed(1)} ${(oy - rr * Math.cos(a)).toFixed(1)}`; }
  d.push(ring);
  return d.map((p, i) => `<path d="${p}" style="animation-delay:${(i * .06).toFixed(2)}s"/>`).join('');
}
function pclkFree(el) {   // 🔓 after the cracks: the owner's "punishment: unlocked" video, then the page goes back to normal
  const E = PCLK.end, u = PCLK.media(E.owner === 'Mom' ? 'mom_pun_off' : 'dad_pun_off'), fin = () => { if (!E.done) { E.done = true; PCLK.redraw(); } };
  el.innerHTML = `<div class="pclk-free">${u ? `<video src="${esc(u)}" autoplay muted playsinline></video>` : '<div class="pclk-free-t">🔓</div>'}<b>🔓 Punishment over: you're free!</b></div>`;
  const v = el.querySelector('video'); if (v) { v.addEventListener('ended', () => setTimeout(fin, 1500)); v.addEventListener('error', () => setTimeout(fin, 4000)); v.play().catch(() => {}); }
  setTimeout(fin, v ? 30000 : 6000);
}
function pclkTick() {
  if (typeof CFG === 'undefined' || !CFG) return;
  const now = Date.now(), n = punNow(now);
  if (n) { PCLK.run = { owner: n.owner, at: now }; PCLK.end = null; }
  else if (PCLK.run) { if (now - PCLK.run.at < 5000) PCLK.end = { owner: PCLK.run.owner, at: now }; PCLK.run = null; }
  const els = document.querySelectorAll('[data-pclock]'); if (!els.length) { if (n) PCLK.mount(); return; }
  const { cx, cy, r } = PCLK_G;
  for (const el of els) {
    if (!el.firstElementChild) el.innerHTML = pclkHTML();
    if (PCLK.end) {
      if (PCLK.end.done) { el.innerHTML = ''; continue; }
      if (el.dataset.ph === 'end') continue; el.dataset.ph = 'end';
      const left = 2600 - (now - PCLK.end.at), box = el.querySelector('.pclk');
      if (left <= 0 || !box) { pclkFree(el); continue; }
      box.querySelector('.pclk-crack').innerHTML = pclkCrack(); const t = box.querySelector('.pclk-t'); t.removeAttribute('textLength'); t.textContent = '🔓 TIME IS UP!'; box.classList.add('broken');
      setTimeout(() => { if (el.isConnected) pclkFree(el); }, left);
      continue;
    }
    if (!n) continue;
    const night = { ...CFG_DEFAULT.control.night, ...(CFG.control?.night || {}) }, asleep = asleepAt(night, now);
    const f = Math.min(1, n.left / 3600000), a = f * 2 * Math.PI, sec = Math.ceil(n.left / 1000) % 60;
    const red = el.querySelector('.pclk-red');
    red.setAttribute('d', f >= .9999 ? `M${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx - .01} ${cy - r}Z` : f <= 0 ? '' : `M${cx} ${cy}L${cx} ${cy - r}A${r} ${r} 0 ${f > .5 ? 1 : 0} 1 ${(cx + r * Math.sin(a)).toFixed(2)} ${(cy - r * Math.cos(a)).toFixed(2)}Z`);
    el.querySelector('.pclk-min').setAttribute('transform', `rotate(${(f * 360).toFixed(2)} ${cx} ${cy})`);
    el.querySelector('.pclk-sec').setAttribute('transform', `rotate(${(360 - sec * 6) % 360} ${cx} ${cy})`);
    const t = el.querySelector('.pclk-t'), txt = asleep ? `⏸ SLEEP TIME · ${pclkFmt(n.left)}` : `PUNISHMENT TIME: ${pclkFmt(n.left)}`;
    if (t.textContent !== txt) { t.textContent = txt; t.setAttribute('textLength', 388); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); t.classList.toggle('zz', asleep); }
    el.querySelector('.pclk').classList.toggle('asleep', asleep);
  }
}
setInterval(() => { try { pclkTick(); } catch {} }, 1000);
/* 🔒 one place for every phone action (Dad's desk and the remotes); C = the rules being changed (the same object as CFG)
   a: {act: lock | unlock | lockFor | lockUntil | freeFor | study | off, min, until, by, tell, text, anim, url} */
function phoneAct(C, a) {
  const now = Date.now(), c = { ...ctlCfg(), ...(C.control || {}) };
  let m = null;
  if (a.act === 'lock') { Object.assign(c, { mode: 'lock', by: a.by, lockUntil: 0, freeUntil: 0 }); m = { kind: 'lock', title: `🔒 ${a.by} locked your phone` }; }
  else if (a.act === 'lockFor' || a.act === 'lockUntil') {
    const until = a.act === 'lockFor' ? now + Math.max(1, a.min) * 60000 : a.until;
    Object.assign(c, { lockUntil: until, lockBy: a.by, freeUntil: 0 }); if (c.mode === 'lock') c.mode = c.normal && c.normal !== 'lock' ? c.normal : 'off';
    m = { kind: 'lock', until, title: `🔒 ${a.by} locked your phone until ${hhmm(until)}${a.act === 'lockFor' ? ` (${fmtDur(a.min)})` : ''}` };
  } else if (a.act === 'unlock') {
    Object.assign(c, { mode: c.mode === 'lock' ? (c.normal && c.normal !== 'lock' ? c.normal : 'off') : c.mode, lockUntil: 0 });
    m = { kind: 'unlock', title: `🔓 ${a.by} unlocked your phone` };
  } else if (a.act === 'freeFor') { c.freeUntil = Math.max(now, c.freeUntil || 0) + Math.max(1, a.min) * 60000; m = { kind: 'gift', min: a.min, title: `🎁 ${a.by} gave you ${fmtDur(a.min)}` }; }
  else if (a.act === 'study' || a.act === 'off') {
    Object.assign(c, { mode: a.act, normal: a.act, by: a.by, lockUntil: 0 });
    m = a.act === 'study' ? { kind: 'msg', title: `📘 ${a.by}: English first, then your phone` } : { kind: 'unlock', title: `🔓 ${a.by}: your phone is free` };
  }
  C.control = c;
  if (m && (a.tell || a.text || a.anim)) sendMsg(C, { ...m, by: a.by, text: a.text, anim: a.anim || '', url: a.url || '' });
}
function sendMsg(C, m) {   // m: {kind: gift | no | lock | msg, by, text, anim, url, min, coins}
  const title = m.kind === 'gift' ? `🎁 ${m.by} gave you ${m.min} min${m.coins ? ` for ${fullCoins(m.coins)} coins` : ''}` : m.kind === 'no' ? `❌ ${m.by} said no` : m.kind === 'lock' ? `🔒 ${m.by} locked your phone` : `💬 ${m.by}`;
  C.msgs = [...(C.msgs || []), { id: 'm-' + uid().slice(0, 8), at: Date.now(), title, ...m, text: String(m.text || '').slice(0, 200) }].slice(-60);   // the remotes move older ones to log/messages-archive.json
}
const MSG_ANIM_RX = { unlock: /unlock|free|yes|happy|party/i, gift: /gift|present|time|yes|bonus|reward|party|celebr|win/i, no: /\bno\b|nope|declin|sad|sorry|fail/i, lock: /lock|block|stop|yeti|ban|angry/i, msg: /hello|\bhi\b|love|heart|message|wave/i };
function msgAnimDefault(kind, anims) { let v = ''; try { v = localStorage.getItem('ws-anim-' + kind) || ''; } catch {} if (v === '-' ) return ''; if (v && anims?.[v]) return v; return Object.keys(anims || {}).find(n => MSG_ANIM_RX[kind]?.test(n)) || ''; }
const msgAnimSelect = (kind, anims) => { const cur = msgAnimDefault(kind, anims), names = Object.keys(anims || {}).sort((a, b) => a.localeCompare(b));
  return names.length ? `<select class="msg-anim-pick" data-kind="${kind}"><option value="">🎞️ no animation</option>${names.map(n => `<option ${n === cur ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>` : ''; };
const msgAnimRemember = (kind, n) => { try { localStorage.setItem('ws-anim-' + kind, n || '-'); } catch {} };
function askAnswer(C, q, o) {   // o: {ok, min, coins, by, text, anim, url}; C is the rules object being changed
  const now = Date.now(), min = o.ok ? Math.max(1, Math.round(o.min || q.ask || 15)) : 0, coins = o.ok ? Math.max(0, Math.round(o.coins || 0)) : 0;
  C.askOk = { ...(C.askOk || {}), [q.id]: { ok: !!o.ok, min, coins, by: o.by, at: now } };
  if (o.ok) { const c = { ...CFG_DEFAULT.control, ...(C.control || {}) }; C.control = { ...c, freeUntil: Math.max(now, c.freeUntil || 0) + min * 60000 }; }
  sendMsg(C, { kind: o.ok ? 'gift' : 'no', by: o.by, min, coins, text: o.text, anim: o.anim || '', url: o.url || '' });
}
const ctlCfg = () => { const d = CFG_DEFAULT.control, c = CFG.control || {}; return { ...d, ...c, night: { ...d.night, ...(c.night || {}) }, earn: { ...d.earn, ...(c.earn || {}) }, protect: { ...d.protect, ...(c.protect || {}) }, apps: { ...(c.apps || {}) } }; };
/* 🪟 pop-up behaviour on his phone (rules → pop.{kind}), set in Dad's desk → 📱 Phone and in the parent remotes.
   The same table is in Shredder Guard (Pop.java) and in index.html / admin.html / parent.html: keep them equal.
   stay: clip = until the video ends · secs = for a set time · whole = as long as the night / lock / punishment lasts · close = until it is closed
   close: none = he can't · ok = OK button · pin = Mom's / Dad's PIN (Shredder Guard only) · okSec: -1 = after the video
   again (night / lock / punishment): never · screen = each time the screen turns on · every = every N minutes */
const POP_KINDS = [
  { k: 'night', icon: '🌙', name: 'Night window', hint: 'Sleep time starts. Video: 🌙 goodnight.mp4', state: true, guard: true },
  { k: 'morning', icon: '☀️', name: 'Good morning', hint: 'Sleep time ends; the first time he switches the screen on. Video: ☀️ Goodmorning.mp4', guard: true },
  { k: 'lock', icon: '🔒', name: 'Lock window', hint: 'While his phone is locked (Lock now, lock for / until, English first, no game time left). Video: 🔒 LOCK ON. Never while he is doing a session.', state: true, guard: true },
  { k: 'pun', icon: '⛔', name: 'Punishment window', hint: 'While a punishment runs. Video: the punishment\'s own (Studio → ⛔ Punishments), else Mom\'s / Dad\'s "punishment: locked"', state: true, guard: true },
  { k: 'alert', icon: '🚨', name: 'English-time alert', hint: 'How often it comes: Rules → 🚨 Strict alerts. "▶ Start my English" is always there.', guard: true, app: true },
  { k: 'yeti', icon: '🧊', name: 'Blocked app (Yeti)', hint: 'He tries to open a paused app', guard: true },
  { k: 'cheat', icon: '🚫', name: 'Cheating caught', hint: 'Guard caught a trick', guard: true },
  { k: 'msg', icon: '💬', name: 'Messages', hint: 'From Mom / Dad: messages, yes / no answers, gifts, lock / unlock notes', guard: true, app: true },
  { k: 'reward', icon: '🏆', name: 'Reward pop-up', hint: 'In Word Shredder: he takes the reward or says no, so it stays until he answers', app: true, answer: true },
  { k: 'penalty', icon: '⚠️', name: 'Penalty pop-up', hint: 'In Word Shredder: the fine, the reason and his new balance', app: true },
];
const POP_BASE = { on: true, stay: 'clip', secs: 30, close: 'none', okSec: 3, again: 'never', every: 15, loop: false, sound: true };
const POP_DEF = {
  night: { secs: 1800, okSec: 5 }, morning: { secs: 10 },
  lock: { on: false, stay: 'secs', secs: 60, okSec: 5, again: 'screen', loop: true, sound: false },
  pun: { on: false, stay: 'secs', secs: 60, okSec: 5, again: 'screen', loop: true },
  alert: { stay: 'close', secs: 60, close: 'ok', okSec: -1 },
  msg: { stay: 'close', secs: 20, close: 'ok', okSec: 3, loop: true },
  reward: { stay: 'close', close: 'ok', okSec: 0, loop: true, sound: false },
  penalty: { stay: 'close', secs: 15, close: 'ok', okSec: 0, loop: true, sound: false },
};
const popKind = k => POP_KINDS.find(x => x.k === k);
function popCfg(k, C = CFG) {
  const K = popKind(k) || {}, p = { ...POP_BASE, ...(POP_DEF[k] || {}), ...(C?.pop?.[k] || {}) };
  if (p.stay === 'whole' && !K.state) p.stay = 'close';
  if (p.stay === 'close' && p.close === 'none') p.close = 'ok';           // "until it is closed" needs a way to close it
  if (!K.state) p.again = 'never';
  if (K.answer) { p.on = true; p.stay = 'close'; p.close = 'ok'; }
  return p;
}
const ctlDefault = p => ['dialer', 'contacts', 'messaging', 'mms', 'camera', 'deskclock', 'clock', '.maps', 'com.whatsapp', 'com.android.chrome', 'org.chromium.webapk', 'calculator', 'com.android.settings', 'com.wordshredder'].some(a => p.includes(a)) ? 'always' : 'rules';
// 🎮 earned game time: English minutes today × rate (+ a daily base), up to the cap; used = minutes in apps that follow the rules (Guard counts them)
const englishMinutes = (d = ymd()) => LOG.filter(x => x.day === d && x.ok && !x.quit && x.kind !== 'exam' && x.kind !== 'spot' && x.kind !== 'odd').reduce((a, x) => a + Math.min(x.kind === 'story' ? 8 : x.kind === 'speak' ? 3 : 60, Math.round((x.end - x.start) / 60000)), 0);
function earnState(used) { const e = ctlCfg().earn, english = englishMinutes(), earned = Math.min(e.cap, Math.round(e.base + english * e.rate)); return { english, earned, used: used ?? null, left: used == null ? null : Math.max(0, earned - used) }; }
// ❓ what opens the phone again (same words as Shredder Guard's lock window: Control.hint)
function ctlHint(why) {
  if (!why) return '';
  if (why === 'Sleep time') return 'It opens by itself in the morning. Calls and the alarm still work.';
  if (/punishment/.test(why)) return 'It ends by itself when the clock runs out.';
  if (why === 'English first') return 'Do your English session in Word Shredder: the phone opens as soon as it counts.';
  if (why === 'No game time left') return 'Every English session that counts earns more game time.';
  if (/ until /.test(why)) return 'It opens by itself at that time. Only Mom or Dad can open it sooner.';
  if (/locked/.test(why)) return 'Only Mom or Dad can open it.';
  return '';
}
function ctlWhy(now = clock(), used = null) {
  const c = ctlCfg(), pn = punNow();
  if (pn) return `${pn.owner}'s punishment: ${pn.cur.name} · ${fmtDur(pn.left / 60000)} left`;   // ⛔ beats free time and every unlock
  if (Date.now() < (c.freeUntil || 0)) return null;
  if (c.mode === 'lock') return `${c.by || 'Dad'} locked the phone`;
  if (Date.now() < (c.lockUntil || 0)) return `${c.lockBy || 'Dad'} locked the phone until ${hhmm(c.lockUntil)}`;
  if (asleepAt(c.night, +now)) return 'Sleep time';
  if (c.mode === 'study' && !excused(ymd(now))) { const done = new Set(sessOn(ymd(now)).filter(x => x.slot >= 0).map(x => x.slot)); if (CFG.slots.some((s, i) => nowMin(now) >= hm(s.from) && !done.has(i))) return 'English first'; }
  if (c.earn.on && used != null && earnState(used).left <= 0) return 'No game time left';
  return null;
}
/* ---------- 🔑 several signers: Dad's master key + one key per parent remote.
   Only rules signed with the master key may change the list of parent keys (CFG.keys); his phone, Dad's desk and the remotes
   remember the list from the last master-signed rules, so a removed remote can't put itself back. ---------- */
const keysSig = ks => JSON.stringify((ks || []).map(k => [k.id, k.pub?.x, k.pub?.y]).sort());
async function verifyAny(file, masterPub, trusted) {
  if (!file) return null;
  if (!file.kid || file.kid === 'master') { const cfg = await verifyRules(file, masterPub); return cfg ? { cfg, by: 'master' } : null; }
  const k = (trusted || []).find(x => x.id === file.kid); if (!k) return null;
  const cfg = await verifyRules(file, k.pub);
  return cfg && keysSig(cfg.keys) === keysSig(trusted) ? { cfg, by: k.name || 'parent' } : null;
}
/* ---------- 🔐 the master key, encrypted with Dad's password, kept in the private repo ---------- */
async function passKey(pass, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function sealKey(obj, pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await passKey(pass, salt), new TextEncoder().encode(JSON.stringify(obj)));
  return { v: 1, at: Date.now(), salt: b64.enc(salt), iv: b64.enc(iv), data: b64.enc(data) };
}
async function openKey(box, pass) {
  try { const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64.dec(box.iv) }, await passKey(pass, b64.dec(box.salt)), b64.dec(box.data)); return JSON.parse(new TextDecoder().decode(plain)); }
  catch { return null; }
}
// When the newest rules come from a remote this device doesn't know yet: find Dad's newest master-signed rules in the history and take its list of remotes
async function masterKeysFromHistory(gh, masterPub) {
  try {
    const list = await gh.commits('rules.json');
    for (const c of list.slice(0, 30)) {
      const t = await gh.textAt('rules.json', c.sha); let file = null; try { file = JSON.parse(t); } catch {}
      if (file && (!file.kid || file.kid === 'master')) { const cfg = await verifyRules(file, masterPub); if (cfg) return cfg.keys || []; }
    }
  } catch {}
  return null;
}
/* ---------- 🔔 alerts on Mom's and Dad's phones (free ntfy app, a secret topic only you know) ---------- */
const notifyCfg = () => { const d = CFG_DEFAULT.notify, n = CFG.notify || {}; return { ...d, ...n, ev: { ...d.ev, ...(n.ev || {}) } }; };
async function notify(ev, title, message, tags = [], priority = 3) {
  const n = notifyCfg(); if (!n.on || !n.topic || n.ev[ev] === false) return false;
  try { const r = await fetch(n.server.replace(/\/$/, ''), { method: 'POST', body: JSON.stringify({ topic: n.topic, title, message, tags, priority }) }); return r.ok; } catch { return false; }
}
/* =========================================================
   B1 grammar course: 5 topics, each opening with a short recap of the A2 form it needs.
   Item types:  C(question with ___, right answer, [options incl. the right one], ru)   choose
                T(question with ___, answer or [accepted answers], ru)                   type the gap
                O(sentence, ru)                                                          build the sentence from tiles
   Rules: *word* = bold. Lines split with \n.
   ========================================================= */
const C = (q, a, o, ru = '') => ({ t: 'c', q, a, o, ru });
const T = (q, a, ru = '') => ({ t: 't', q, a: [].concat(a), ru });
const O = (a, ru = '') => ({ t: 'o', a, ru });
const GRAMMAR = [
{ id: 'pp', icon: '⏳', title: 'Present Perfect', ru: 'Present Perfect: опыт и связь с настоящим', extra: ['did', 'has', 'have', 'was'], units: [
  { id: 'pp0', recap: true, title: 'Recap: the 3rd form', ruTitle: 'Повторяем: 3-я форма глагола',
    en: 'Every verb has 3 forms: *go – went – gone*.\nThe 3rd form (past participle) is used in the Present Perfect and the Passive.\nRegular verbs: *+ed* (play – played – played).\nIrregular verbs: learn them! (Your 🔁 Irregular verbs help here.)',
    ru: 'У каждого глагола 3 формы: *go – went – gone*.\n3-я форма (причастие) нужна для Present Perfect и пассива.\nПравильные глаголы: *+ed* (play – played – played).\nНеправильные нужно выучить (тренируй их в 🔁 Irregular verbs).',
    ex: [['see – saw – *seen*', 'видеть'], ['eat – ate – *eaten*', 'есть'], ['work – worked – *worked*', 'работать']],
    items: [T('go – went – ___', 'gone', 'идти, ехать'), T('see – saw – ___', 'seen', 'видеть'), C('eat – ate – ___', 'eaten', ['eaten', 'ate', 'eated'], 'есть (кушать)'), T('do – did – ___', 'done', 'делать'),
      C('write – wrote – ___', 'written', ['written', 'wrote', 'writed'], 'писать'), T('be – was/were – ___', 'been', 'быть'), C('play – played – ___', 'played', ['played', 'plaid', 'playen'], 'играть'),
      T('take – took – ___', 'taken', 'брать'), C('buy – bought – ___', 'bought', ['bought', 'buyed', 'boughten'], 'покупать'), T('break – broke – ___', 'broken', 'ломать')] },
  { id: 'pp1', title: 'have / has + 3rd form', ruTitle: 'Форма: have / has + 3-я форма',
    en: 'Present Perfect = *have / has + 3rd form*.\nI / you / we / they *have* (I\'ve) seen · he / she / it *has* (she\'s) seen.\nNegative: *haven\'t / hasn\'t* + 3rd form.\nQuestion: *Have* you seen…? *Has* she seen…?\nIt is about the result now: I have lost my keys (= I don\'t have them now).',
    ru: 'Present Perfect = *have / has + 3-я форма*.\nI / you / we / they *have* · he / she / it *has*.\nОтрицание: *haven\'t / hasn\'t* + 3-я форма.\nВопрос: *Have* you…? *Has* she…?\nВажен результат сейчас: I have lost my keys = я потерял ключи (и их сейчас нет).',
    ex: [['She *has finished* her homework.', 'Она сделала домашку.'], ['We *haven\'t seen* this film.', 'Мы не смотрели этот фильм.'], ['*Have* you *called* Grandma?', 'Ты позвонил бабушке?']],
    items: [C('She ___ her homework.', 'has finished', ['has finished', 'have finished', 'finished has'], 'Она сделала домашнее задание.'), C('We ___ a new snowboard.', 'have bought', ['have bought', 'has bought', 'have buyed'], 'Мы купили новый сноуборд.'),
      T('My dad ___ (lose) his keys.', 'has lost', 'Папа потерял ключи.'), T('They ___ (go) to the beach.', 'have gone', 'Они ушли на пляж.'), C('___ you finished the game?', 'Have', ['Have', 'Has', 'Did have'], 'Ты закончил игру?'),
      C('He ___ seen this film.', "hasn't", ["hasn't", "haven't", "didn't"], 'Он не смотрел этот фильм.'), O('I have lost my phone.', 'Я потерял телефон.'), T('It ___ (start) to snow.', 'has started', 'Пошёл снег.'),
      O('Has she called you?', 'Она тебе звонила?'), T('I ___ (not / eat) breakfast today.', ["haven't eaten", 'have not eaten'], 'Я сегодня не завтракал.')] },
  { id: 'pp2', title: 'ever / never: life experience', ruTitle: 'ever / never: жизненный опыт',
    en: 'Use the Present Perfect for experiences in your life, *without saying when*.\n*Have you ever…?* = at any time in your life.\n*never* = not one time.\nShort answers: Yes, I *have*. / No, I *haven\'t*.\nDon\'t add yesterday / last year here!',
    ru: 'Present Perfect — для опыта в жизни, *без указания когда*.\n*Have you ever…?* = когда-нибудь в жизни.\n*never* = ни разу.\nКраткие ответы: Yes, I *have*. / No, I *haven\'t*.\nНе добавляй yesterday / last year!',
    ex: [['Have you *ever* been to China?', 'Ты когда-нибудь был в Китае?'], ['I have *never* seen a real bear.', 'Я ни разу не видел настоящего медведя.'], ['Yes, I *have*.', 'Да, был.']],
    items: [C('Have you ___ been to China?', 'ever', ['ever', 'never', 'yet'], 'Ты когда-нибудь был в Китае?'), C('I have ___ seen snow in Nha Trang.', 'never', ['never', 'ever', 'already'], 'Я никогда не видел снега в Нячанге.'),
      T('She ___ (never / ride) a horse.', 'has never ridden', 'Она никогда не ездила на лошади.'), C('Have you ever eaten sushi? – Yes, I ___.', 'have', ['have', 'did', 'am'], 'Ты когда-нибудь ел суши? – Да.'),
      C('Has he ever won a race? – No, he ___.', "hasn't", ["hasn't", "didn't", "haven't"], 'Он когда-нибудь выигрывал гонку? – Нет.'), O('Have you ever seen a panda?', 'Ты когда-нибудь видел панду?'),
      T('I ___ (never / be) to Moscow.', 'have never been', 'Я никогда не был в Москве.'), O('My sister has never played this game.', 'Моя сестра никогда не играла в эту игру.'),
      C('This is the best pizza I have ___ eaten!', 'ever', ['ever', 'never', 'yet'], 'Это лучшая пицца, которую я когда-либо ел!'), T('Have you ever ___ (try) snowboarding?', 'tried', 'Ты когда-нибудь пробовал сноуборд?')] },
  { id: 'pp3', title: 'already / yet / just', ruTitle: 'already / yet / just',
    en: '*just* = a moment ago: I have *just* eaten.\n*already* = sooner than expected: She has *already* left.\n*yet* = in questions and negatives, at the END: Have you finished *yet*? I haven\'t finished *yet*.\njust / already go between have and the 3rd form.',
    ru: '*just* = только что: I have *just* eaten.\n*already* = уже (раньше, чем ждали): She has *already* left.\n*yet* = в вопросах и отрицаниях, В КОНЦЕ: Have you finished *yet*? (уже?) I haven\'t finished *yet*. (ещё не)\njust / already ставятся между have и 3-й формой.',
    ex: [['The bus has *just* left.', 'Автобус только что ушёл.'], ['I have *already* done it.', 'Я уже это сделал.'], ['Have you done it *yet*?', 'Ты уже сделал?']],
    items: [C('I have ___ finished my homework. Can I play now?', 'already', ['already', 'yet', 'ever'], 'Я уже сделал домашку. Можно поиграть?'), C('Have you done your homework ___?', 'yet', ['yet', 'already', 'just'], 'Ты уже сделал домашку?'),
      C("He hasn't called me ___.", 'yet', ['yet', 'already', 'just'], 'Он мне ещё не позвонил.'), C('The bus has ___ left. You missed it by one minute!', 'just', ['just', 'yet', 'ever'], 'Автобус только что ушёл. Ты опоздал на минуту!'),
      T('I ___ (just / wake) up.', 'have just woken', 'Я только что проснулся.'), O("We haven't eaten yet.", 'Мы ещё не поели.'), O('She has already left.', 'Она уже ушла.'),
      C("Is the film good? – I don't know, I haven't seen it ___.", 'yet', ['yet', 'already', 'just'], 'Фильм хороший? – Не знаю, ещё не смотрел.'), T('They ___ (already / buy) the tickets.', 'have already bought', 'Они уже купили билеты.'),
      C('Look! It has ___ started to snow!', 'just', ['just', 'yet', 'ever'], 'Смотри! Только что пошёл снег!')] },
  { id: 'pp4', title: 'for / since: from then until now', ruTitle: 'for / since: с тех пор и до сейчас',
    en: 'Started in the past and *still true now*: I have lived here for 3 years (and I still live here).\n*for* + a period: for 3 years, for two hours, for a long time.\n*since* + the starting point: since 2020, since Monday, since I was six.\nQuestion: *How long have you…?*',
    ru: 'Началось в прошлом и *продолжается сейчас*: I have lived here for 3 years = я живу здесь 3 года (и сейчас тоже).\n*for* + срок: for 3 years, for two hours.\n*since* + точка начала: since 2020, since Monday, since I was six.\nВопрос: *How long have you…?* = Как долго ты…?',
    ex: [['I have lived in Nha Trang *for* three years.', 'Я живу в Нячанге три года.'], ['She has known him *since* 2021.', 'Она знает его с 2021 года.'], ['*How long* have you had this phone?', 'Как давно у тебя этот телефон?']],
    items: [C('I have lived in Nha Trang ___ three years.', 'for', ['for', 'since', 'ago'], 'Я живу в Нячанге три года.'), C('She has known him ___ 2021.', 'since', ['since', 'for', 'ago'], 'Она знает его с 2021 года.'),
      C('We have been here ___ Monday.', 'since', ['since', 'for', 'ago'], 'Мы здесь с понедельника.'), C('He has played the guitar ___ a long time.', 'for', ['for', 'since', 'ago'], 'Он давно играет на гитаре.'),
      T('I ___ (know) Max since I was six.', 'have known', 'Я знаю Макса с шести лет.'), C('How long ___ you had this phone?', 'have', ['have', 'did', 'are'], 'Как давно у тебя этот телефон?'),
      T('My dad ___ (be) a surveyor for fifteen years.', 'has been', 'Папа работает геодезистом пятнадцать лет.'), O('I have had this bike since my birthday.', 'У меня этот велосипед с дня рождения.'),
      C("They haven't seen their grandma ___ the summer.", 'since', ['since', 'for', 'ago'], 'Они не видели бабушку с лета.'), O('How long have you lived here?', 'Как долго ты здесь живёшь?')] },
  { id: 'pp5', title: 'Present Perfect or Past Simple?', ruTitle: 'Present Perfect или Past Simple?',
    en: '*Past Simple* = a finished time: yesterday, last week, in 2020, two days ago, When…?\n*Present Perfect* = no time, or still connected to now: ever, never, already, yet, just, for, since.\nI *have been* to China. → I *went* to China last year.\nNever: "I have seen him yesterday" ✗',
    ru: '*Past Simple* = законченное время: yesterday, last week, in 2020, two days ago, When…?\n*Present Perfect* = время не названо или связь с настоящим: ever, never, already, yet, just, for, since.\nI *have been* to China. → I *went* to China last year.\nНельзя: "I have seen him yesterday" ✗',
    ex: [['I *went* to China last year.', 'Я ездил в Китай в прошлом году.'], ['I *have been* to China twice.', 'Я был в Китае дважды.'], ['When *did* you arrive?', 'Когда ты приехал?']],
    items: [C('I ___ to China last year.', 'went', ['went', 'have gone', 'have been'], 'Я ездил в Китай в прошлом году.'), C('Have you ever ___ to China?', 'been', ['been', 'went', 'go'], 'Ты когда-нибудь был в Китае?'),
      C('She ___ her phone yesterday.', 'lost', ['lost', 'has lost', 'have lost'], 'Она вчера потеряла телефон.'), C('When ___ you arrive?', 'did', ['did', 'have', 'has'], 'Когда ты приехал?'),
      T('Two days ago we ___ (go) to the mountains.', 'went', 'Два дня назад мы ездили в горы.'), T('I ___ (never / see) a real bear.', 'have never seen', 'Я никогда не видел настоящего медведя.'),
      C('He ___ in Moscow since 2019.', 'has lived', ['has lived', 'lived', 'lives'], 'Он живёт в Москве с 2019 года.'), C('In 2022 we ___ to Vietnam.', 'moved', ['moved', 'have moved', 'has moved'], 'В 2022 году мы переехали во Вьетнам.'),
      O('I saw him yesterday.', 'Я видел его вчера.'), O('Have you ever met a famous person?', 'Ты когда-нибудь встречал знаменитость?')] },
] },
{ id: 'cd', icon: '🔀', title: 'Conditionals', ru: 'Условные предложения (если…)', extra: ['will', 'would', 'is'], units: [
  { id: 'cd0', recap: true, title: 'Recap: will and would', ruTitle: 'Повторяем: will и would',
    en: '*will* + verb = real future: It *will* rain tomorrow. I\'*ll* help you. (won\'t = will not)\n*would* + verb = imagined, "-бы": I *would* buy a car (if I had money). (wouldn\'t = would not)\nYou also need the past simple: have → *had*, go → *went*, be → *was / were*.',
    ru: '*will* + глагол = реальное будущее: It *will* rain tomorrow. (won\'t = will not)\n*would* + глагол = воображаемое, "бы": I *would* buy a car = я бы купил машину.\nЕщё нужен past simple: have → *had*, go → *went*, be → *was / were*.',
    ex: [['I *will* call you tonight.', 'Я позвоню тебе вечером.'], ['I *would* like a hot chocolate.', 'Я бы хотел горячий шоколад.'], ['have → *had*', 'иметь → имел']],
    items: [C('Tomorrow it ___ snow in the mountains.', 'will', ['will', 'would', 'is'], 'Завтра в горах пойдёт снег.'), C("Don't worry, I ___ help you.", 'will', ['will', 'would', 'am'], 'Не волнуйся, я тебе помогу.'),
      C('With a million dollars I ___ buy a house by the sea.', 'would', ['would', 'will', 'am'], 'С миллионом долларов я бы купил дом у моря.'), T("I ___ be late, I promise! (not)", ["won't", 'will not'], 'Я не опоздаю, обещаю!'),
      T('Past simple of "have": ___', 'had', 'иметь → имел'), T('Past simple of "go": ___', 'went', 'идти → шёл'), T('Past simple of "be" (I / he): ___', 'was', 'быть → был'),
      C('I ___ love to visit Japan one day.', 'would', ['would', 'will', 'am'], 'Я бы очень хотел однажды побывать в Японии.'), O('I will call you tonight.', 'Я позвоню тебе вечером.'), O('I would like a hot chocolate.', 'Я бы хотел горячий шоколад.')] },
  { id: 'cd1', title: 'Zero conditional: always true', ruTitle: 'Zero conditional: всегда правда',
    en: 'Facts and rules that are *always true*.\n*If / When + present simple, present simple.*\nIf you heat ice, it *melts*.\nIf it rains, the roads *get* wet.',
    ru: 'Факты и правила, которые *всегда верны*.\n*If / When + present simple, present simple.*\nIf you heat ice, it *melts*. = Если нагреть лёд, он тает.',
    ex: [['If you heat ice, it *melts*.', 'Если нагреть лёд, он тает.'], ['If you *press* this button, the light turns on.', 'Если нажать кнопку, включается свет.']],
    items: [C('If you heat ice, it ___.', 'melts', ['melts', 'will melted', 'melted'], 'Если нагреть лёд, он тает.'), C('If it ___, the roads get wet.', 'rains', ['rains', 'rained', 'will rain'], 'Если идёт дождь, дороги мокрые.'),
      T('If you mix red and white, you ___ (get) pink.', 'get', 'Если смешать красный и белый, получится розовый.'), C('Water ___ at 100 degrees if you heat it.', 'boils', ['boils', 'boiled', 'would boil'], 'Вода кипит при 100 градусах.'),
      T('If my dog ___ (see) a cat, it barks.', 'sees', 'Если моя собака видит кошку, она лает.'), C("If you don't eat, you ___ hungry.", 'get', ['get', 'got', 'would get'], 'Если не есть, становишься голодным.'),
      O('If you press this button, the light turns on.', 'Если нажать эту кнопку, включается свет.'), T("Plants die if they ___ (not / get) water.", ["don't get", 'do not get'], 'Растения погибают, если не получают воду.'),
      C('When I am tired, I ___ to bed early.', 'go', ['go', 'went', 'would go'], 'Когда я устаю, я рано ложусь спать.'), O('If you fall in the snow, you get cold.', 'Если упадёшь в снег, становится холодно.')] },
  { id: 'cd2', title: 'First conditional: real future', ruTitle: 'First conditional: реальное будущее',
    en: 'Something that can *really* happen in the future.\n*If + present simple, will + verb.*\nIf it *rains*, we *will stay* at home.\nNo "will" after if! ✗ If it will rain…\nYou can swap the parts: We will stay at home if it rains.',
    ru: 'То, что *реально* может случиться в будущем.\n*If + present simple, will + глагол.*\nIf it *rains*, we *will stay* at home. = Если пойдёт дождь, мы останемся дома.\nПосле if НЕТ will! ✗ If it will rain…',
    ex: [['If I *pass* the test, I *will get* a present.', 'Если сдам тест, получу подарок.'], ['What *will* you *do* if it *snows*?', 'Что будешь делать, если пойдёт снег?']],
    items: [C('If it rains tomorrow, we ___ at home.', 'will stay', ['will stay', 'stay', 'would stay'], 'Если завтра будет дождь, мы останемся дома.'), C('If you ___ hard, you will pass the test.', 'study', ['study', 'will study', 'studied'], 'Если будешь стараться, сдашь тест.'),
      T('If I see Max, I ___ (tell) him.', 'will tell', 'Если увижу Макса, скажу ему.'), T('If you ___ (not / hurry), you will miss the bus.', ["don't hurry", 'do not hurry'], 'Если не поторопишься, опоздаешь на автобус.'),
      C('She will be angry if you ___ late.', 'are', ['are', 'will be', 'were'], 'Она рассердится, если ты опоздаешь.'), O('If I pass the test, I will get a present.', 'Если я сдам тест, я получу подарок.'),
      T('We ___ (go) skiing if there is enough snow.', 'will go', 'Мы поедем кататься, если будет достаточно снега.'), C("If he ___ his homework, he won't play games.", "doesn't do", ["doesn't do", "won't do", "didn't"], 'Если он не сделает домашку, не будет играть.'),
      O('What will you do if it snows?', 'Что ты будешь делать, если пойдёт снег?'), T('If you ___ (eat) all that cake, you will feel sick.', 'eat', 'Если съешь весь торт, тебе станет плохо.')] },
  { id: 'cd3', title: 'Second conditional: imagined', ruTitle: 'Second conditional: воображаемое',
    en: 'Something *imagined* or unlikely (not real now).\n*If + past simple, would + verb.*\nIf I *had* a million dollars, I *would buy* an island.\nWith be use *were*: If I *were* you… (was is OK when speaking).',
    ru: 'Что-то *воображаемое*, нереальное сейчас. По-русски: "если бы…, то бы…".\n*If + past simple, would + глагол.*\nIf I *had* a million dollars, I *would buy* an island. = Если бы у меня был миллион, я бы купил остров.\nС be: If I *were* you… = На твоём месте…',
    ex: [['If I *had* more time, I *would* practise every day.', 'Если бы у меня было больше времени, я бы занимался каждый день.'], ['If I *were* you, I *would* study more.', 'На твоём месте я бы занимался больше.']],
    items: [C('If I had a million dollars, I ___ an island.', 'would buy', ['would buy', 'will buy', 'bought'], 'Если бы у меня был миллион, я бы купил остров.'), C('If I ___ a bird, I would fly to China.', 'were', ['were', 'am', 'will be'], 'Если бы я был птицей, я бы улетел в Китай.'),
      T('If she ___ (have) more time, she would learn Japanese.', 'had', 'Если бы у неё было больше времени, она бы учила японский.'), T('If I lived in the mountains, I ___ (snowboard) every day.', 'would snowboard', 'Если бы я жил в горах, катался бы каждый день.'),
      C('What would you do if you ___ a famous YouTuber?', 'were', ['were', 'are', 'will be'], 'Что бы ты делал, если бы был известным ютубером?'), O('If I were you, I would study more.', 'На твоём месте я бы занимался больше.'),
      T('If we ___ (not / have) school, we would play all day.', ["didn't have", 'did not have'], 'Если бы не было школы, мы бы играли весь день.'), C('He ___ be so tired if he went to bed earlier.', "wouldn't", ["wouldn't", "won't", "doesn't"], 'Он бы не был таким уставшим, если бы ложился раньше.'),
      O('If I could fly, I would visit every country.', 'Если бы я умел летать, я бы побывал в каждой стране.'), C('If dogs ___ talk, what would they say?', 'could', ['could', 'can', 'will'], 'Если бы собаки умели говорить, что бы они сказали?')] },
  { id: 'cd4', title: 'Which conditional?', ruTitle: 'Какое условие выбрать?',
    en: 'Ask yourself:\nAlways true? → *Zero*: present + present.\nCan really happen? → *First*: present + will.\nJust a dream? → *Second*: past + would.',
    ru: 'Спроси себя:\nВсегда правда? → *Zero*: present + present.\nМожет реально случиться? → *First*: present + will.\nТолько мечта? → *Second*: past + would.',
    ex: [['If you drop an egg, it *breaks*.', 'Zero'], ['If it is sunny, we *will go* to the beach.', 'First'], ['If I *had* a dog, I *would* walk it every day.', 'Second']],
    items: [C('If you put paper in a fire, it ___.', 'burns', ['burns', 'would burn', 'burned'], 'Если положить бумагу в огонь, она горит.'), C('If it snows tomorrow, we ___ a snowman.', 'will make', ['will make', 'would make', 'made'], 'Если завтра пойдёт снег, мы слепим снеговика.'),
      C('If I ___ a dragon, I would fly to school.', 'had', ['had', 'have', 'will have'], 'Если бы у меня был дракон, я бы летал в школу.'), C('If you ___ me, I will help you.', 'call', ['call', 'called', 'will call'], 'Если позвонишь, я помогу.'),
      T('If I ___ (be) a teacher, I would give no homework.', ['were', 'was'], 'Если бы я был учителем, я бы не задавал домашку.'), T('If you study, you ___ (get) good marks.', ['will get', 'get'], 'Если будешь учиться, получишь хорошие оценки.'),
      O('If I had a dog, I would walk it every day.', 'Если бы у меня была собака, я бы гулял с ней каждый день.'), O('If it is sunny, we will go to the beach.', 'Если будет солнечно, мы пойдём на пляж.'),
      C('If you drop an egg, it ___.', 'breaks', ['breaks', 'would break', 'broke'], 'Если уронить яйцо, оно разбивается.'), C('I would be happy if Dad ___ me a new game.', 'bought', ['bought', 'buys', 'will buy'], 'Я был бы рад, если бы папа купил мне новую игру.')] },
] },
{ id: 'pv', icon: '🏗️', title: 'Passive Voice', ru: 'Пассивный залог (что-то делают / сделали)', extra: ['by', 'did', 'has'], units: [
  { id: 'pv0', recap: true, title: 'Recap: be + 3rd form', ruTitle: 'Повторяем: be + 3-я форма',
    en: 'The passive is built from *be* + 3rd form.\nbe now: *am / is / are* · be in the past: *was / were*.\n3rd forms: made, built, written, sold, found, stolen; regular verbs + ed (cleaned).',
    ru: 'Пассив строится из *be* + 3-я форма.\nbe сейчас: *am / is / are* · в прошлом: *was / were*.\n3-и формы: made, built, written, sold, found, stolen; правильные + ed (cleaned).',
    ex: [['They *were* at school.', 'Они были в школе.'], ['build – built – *built*', 'строить'], ['write – wrote – *written*', 'писать']],
    items: [C('They ___ at school yesterday.', 'were', ['were', 'was', 'are'], 'Вчера они были в школе.'), C('My phone ___ new. I got it today.', 'is', ['is', 'are', 'were'], 'Мой телефон новый. Я получил его сегодня.'),
      T('make – made – ___', 'made', 'делать'), T('build – built – ___', 'built', 'строить'), T('write – wrote – ___', 'written', 'писать'), T('sell – sold – ___', 'sold', 'продавать'),
      C('clean – cleaned – ___', 'cleaned', ['cleaned', 'clean', 'cleant'], 'убирать'), C('The windows ___ dirty last week.', 'were', ['were', 'was', 'are'], 'На прошлой неделе окна были грязными.'), T('steal – stole – ___', 'stolen', 'красть'), T('find – found – ___', 'found', 'находить')] },
  { id: 'pv1', title: 'Present passive: is / are + 3rd form', ruTitle: 'Пассив в настоящем: is / are + 3-я форма',
    en: 'Use the passive when the *thing* is more important than who does it.\n*am / is / are + 3rd form.*\nEnglish *is spoken* all over the world.\nThese phones *are made* in China.',
    ru: 'Пассив — когда важнее *предмет или действие*, а не тот, кто делает.\n*am / is / are + 3-я форма.*\nEnglish *is spoken* all over the world. = На английском говорят по всему миру.',
    ex: [['English *is spoken* here.', 'Здесь говорят по-английски.'], ['These phones *are made* in China.', 'Эти телефоны делают в Китае.'], ['The room *is cleaned* every day.', 'Комнату убирают каждый день.']],
    items: [C('English ___ all over the world.', 'is spoken', ['is spoken', 'speaks', 'is speak'], 'На английском говорят по всему миру.'), C('These phones ___ in China.', 'are made', ['are made', 'is made', 'make'], 'Эти телефоны делают в Китае.'),
      T('The room ___ (clean) every day.', 'is cleaned', 'Комнату убирают каждый день.'), T('Snowboards ___ (sell) in this shop.', 'are sold', 'В этом магазине продают сноуборды.'),
      C('Pho ___ with rice noodles.', 'is made', ['is made', 'makes', 'are made'], 'Фо готовят с рисовой лапшой.'), O('The bread is baked every morning.', 'Хлеб пекут каждое утро.'),
      T('Football ___ (play) in almost every country.', 'is played', 'В футбол играют почти в каждой стране.'), C('The letters ___ every morning.', 'are delivered', ['are delivered', 'is delivered', 'deliver'], 'Письма доставляют каждое утро.'),
      O('Our classroom is cleaned every evening.', 'Наш класс убирают каждый вечер.'), T('Many languages ___ (speak) in India.', 'are spoken', 'В Индии говорят на многих языках.')] },
  { id: 'pv2', title: 'Past passive: was / were + 3rd form', ruTitle: 'Пассив в прошлом: was / were + 3-я форма',
    en: '*was / were + 3rd form.*\nThis bridge *was built* in 2005.\nThe windows *were broken* by the storm.\nWho did it? Add *by …* (only if it matters).',
    ru: '*was / were + 3-я форма.*\nThis bridge *was built* in 2005. = Этот мост построили в 2005.\nКто сделал — *by …* (если это важно).',
    ex: [['The meeting *was cancelled* yesterday.', 'Встречу вчера отменили.'], ['My bike *was stolen*!', 'Мой велосипед украли!'], ['Harry Potter *was written* by J. K. Rowling.', '«Гарри Поттера» написала Дж. К. Роулинг.']],
    items: [C('This bridge ___ in 2005.', 'was built', ['was built', 'built', 'is built'], 'Этот мост построили в 2005 году.'), C('The meeting ___ yesterday.', 'was cancelled', ['was cancelled', 'cancelled', 'is cancelled'], 'Встречу вчера отменили.'),
      T('My bike ___ (steal) last night!', 'was stolen', 'Мой велосипед украли прошлой ночью!'), T('The windows ___ (break) by the storm.', 'were broken', 'Окна разбило бурей.'),
      C('The pizzas ___ in ten minutes.', 'were eaten', ['were eaten', 'was eaten', 'ate'], 'Пиццы съели за десять минут.'), O('The film was made in 2010.', 'Фильм сняли в 2010 году.'),
      T('Harry Potter ___ (write) by J. K. Rowling.', 'was written', '«Гарри Поттера» написала Дж. К. Роулинг.'), C('When ___ this castle built?', 'was', ['was', 'did', 'is'], 'Когда построили этот замок?'),
      O('The cake was eaten by the dog!', 'Торт съела собака!'), T('The tickets ___ (sell) in one hour.', 'were sold', 'Билеты продали за час.')] },
  { id: 'pv3', title: 'Active → passive, and "by"', ruTitle: 'Из актива в пассив, и "by"',
    en: 'Active: Dad *cooked* dinner.\nPassive: Dinner *was cooked* by Dad.\n1. The object goes first. 2. The verb becomes be + 3rd form. 3. The doer comes after *by* (or not at all).',
    ru: 'Актив: Dad *cooked* dinner. (Папа приготовил ужин.)\nПассив: Dinner *was cooked* by Dad. (Ужин был приготовлен папой.)\n1. Объект — в начало. 2. Глагол → be + 3-я форма. 3. Кто сделал — после *by* (или не говорим).',
    ex: [['Tom broke the window. → The window *was broken* by Tom.', 'Окно разбил Том.'], ['People speak Vietnamese here. → Vietnamese *is spoken* here.', 'Здесь говорят по-вьетнамски.']],
    items: [C('Tom broke the window. → The window ___ by Tom.', 'was broken', ['was broken', 'is broken', 'broke'], 'Окно разбил Том.'), C('People speak Vietnamese here. → Vietnamese ___ here.', 'is spoken', ['is spoken', 'was spoken', 'speaks'], 'Здесь говорят по-вьетнамски.'),
      O('The dinner was cooked by my mom.', 'Ужин приготовила мама.'), T('The dog ate my homework. → My homework ___ (eat) by the dog.', 'was eaten', 'Мою домашку съела собака.'),
      C('They clean the pool every day. → The pool ___ every day.', 'is cleaned', ['is cleaned', 'was cleaned', 'cleans'], 'Бассейн чистят каждый день.'), T('A storm destroyed the house. → The house ___ (destroy) by a storm.', 'was destroyed', 'Дом разрушила буря.'),
      O('This picture was painted by my sister.', 'Эту картину нарисовала моя сестра.'), C('The Mona Lisa was painted ___ Leonardo da Vinci.', 'by', ['by', 'from', 'with'], 'Мону Лизу написал Леонардо да Винчи.'),
      T('Millions of people watch this show. → This show ___ (watch) by millions of people.', 'is watched', 'Это шоу смотрят миллионы.'), C('Grandma made these cookies. → These cookies ___ by Grandma.', 'were made', ['were made', 'was made', 'made'], 'Это печенье испекла бабушка.')] },
] },
{ id: 'rs', icon: '💬', title: 'Reported Speech', ru: 'Косвенная речь (он сказал, что…)', extra: ['says', 'tell', 'do', 'is'], units: [
  { id: 'rs0', recap: true, title: 'Recap: one step back in time', ruTitle: 'Повторяем: шаг назад во времени',
    en: 'When you report what someone said, the verb usually moves *one step back*:\nam / is → *was* · are → *were*\nlike → *liked* · don\'t → *didn\'t*\nwill → *would* · can → *could*',
    ru: 'Когда пересказываешь чужие слова, глагол обычно сдвигается *на шаг назад*:\nam / is → *was* · are → *were*\nlike → *liked* · don\'t → *didn\'t*\nwill → *would* · can → *could*\n(По-русски так не делают: "Он сказал, что занят", а по-английски: he said he *was* busy.)',
    ex: [['is → *was*', ''], ['will → *would*', ''], ['can → *could*', '']],
    items: [C('is → ___', 'was', ['was', 'were', 'is'], 'есть → был'), C('are → ___', 'were', ['were', 'was', 'are'], ''), C('will → ___', 'would', ['would', 'will', 'was'], ''), C('can → ___', 'could', ['could', 'can', 'would'], ''),
      T('like → ___', 'liked', 'нравится → нравилось'), T('want → ___', 'wanted', 'хочу → хотел'), T('have (has) → ___', 'had', 'имею → имел'), T('go → ___', 'went', 'иду → шёл'),
      C("don't → ___", "didn't", ["didn't", "doesn't", "wasn't"], ''), C('am → ___', 'was', ['was', 'were', 'am'], '')] },
  { id: 'rs1', title: 'say or tell?', ruTitle: 'say или tell?',
    en: '*say* something: He *said* (that) he was tired.\n*tell* SOMEONE something: He *told me* (that) he was tired.\ntell always needs a person after it: told *me*, told *her*, told *Max*.',
    ru: '*say* — сказать что-то: He *said* (that) he was tired.\n*tell* — сказать КОМУ-ТО: He *told me* (that) he was tired.\nПосле tell всегда человек: told *me*, told *her*, told *Max*.',
    ex: [['She *said* that she was happy.', 'Она сказала, что счастлива.'], ['He *told me* that he was late.', 'Он сказал мне, что опаздывает.']],
    items: [C('She ___ me that she was busy.', 'told', ['told', 'said', 'says'], 'Она сказала мне, что занята.'), C('He ___ that he liked pizza.', 'said', ['said', 'told', 'tell'], 'Он сказал, что любит пиццу.'),
      C('Max ___ his mom that he was hungry.', 'told', ['told', 'said', 'say'], 'Макс сказал маме, что голоден.'), C('They ___ they were tired.', 'said', ['said', 'told', 'tell'], 'Они сказали, что устали.'),
      C('What did the teacher ___ to you?', 'say', ['say', 'tell', 'told'], 'Что тебе сказал учитель?'), C('Can you ___ me the time?', 'tell', ['tell', 'say', 'said'], 'Можешь сказать, который час?'),
      O('He told me that he was late.', 'Он сказал мне, что опаздывает.'), O('She said that she was happy.', 'Она сказала, что счастлива.'),
      T('My dad ___ (tell) me to do my homework.', 'told', 'Папа сказал мне сделать домашку.'), T('Anna ___ (say) that the film was boring.', 'said', 'Анна сказала, что фильм скучный.')] },
  { id: 'rs2', title: 'Reported statements', ruTitle: 'Пересказ утверждений',
    en: '"I *am* busy." → She said (that) she *was* busy.\nChange the person: I → he / she, my → his / her, we → they.\nMove the verb back: am → was, like → liked, will → would, can → could.',
    ru: '"I *am* busy." → She said (that) she *was* busy.\nМеняй лицо: I → he / she, my → his / her, we → they.\nСдвигай глагол назад: am → was, like → liked, will → would, can → could.',
    ex: [['"I *like* snow." → She said that she *liked* snow.', 'Она сказала, что любит снег.'], ['"I *will* call you." → He said that he *would* call me.', 'Он сказал, что позвонит мне.']],
    items: [C('"I am tired." → He said that he ___ tired.', 'was', ['was', 'is', 'were'], 'Он сказал, что устал.'), C('"I like snow." → She said that she ___ snow.', 'liked', ['liked', 'likes', 'like'], 'Она сказала, что любит снег.'),
      C('"I will call you." → He said that he ___ call me.', 'would', ['would', 'will', 'can'], 'Он сказал, что позвонит мне.'), C('"I can swim." → She said that she ___ swim.', 'could', ['could', 'can', 'would'], 'Она сказала, что умеет плавать.'),
      T('"We are hungry." → They said that they ___ hungry.', 'were', 'Они сказали, что голодны.'), T('"I don\'t know." → He said that he ___ know.', ["didn't", 'did not'], 'Он сказал, что не знает.'),
      T('"I have a cat." → She said that she ___ a cat.', 'had', 'Она сказала, что у неё есть кошка.'), O('He said that he was busy.', 'Он сказал, что занят.'),
      T('"I live in Nha Trang." → He said that he ___ in Nha Trang.', 'lived', 'Он сказал, что живёт в Нячанге.'), C('"My brother is ill." → She told me that ___ brother was ill.', 'her', ['her', 'my', 'his'], 'Она сказала мне, что её брат болеет.')] },
  { id: 'rs3', title: 'Time and place words', ruTitle: 'Слова времени и места',
    en: 'When you report later, some words change too:\ntoday → *that day* · tomorrow → *the next day* · yesterday → *the day before*\nnow → *then* · here → *there* · this → *that*',
    ru: 'При пересказе меняются и слова времени и места:\ntoday → *that day* · tomorrow → *the next day* · yesterday → *the day before*\nnow → *then* · here → *there* · this → *that*',
    ex: [['"I am busy *tomorrow*." → She told me that she was busy *the next day*.', 'Она сказала, что занята на следующий день.'], ['"We are *here*." → They said they were *there*.', '']],
    items: [C('tomorrow → ___', 'the next day', ['the next day', 'yesterday', 'today'], 'завтра → на следующий день'), C('yesterday → ___', 'the day before', ['the day before', 'the next day', 'that day'], 'вчера → накануне'),
      C('here → ___', 'there', ['there', 'here', 'where'], 'здесь → там'), C('now → ___', 'then', ['then', 'now', 'than'], 'сейчас → тогда'), C('today → ___', 'that day', ['that day', 'the next day', 'today'], 'сегодня → в тот день'),
      C('"I am busy tomorrow." → She told me that she was busy ___.', 'the next day', ['the next day', 'tomorrow', 'yesterday'], 'Она сказала, что занята на следующий день.'), C('"I like this game." → He said that he liked ___ game.', 'that', ['that', 'this', 'these'], 'Он сказал, что ему нравится та игра.'),
      O('She said that she was busy the next day.', 'Она сказала, что занята на следующий день.'), T('"We are here." → They said that they were ___.', 'there', 'Они сказали, что они там.'), T('"I am busy now." → He said that he was busy ___.', 'then', 'Он сказал, что тогда был занят.')] },
  { id: 'rs4', title: 'Reported questions', ruTitle: 'Пересказ вопросов',
    en: 'Yes / no question: "Are you OK?" → She asked *if* I *was* OK.\nWh- question: "Where do you live?" → He asked *where I lived*.\nNormal word order (I was, not was I), no do / did, no question mark.',
    ru: 'Вопрос да/нет: "Are you OK?" → She asked *if* I *was* OK. (if = ли)\nС вопросительным словом: "Where do you live?" → He asked *where I lived*.\nОбычный порядок слов (I was, а не was I), без do / did, без знака вопроса.',
    ex: [['"Are you hungry?" → Mom asked *if I was* hungry.', 'Мама спросила, голоден ли я.'], ['"Where do you live?" → He asked *where I lived*.', 'Он спросил, где я живу.']],
    items: [C('"Are you hungry?" → Mom asked ___ I was hungry.', 'if', ['if', 'that', 'what'], 'Мама спросила, голоден ли я.'), C('"Where do you live?" → He asked where I ___.', 'lived', ['lived', 'do live', 'live'], 'Он спросил, где я живу.'),
      C('"Can you swim?" → She asked if I ___ swim.', 'could', ['could', 'can', 'did'], 'Она спросила, умею ли я плавать.'), C('"What is your name?" → He asked what my name ___.', 'was', ['was', 'is', 'were'], 'Он спросил, как меня зовут.'),
      T('"Do you like pizza?" → She asked if I ___ pizza.', 'liked', 'Она спросила, люблю ли я пиццу.'), O('He asked me where I lived.', 'Он спросил меня, где я живу.'), O('She asked if I was tired.', 'Она спросила, устал ли я.'),
      C('Which one is correct? ___', 'He asked where I was.', ['He asked where I was.', 'He asked where was I.', 'He asked where I am?'], 'Он спросил, где я.'),
      T('"Is it cold?" → He asked if it ___ cold.', 'was', 'Он спросил, холодно ли.'), T('"Will you come?" → She asked if I ___ come.', 'would', 'Она спросила, приду ли я.')] },
] },
{ id: 'cx', icon: '🧩', title: 'Past tenses together', ru: 'Прошедшие времена вместе', extra: ['did', 'is', 'use'], units: [
  { id: 'cx0', recap: true, title: 'Recap: was / were + -ing', ruTitle: 'Повторяем: was / were + -ing',
    en: 'Past Continuous = *was / were + verb-ing*: I *was sleeping*, they *were playing*.\nIt means: in the middle of an action at a moment in the past.\nSpelling: run → *running*, swim → *swimming*, make → *making*, ride → *riding*.',
    ru: 'Past Continuous = *was / were + глагол-ing*: I *was sleeping* = я спал (в тот момент).\nДействие в процессе в определённый момент прошлого.\nПравописание: run → *running*, swim → *swimming*, make → *making*.',
    ex: [['I *was watching* TV at 8 o\'clock.', 'В 8 часов я смотрел телевизор.'], ['They *were playing* football.', 'Они играли в футбол.']],
    items: [C("I ___ watching TV at 8 o'clock.", 'was', ['was', 'were', 'am'], 'В 8 часов я смотрел телевизор.'), C('They ___ playing football.', 'were', ['were', 'was', 'is'], 'Они играли в футбол.'),
      T('run + ing → ___', 'running', 'бежать'), T('swim + ing → ___', 'swimming', 'плавать'), T('make + ing → ___', 'making', 'делать'), T('ride + ing → ___', 'riding', 'кататься'),
      C('We ___ sleeping when you called.', 'were', ['were', 'was', 'are'], 'Мы спали, когда ты позвонил.'), T('She ___ (read) a book at 9 pm.', 'was reading', 'В 9 вечера она читала книгу.'),
      O('I was playing a game.', 'Я играл в игру (в тот момент).'), T('The children ___ (laugh).', 'were laughing', 'Дети смеялись.')] },
  { id: 'cx1', title: 'was doing … when … did', ruTitle: 'Длинное действие + короткое',
    en: 'A long background action (*was / were + -ing*) is interrupted by a short action (*past simple*).\nI *was walking* home when it *started* to rain.\n*While* + the long action: *While* I *was sleeping*, the phone *rang*.',
    ru: 'Длинное фоновое действие (*was / were + -ing*) прерывает короткое (*past simple*).\nI *was walking* home when it *started* to rain. = Я шёл домой, когда начался дождь.\n*While* (пока) + длинное действие: *While* I *was sleeping*, the phone *rang*.',
    ex: [['I *was walking* home when it *started* to rain.', 'Я шёл домой, когда начался дождь.'], ['While I *was sleeping*, the cat *ate* my sandwich.', 'Пока я спал, кот съел мой бутерброд.']],
    items: [C('I was walking home when it ___ to rain.', 'started', ['started', 'was starting', 'starts'], 'Я шёл домой, когда начался дождь.'), C('While we ___ dinner, the lights went out.', 'were having', ['were having', 'had', 'have'], 'Пока мы ужинали, погас свет.'),
      T('She ___ (sleep) when the phone rang.', 'was sleeping', 'Она спала, когда зазвонил телефон.'), T('When I arrived, they ___ (play) cards.', 'were playing', 'Когда я пришёл, они играли в карты.'),
      C('He fell while he ___.', 'was snowboarding', ['was snowboarding', 'snowboarded', 'snowboards'], 'Он упал, когда катался на сноуборде.'), O('I was walking home when it started to rain.', 'Я шёл домой, когда начался дождь.'),
      T('I ___ (see) a dolphin while I was swimming.', 'saw', 'Я увидел дельфина, когда плавал.'), C('What ___ you doing at 10 last night?', 'were', ['were', 'was', 'did'], 'Что ты делал вчера в 10 вечера?'),
      O('While I was sleeping, the cat ate my sandwich.', 'Пока я спал, кот съел мой бутерброд.'), C('When the teacher ___ in, we were talking.', 'came', ['came', 'was coming', 'comes'], 'Когда вошёл учитель, мы разговаривали.')] },
  { id: 'cx2', title: 'used to: past habits', ruTitle: 'used to: раньше (а теперь нет)',
    en: '*used to + verb* = true or done often in the past, but *not now*.\nI *used to* be afraid of the dark (now I\'m not).\nNegative: *didn\'t use to*. Question: *Did* you *use to*…?',
    ru: '*used to + глагол* = раньше было или часто делалось, а *теперь нет*.\nI *used to* be afraid of the dark = Раньше я боялся темноты.\nОтрицание: *didn\'t use to*. Вопрос: *Did* you *use to*…?',
    ex: [['I *used to* be nervous about speaking English.', 'Раньше я стеснялся говорить по-английски.'], ['He *didn\'t use to* like vegetables.', 'Раньше он не любил овощи.']],
    items: [C('I ___ be afraid of dogs, but now I love them.', 'used to', ['used to', 'use to', 'was used'], 'Раньше я боялся собак, а теперь люблю их.'), C("We didn't ___ have a car.", 'use to', ['use to', 'used to', 'using'], 'Раньше у нас не было машины.'),
      C('___ you use to play with LEGO?', 'Did', ['Did', 'Do', 'Were'], 'Ты раньше играл в LEGO?'), T('My dad ___ live by the Black Sea.', 'used to', 'Папа раньше жил у Чёрного моря.'),
      O('I used to be nervous about speaking English.', 'Раньше я стеснялся говорить по-английски.'), T('She ___ have long hair, but now it is short.', 'used to', 'Раньше у неё были длинные волосы, а теперь короткие.'),
      O("He didn't use to like vegetables.", 'Раньше он не любил овощи.'), C('When I was five, I ___ to bed at 8 pm.', 'used to go', ['used to go', 'use to go', 'used to going'], 'Когда мне было пять, я ложился спать в 8.'),
      O('Did you use to live in Russia?', 'Ты раньше жил в России?'), T('There ___ be a shop here, but now it is a café.', 'used to', 'Раньше здесь был магазин, а теперь кафе.')] },
  { id: 'cx3', title: 'Past Perfect: had + 3rd form', ruTitle: 'Past Perfect: had + 3-я форма',
    en: '*had + 3rd form* = the action that happened *first*, before another past action.\nWhen I arrived at the station, the train *had* already *left*.\n(First the train left, then I arrived.)',
    ru: '*had + 3-я форма* = то, что случилось *раньше* другого действия в прошлом.\nWhen I arrived at the station, the train *had* already *left*. = Когда я приехал, поезд уже ушёл.\n(Сначала ушёл поезд, потом приехал я.)',
    ex: [['When I arrived, the train *had* already *left*.', 'Когда я приехал, поезд уже ушёл.'], ['I *had finished* my homework before Dad came home.', 'Я сделал домашку до прихода папы.']],
    items: [C('When I arrived, the train ___ already left.', 'had', ['had', 'has', 'was'], 'Когда я приехал, поезд уже ушёл.'), C('She was happy because she ___ the test.', 'had passed', ['had passed', 'has passed', 'passes'], 'Она была рада, потому что сдала тест.'),
      T('When we got to the cinema, the film ___ (start).', ['had started', 'had already started'], 'Когда мы пришли в кино, фильм уже начался.'), T('I ___ (never / see) snow before I went to Russia.', 'had never seen', 'До поездки в Россию я никогда не видел снега.'),
      O('When I arrived, the train had already left.', 'Когда я приехал, поезд уже ушёл.'), C("He couldn't play because he ___ his snowboard at home.", 'had left', ['had left', 'has left', 'leaves'], 'Он не мог кататься, потому что оставил сноуборд дома.'),
      T('After she ___ (finish) her homework, she went out.', 'had finished', 'Сделав домашку, она пошла гулять.'), O('I had finished my homework before Dad came home.', 'Я сделал домашку до прихода папы.'),
      C('"When Mom came home, I had cleaned my room." What happened first? ___', 'I cleaned my room', ['I cleaned my room', 'Mom came home'], 'Что случилось раньше?'), T('They were tired because they ___ (walk) all day.', 'had walked', 'Они устали, потому что шли весь день.')] },
] },
];
/* ---------- 📗 Grammar, second set: 10 more questions per unit (they join the unit's first 10; ids continue .10–.19) ---------- */
const GRAMMAR_MORE = {
  pp0: [T('come – came – ___', 'come', 'приходить'), C('swim – swam – ___', 'swum', ['swum', 'swam', 'swimmed'], 'плавать'), T('give – gave – ___', 'given', 'давать'),
    C('ride – rode – ___', 'ridden', ['ridden', 'rode', 'rided'], 'кататься'), T('make – made – ___', 'made', 'делать, создавать'), C('fly – flew – ___', 'flown', ['flown', 'flew', 'flied'], 'летать'),
    T('speak – spoke – ___', 'spoken', 'говорить'), C('watch – watched – ___', 'watched', ['watched', 'watchen', 'wotch'], 'смотреть'), T('forget – forgot – ___', 'forgotten', 'забывать'),
    C('win – won – ___', 'won', ['won', 'winned', 'wan'], 'побеждать')],
  pp1: [C('My friends ___ to the cinema.', 'have gone', ['have gone', 'has gone', 'have went'], 'Мои друзья ушли в кино.'), C('Mom ___ a cake for us.', 'has made', ['has made', 'have made', 'has make'], 'Мама испекла нам торт.'),
    T('We ___ (finish) the project.', 'have finished', 'Мы закончили проект.'), T('Oh no! I ___ (break) my glasses.', 'have broken', 'О нет! Я разбил очки.'),
    C('___ he found his phone?', 'Has', ['Has', 'Have', 'Did'], 'Он нашёл свой телефон?'), C('They ___ arrived yet.', "haven't", ["haven't", "hasn't", "didn't"], 'Они ещё не приехали.'),
    O('She has cut her hair.', 'Она подстриглась.'), T('The shop ___ (close). We can\'t go in.', 'has closed', 'Магазин закрылся. Мы не можем войти.'),
    O('Have you seen my keys?', 'Ты видел мои ключи?'), T('Max ___ (not / call) me.', ["hasn't called", 'has not called'], 'Макс мне не позвонил.')],
  pp2: [C('Have you ever ___ a camel?', 'ridden', ['ridden', 'rode', 'ride'], 'Ты когда-нибудь катался на верблюде?'), C('My grandma has ___ used a smartphone.', 'never', ['never', 'ever', 'yet'], 'Бабушка никогда не пользовалась смартфоном.'),
    T('Have you ever ___ (eat) a durian?', 'eaten', 'Ты когда-нибудь ел дуриан?'), C('Has your dad ever been to Japan? – Yes, he ___.', 'has', ['has', 'have', 'is'], 'Твой папа был в Японии? – Да.'),
    C('I have never ___ in a hot air balloon.', 'flown', ['flown', 'flew', 'fly'], 'Я никогда не летал на воздушном шаре.'), O('Have you ever broken your arm?', 'Ты когда-нибудь ломал руку?'),
    T('We ___ (never / see) the Northern Lights.', 'have never seen', 'Мы никогда не видели северное сияние.'), O('I have never been on TV.', 'Меня никогда не показывали по ТВ.'),
    C('It\'s the most exciting game I have ___ played!', 'ever', ['ever', 'never', 'yet'], 'Это самая интересная игра, в которую я когда-либо играл!'),
    T('Have you ever ___ (meet) a famous pop star?', 'met', 'Ты когда-нибудь встречал знаменитого певца?')],
  pp3: [C('Don\'t call him now. He has ___ gone to bed.', 'just', ['just', 'yet', 'ever'], 'Не звони ему. Он только что лёг спать.'), C('Have you packed your bag ___?', 'yet', ['yet', 'already', 'just'], 'Ты уже собрал сумку?'),
    C('I can\'t come. I haven\'t finished my homework ___.', 'yet', ['yet', 'already', 'just'], 'Я не могу прийти. Я ещё не сделал домашку.'), C('She has ___ read this book. She read it last month.', 'already', ['already', 'yet', 'ever'], 'Она уже читала эту книгу.'),
    T('We ___ (just / arrive) at the airport.', 'have just arrived', 'Мы только что приехали в аэропорт.'), O('Have you called Grandma yet?', 'Ты уже позвонил бабушке?'),
    T('Dad ___ (already / cook) dinner.', 'has already cooked', 'Папа уже приготовил ужин.'), O('I have just seen a shark!', 'Я только что видел акулу!'),
    C('Is the pizza here? – No, it hasn\'t come ___.', 'yet', ['yet', 'just', 'already'], 'Пиццу привезли? – Нет, ещё нет.'), T('He ___ (not / reply) yet.', ["hasn't replied", 'has not replied'], 'Он ещё не ответил.')],
  pp4: [C('I have waited ___ twenty minutes!', 'for', ['for', 'since', 'ago'], 'Я жду уже двадцать минут!'), C('We have had our dog ___ last summer.', 'since', ['since', 'for', 'from'], 'У нас собака с прошлого лета.'),
    C('She has studied English ___ she was seven.', 'since', ['since', 'for', 'ago'], 'Она учит английский с семи лет.'), C('They have been friends ___ ages.', 'for', ['for', 'since', 'during'], 'Они дружат целую вечность.'),
    T('I ___ (have) this phone for two years.', 'have had', 'У меня этот телефон два года.'), C('How long ___ she known her best friend?', 'has', ['has', 'have', 'did'], 'Как давно она знает свою лучшую подругу?'),
    T('We ___ (live) in Vietnam since 2022.', 'have lived', 'Мы живём во Вьетнаме с 2022 года.'), O('I have known him for a long time.', 'Я знаю его давно.'),
    C('It hasn\'t rained ___ three weeks.', 'for', ['for', 'since', 'ago'], 'Дождя не было три недели.'), O('How long have you had your snowboard?', 'Сколько у тебя уже твой сноуборд?')],
  pp5: [C('I ___ my homework an hour ago.', 'finished', ['finished', 'have finished', 'finish'], 'Я сделал домашку час назад.'), C('I ___ my homework. Can I go out now?', 'have finished', ['have finished', 'finished', 'finish'], 'Я сделал домашку. Можно погулять?'),
    C('Where ___ you go last summer?', 'did', ['did', 'have', 'were'], 'Куда ты ездил прошлым летом?'), C('She ___ this film three times.', 'has seen', ['has seen', 'saw', 'sees'], 'Она смотрела этот фильм три раза.'),
    T('Last night I ___ (watch) a great film.', 'watched', 'Вчера вечером я смотрел отличный фильм.'), T('He ___ (be) ill since Monday.', 'has been', 'Он болеет с понедельника.'),
    C('We ___ to Dalat in 2023.', 'went', ['went', 'have gone', 'have been'], 'Мы ездили в Далат в 2023 году.'), C('___ you ever tried pho?', 'Have', ['Have', 'Did', 'Do'], 'Ты когда-нибудь пробовал фо?'),
    O('We moved to Vietnam three years ago.', 'Мы переехали во Вьетнам три года назад.'), O('I have already eaten, thanks.', 'Я уже поел, спасибо.')],
  cd0: [C('Look at those clouds! It ___ rain soon.', 'will', ['will', 'would', 'is']), C('I ___ like to be a pilot.', 'would', ['would', 'will', 'am'], 'Я бы хотел быть пилотом.'),
    T('He ___ come to the party. He is ill. (not)', ["won't", 'will not'], 'Он не придёт на вечеринку. Он болен.'), T('Past simple of "can": ___', 'could'),
    T('Past simple of "buy": ___', 'bought'), C('I ___ never eat a spider, not for a million dollars!', 'would', ['would', 'will', 'did'], 'Я бы никогда не съел паука!'),
    C('Maybe I ___ see you tomorrow.', 'will', ['will', 'would', 'am']), T('Past simple of "know": ___', 'knew'),
    O('It will be sunny tomorrow.', 'Завтра будет солнечно.'), O('Would you like some water?', 'Хочешь воды?')],
  cd1: [C('If you put oil in water, it ___.', 'floats', ['floats', 'will float', 'floated'], 'Если налить масло в воду, оно плавает.'), C('If I ___ too much, I feel sick.', 'eat', ['eat', 'ate', 'will eat'], 'Если я переем, мне плохо.'),
    T('If you don\'t sleep, you ___ (feel) tired.', 'feel', 'Если не спишь, чувствуешь усталость.'), C('When the sun ___, it gets dark.', 'goes down', ['goes down', 'will go down', 'went down'], 'Когда солнце садится, темнеет.'),
    T('If my mom ___ (cook) pho, the whole house smells good.', 'cooks', 'Когда мама готовит фо, весь дом пахнет вкусно.'), C('If you ___ ice in the sun, it melts.', 'leave', ['leave', 'left', 'will leave'], 'Если оставить лёд на солнце, он тает.'),
    O('If I am late, my teacher gets angry.', 'Если я опаздываю, учитель злится.'), T('If you ___ (not / water) flowers, they die.', ["don't water", 'do not water'], 'Если не поливать цветы, они вянут.'),
    C('Snow ___ if the temperature is above zero.', 'melts', ['melts', 'melted', 'would melt'], 'Снег тает, если температура выше нуля.'), O('When it is hot, we go to the beach.', 'Когда жарко, мы ходим на пляж.')],
  cd2: [C('If we leave now, we ___ the bus.', 'will catch', ['will catch', 'catch', 'would catch'], 'Если выйдем сейчас, успеем на автобус.'), C('If you ___ me, I will tell you a secret.', 'help', ['help', 'will help', 'helped'], 'Если поможешь мне, я расскажу тебе секрет.'),
    T('If it ___ (snow), we will go snowboarding.', 'snows', 'Если пойдёт снег, мы поедем кататься.'), T('If you are hungry, I ___ (make) you a sandwich.', 'will make', 'Если ты голоден, я сделаю тебе бутерброд.'),
    C('He won\'t pass the test if he ___ study.', "doesn't", ["doesn't", "won't", "didn't"], 'Он не сдаст тест, если не будет учиться.'), O('If you call me, I will answer.', 'Если позвонишь, я отвечу.'),
    T('If we ___ (not / leave) now, we will be late.', ["don't leave", 'do not leave'], 'Если мы не выйдем сейчас, мы опоздаем.'), C('What will you buy if you ___ the money?', 'get', ['get', 'will get', 'got'], 'Что ты купишь, если получишь деньги?'),
    O('If it is cold, I will wear my jacket.', 'Если будет холодно, я надену куртку.'), T('Mom ___ (be) happy if you clean your room.', 'will be', 'Мама обрадуется, если ты уберёшь комнату.')],
  cd3: [C('If I ___ rich, I would travel around the world.', 'were', ['were', 'am', 'will be'], 'Если бы я был богатым, я бы путешествовал по миру.'), C('If she lived near the sea, she ___ every day.', 'would swim', ['would swim', 'will swim', 'swims'], 'Если бы она жила у моря, она бы плавала каждый день.'),
    T('If I ___ (know) the answer, I would tell you.', 'knew', 'Если бы я знал ответ, я бы сказал тебе.'), T('If we had a car, we ___ (drive) to the mountains.', 'would drive', 'Если бы у нас была машина, мы бы поехали в горы.'),
    C('What ___ you do if you saw a ghost?', 'would', ['would', 'will', 'did'], 'Что бы ты сделал, если бы увидел привидение?'), O('If I had more time, I would read more books.', 'Если бы у меня было больше времени, я бы больше читал.'),
    T('If he ___ (not / play) games all night, he wouldn\'t be so tired.', ["didn't play", 'did not play'], 'Если бы он не играл всю ночь, он бы так не устал.'), C('I ___ buy that phone. It is too expensive.', "wouldn't", ["wouldn't", "won't", "don't"], 'Я бы не стал покупать этот телефон. Он слишком дорогой.'),
    O('If I were a superhero, I would help people.', 'Если бы я был супергероем, я бы помогал людям.'), C('If cats ___ fly, the birds would be in trouble.', 'could', ['could', 'can', 'will'], 'Если бы кошки умели летать, у птиц были бы проблемы.')],
  cd4: [C('If you mix blue and yellow, you ___ green.', 'get', ['get', 'would get', 'got'], 'Если смешать синий и жёлтый, получится зелёный.'), C('If I ___ a million dollars, I would buy a plane.', 'won', ['won', 'win', 'will win'], 'Если бы я выиграл миллион, я бы купил самолёт.'),
    C('If you finish your homework, you ___ play for an hour.', 'can', ['can', 'could', 'would']), C('If people ___ on Mars, they would need special suits.', 'lived', ['lived', 'live', 'will live'], 'Если бы люди жили на Марсе, им нужны были бы скафандры.'),
    T('If it ___ (rain) tomorrow, we will stay at home.', 'rains', 'Если завтра будет дождь, мы останемся дома.'), T('If I were the teacher, I ___ (give) everybody an A.', 'would give', 'Если бы я был учителем, я бы всем ставил пятёрки.'),
    O('If you heat water, it boils.', 'Если нагреть воду, она закипает.'), O('If I see Anna, I will say hello.', 'Если увижу Анну, передам привет.'),
    C('If I ___ you, I would say sorry.', 'were', ['were', 'am', 'will be'], 'На твоём месте я бы извинился.'), C('If you touch a hot pan, you ___ yourself.', 'burn', ['burn', 'would burn', 'burned'], 'Если тронешь горячую сковородку, обожжёшься.')],
  pv0: [C('The shop ___ open now.', 'is', ['is', 'are', 'was']), C('My shoes ___ wet after the rain yesterday.', 'were', ['were', 'was', 'are']),
    T('give – gave – ___', 'given'), T('break – broke – ___', 'broken'), T('send – sent – ___', 'sent'), C('paint – painted – ___', 'painted', ['painted', 'paint', 'painten']),
    T('grow – grew – ___', 'grown'), C('We ___ at home last night.', 'were', ['were', 'was', 'are']), T('take – took – ___', 'taken'), C('The pizza ___ hot. Be careful!', 'is', ['is', 'are', 'were'])],
  pv1: [C('Coffee ___ in Vietnam.', 'is grown', ['is grown', 'are grown', 'grows by']), C('The rooms ___ every day.', 'are cleaned', ['are cleaned', 'is cleaned', 'clean']),
    T('Rice ___ (eat) in many Asian countries.', 'is eaten', 'Рис едят во многих странах Азии.'), T('These toys ___ (make) of wood.', 'are made', 'Эти игрушки сделаны из дерева.'),
    C('Spanish ___ in Mexico.', 'is spoken', ['is spoken', 'speaks', 'are spoken']), O('Cars are made in this factory.', 'На этом заводе делают машины.'),
    T('Milk ___ (keep) in the fridge.', 'is kept', 'Молоко хранят в холодильнике.'), C('Pho ___ for breakfast in Vietnam.', 'is eaten', ['is eaten', 'eats', 'are eaten'], 'Фо во Вьетнаме едят на завтрак.'),
    O('The streets are cleaned every night.', 'Улицы убирают каждую ночь.'), T('Emails ___ (send) every minute all over the world.', 'are sent', 'Письма отправляют каждую минуту по всему миру.')],
  pv2: [C('The Eiffel Tower ___ in 1889.', 'was built', ['was built', 'were built', 'is built'], 'Эйфелеву башню построили в 1889 году.'), C('The windows ___ yesterday.', 'were cleaned', ['were cleaned', 'was cleaned', 'are cleaned']),
    T('The phone ___ (find) under the sofa.', 'was found', 'Телефон нашли под диваном.'), T('These photos ___ (take) in Dalat.', 'were taken', 'Эти фото сделаны в Далате.'),
    C('My bike ___ last week.', 'was repaired', ['was repaired', 'were repaired', 'repaired']), O('The game was cancelled because of the rain.', 'Игру отменили из-за дождя.'),
    T('The money ___ (steal) from the bank.', 'was stolen', 'Деньги украли из банка.'), C('When ___ the first iPhone made?', 'was', ['was', 'were', 'did']),
    O('The letters were sent last Monday.', 'Письма отправили в прошлый понедельник.'), T('The song ___ (sing) by a famous singer.', 'was sung', 'Песню спела известная певица.')],
  pv3: [C('Mom washed the car. → The car ___ by Mom.', 'was washed', ['was washed', 'washed', 'is washed']), C('People make cheese from milk. → Cheese ___ from milk.', 'is made', ['is made', 'was made', 'makes']),
    T('A dog bit my brother. → My brother ___ (bite) by a dog.', 'was bitten'), C('This song was written ___ my favourite band.', 'by', ['by', 'from', 'with']),
    T('They grow bananas here. → Bananas ___ (grow) here.', 'are grown'), O('The window was broken by a ball.', 'Окно разбили мячом.'),
    C('The police caught the thief. → The thief ___ by the police.', 'was caught', ['was caught', 'caught', 'is caught']), T('Dad built this house. → This house ___ (build) by Dad.', 'was built'),
    O('This cake was made by my sister.', 'Этот торт испекла моя сестра.'), C('Somebody stole my bike. → My bike ___.', 'was stolen', ['was stolen', 'stole', 'is stealing'])],
  rs0: [C('say → ___', 'said', ['said', 'says', 'sayed']), C('want → ___', 'wanted', ['wanted', 'wants', 'would want']), C("can't → ___", "couldn't", ["couldn't", "can't", "didn't"]),
    T('play → ___', 'played'), T('know → ___', 'knew'), T("won't → ___", ["wouldn't", 'would not']), C('see → ___', 'saw', ['saw', 'seen', 'sees']), T('are → ___', 'were'),
    C('need → ___', 'needed', ['needed', 'needs', 'need']), T("doesn't like → ___ like", ["didn't", 'did not'])],
  rs1: [C('He ___ me a funny story.', 'told', ['told', 'said', 'say']), C('She ___ goodbye and left.', 'said', ['said', 'told', 'tell']),
    C('Please ___ me the truth.', 'tell', ['tell', 'say', 'talk']), C('What did he ___? I didn\'t hear.', 'say', ['say', 'tell', 'told']),
    C('Mom ___ us to be quiet.', 'told', ['told', 'said', 'say']), T('Max ___ (say) that he was hungry.', 'said'),
    T('The teacher ___ (tell) the class a secret.', 'told'), O('She told me a secret.', 'Она рассказала мне секрет.'),
    C('Don\'t ___ anyone!', 'tell', ['tell', 'say', 'said'], 'Никому не говори!'), O('Dad said that he was tired.', 'Папа сказал, что устал.')],
  rs2: [C('"I am cold." → She said that she ___ cold.', 'was', ['was', 'is', 'were']), C('"We like this song." → They said that they ___ that song.', 'liked', ['liked', 'like', 'likes']),
    C('"I will help you." → He said that he ___ help me.', 'would', ['would', 'will', 'could']), T('"I can\'t come." → She said that she ___ come.', ["couldn't", 'could not']),
    T('"I want a dog." → He said that he ___ a dog.', 'wanted'), C('"My phone is broken." → She said that ___ phone was broken.', 'her', ['her', 'my', 'his']),
    T('"We are late." → They said that they ___ late.', 'were'), O('She said that she liked pizza.', 'Она сказала, что любит пиццу.'),
    C('"I don\'t understand." → He said that he ___ understand.', "didn't", ["didn't", "doesn't", "don't"]), T('"I play football." → He said that he ___ football.', 'played')],
  rs3: [C('this week → ___', 'that week', ['that week', 'this week', 'next week']), C('next Monday → ___', 'the following Monday', ['the following Monday', 'next Monday', 'last Monday']),
    C('"I saw him yesterday." → She said she had seen him ___.', 'the day before', ['the day before', 'yesterday', 'the next day']), C('"I will come tomorrow." → He said he would come ___.', 'the next day', ['the next day', 'tomorrow', 'the day before']),
    T('"I live here." → He said that he lived ___.', 'there'), C('"Look at this!" → She told me to look at ___.', 'that', ['that', 'this', 'there']),
    T('"I am busy today." → She said she was busy ___.', 'that day'), O('He said that he was tired then.', 'Он сказал, что тогда устал.'),
    C('"We are leaving now." → They said they were leaving ___.', 'then', ['then', 'now', 'there']), T('tonight → ___ night', 'that')],
  rs4: [C('"Are you OK?" → She asked if I ___ OK.', 'was', ['was', 'am', 'were']), C('"Where is the bus stop?" → He asked where the bus stop ___.', 'was', ['was', 'is', 'were']),
    C('"Do you like snow?" → She asked ___ I liked snow.', 'if', ['if', 'that', 'do']), T('"Can you help me?" → He asked if I ___ help him.', 'could'),
    T('"What time is it?" → She asked what time it ___.', 'was'), O('Mom asked if I was hungry.', 'Мама спросила, голоден ли я.'),
    C('Which one is correct? ___', 'She asked what I wanted.', ['She asked what I wanted.', 'She asked what did I want.', 'She asked what do I want?']),
    T('"Will it rain?" → He asked if it ___ rain.', 'would'), O('He asked me what my name was.', 'Он спросил, как меня зовут.'),
    C('"Have you finished?" → The teacher asked if we ___ finished.', 'had', ['had', 'have', 'did'])],
  cx0: [C('She ___ cooking dinner at 7 pm.', 'was', ['was', 'were', 'is']), C('You ___ sleeping when I came home.', 'were', ['were', 'was', 'are']),
    T('sit + ing → ___', 'sitting'), T('write + ing → ___', 'writing'), T('stop + ing → ___', 'stopping'), T('play + ing → ___', 'playing'),
    T('We ___ (watch) a film at 9 pm.', 'were watching', 'В 9 вечера мы смотрели фильм.'), C('It ___ raining all morning.', 'was', ['was', 'were', 'did']),
    O('They were swimming in the sea.', 'Они плавали в море.'), T('He ___ (not / listen) to the teacher.', ["wasn't listening", 'was not listening'], 'Он не слушал учителя.')],
  cx1: [C('I ___ my homework when Max called.', 'was doing', ['was doing', 'did', 'am doing'], 'Я делал домашку, когда позвонил Макс.'), C('While she was cooking, she ___ her finger.', 'cut', ['cut', 'was cutting', 'cuts'], 'Готовя, она порезала палец.'),
    T('We ___ (walk) in the park when it started to snow.', 'were walking'), T('The phone rang while I ___ (have) a shower.', 'was having'),
    C('When I saw him, he ___ a red jacket.', 'was wearing', ['was wearing', 'wore', 'wears']), O('I was sleeping when the phone rang.', 'Я спал, когда зазвонил телефон.'),
    T('He ___ (fall) while he was running.', 'fell'), C('What were you doing when the lights ___ out?', 'went', ['went', 'were going', 'go']),
    O('While we were playing, it started to rain.', 'Пока мы играли, пошёл дождь.'), C('___ the teacher came in, we stopped talking.', 'When', ['When', 'While', 'During'])],
  cx2: [C('I ___ watch cartoons every morning.', 'used to', ['used to', 'use to', 'was used to'], 'Раньше я каждое утро смотрел мультики.'), C('Did she ___ have a cat?', 'use to', ['use to', 'used to', 'using to']),
    C('He ___ to like fish, but now he loves it.', "didn't use", ["didn't use", "didn't used", "not used"]), T('We ___ go to the beach every day when we lived there.', 'used to'),
    O('I used to live in Moscow.', 'Раньше я жил в Москве.'), T('There ___ be a big tree here.', 'used to'),
    C('My grandpa ___ smoke, but he stopped.', 'used to', ['used to', 'use to', 'uses to']), O('Did you use to have long hair?', 'У тебя раньше были длинные волосы?'),
    T('I ___ like vegetables, but now I do. (didn\'t …)', ["didn't use to", 'did not use to']), C('People ___ write letters, now they send messages.', 'used to', ['used to', 'use to', 'were used'])],
  cx3: [C('By the time we arrived, the party ___.', 'had finished', ['had finished', 'has finished', 'finished'], 'Когда мы пришли, вечеринка уже закончилась.'), C('I ___ never been on a plane before that trip.', 'had', ['had', 'have', 'was']),
    T('She was sad because she ___ (lose) her cat.', 'had lost', 'Она грустила, потому что потеряла кошку.'), T('When I got home, Mom ___ (already / cook) dinner.', 'had already cooked'),
    C('He didn\'t eat because he ___ lunch.', 'had already had', ['had already had', 'has already had', 'already has'], 'Он не ел, потому что уже пообедал.'), O('The film had started when we arrived.', 'Фильм уже начался, когда мы пришли.'),
    T('After we ___ (eat), we went to the beach.', 'had eaten'), C('"When I woke up, Dad had gone to work." What happened first? ___', 'Dad went to work', ['Dad went to work', 'I woke up']),
    O('She had already left when I called.', 'Она уже ушла, когда я позвонил.'), T('I ___ (not / finish) my homework before the game started.', ["hadn't finished", 'had not finished'])],
};
for (const tp of GRAMMAR) for (const u of tp.units) if (GRAMMAR_MORE[u.id]) u.items = [...u.items, ...GRAMMAR_MORE[u.id]];
const G_BASE = GRAMMAR.flatMap((tp, ti) => tp.units.map((u, ui) => ({ ...u, topic: tp, ti, ui, items: u.items.map((it, k) => ({ ...it, id: `${u.id}.${k}`, unit: u.id })) })));
const G_UNITS = G_BASE.map(u => ({ ...u, items: u.items.slice() }));
/* ✏️ Dad's own questions (Dad's desk → Rules → Grammar → Excel): CFG.gExtra = { unitId: [{t,q,a,o,ru}] }, signed with the rules */
const gHash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return (h >>> 0).toString(36); };
function gApplyExtra(ex = (typeof CFG !== 'undefined' && CFG.gExtra) || {}) {
  G_UNITS.forEach((u, i) => { const add = (ex[u.id] || []).filter(it => it && (it.t === 'o' ? it.a : it.q && it.a)).map(it => ({ ...it, a: it.t === 't' ? [].concat(it.a) : it.a, id: `${u.id}.x${gHash((it.t === 'o' ? it.a : it.q) + '|' + [].concat(it.a)[0])}`, unit: u.id, mine: true }));
    u.items = [...G_BASE[i].items, ...add]; });
  return G_UNITS.reduce((a, u) => a + u.items.length, 0);
}
const gItem = id => { const u = G_UNITS[gUnitIx(String(id).split('.')[0])]; return u && u.items.find(it => it.id === id); };
const gUnitIx = id => G_UNITS.findIndex(u => u.id === id);
const gramCfg = () => ({ on: true, perSession: 4, min: 2, pass: 80, open: '', ...(CFG.grammar || {}) });
/* =========================================================
   📖 Story time: 10 short B1 stories (130–170 words) that use the grammar of the course
   (present perfect, past tenses, conditionals, passive, reported speech).
   words: hard words with Russian · q: 5 questions [question, [options], right option]
   ========================================================= */
const STORIES = [
{ id: 's1', icon: '🏂', title: 'The first black run', words: [['nervous', 'нервный'], ['slope', 'склон'], ['fell', 'упал'], ['proud', 'гордый']],
  text: `Max had been snowboarding for two winters, but he had never tried a black run. On the last day of the holiday, his friend Leo said, "If you don't try it today, you will wait a whole year." Max was nervous. The slope looked very steep from the lift.
When they got to the top, the wind was blowing and it was snowing a little. Leo went first. Max waited for a minute, then he followed him slowly. Halfway down, he fell and lost one of his gloves. A man who was skiing behind him picked it up and gave it back.
At the bottom, Leo was laughing. "You did it!" he shouted. Max was cold and tired, but he felt really proud. That evening he told his dad that it had been the best day of the holiday.`,
  q: [['How long had Max been snowboarding?', ['Two winters', 'One week', 'Five years'], 0], ['Why did Max decide to try the black run that day?', ['It was the last day of the holiday', 'His dad told him to', 'The slope was easy'], 0],
      ['What happened halfway down?', ['He fell and lost a glove', 'He lost his phone', 'He met his dad'], 0], ['Who gave the glove back?', ['A man who was skiing behind him', 'Leo', 'A teacher'], 0],
      ['How did Max feel at the end?', ['Proud', 'Angry', 'Bored'], 0]] },
{ id: 's2', icon: '🐼', title: 'A day with the pandas', words: [['research centre', 'исследовательский центр'], ['bamboo', 'бамбук'], ['protect', 'защищать'], ['rare', 'редкий']],
  text: `Last December, Anna's family visited a panda research centre near Chengdu. The centre was built in 1987 to protect giant pandas, which are still rare in the wild. More than two hundred pandas have been born there since then.
The family arrived early because the guide told them that pandas are most active in the morning. Anna was surprised: most of the pandas were eating bamboo or sleeping in the trees. One young panda was rolling down a small hill again and again. Everybody laughed.
The guide explained that an adult panda eats about twelve kilograms of bamboo every day. "If they didn't eat so much, they wouldn't have enough energy," she said.
Before they left, Anna bought a small panda toy. She says she will become a scientist one day and work with animals.`,
  q: [['When was the centre built?', ['In 1987', 'Last December', 'In 2007'], 0], ['Why did the family arrive early?', ['Pandas are most active in the morning', 'The tickets were cheaper', 'It was too hot later'], 0],
      ['What was the young panda doing?', ['Rolling down a small hill', 'Swimming', 'Climbing a wall'], 0], ['How much bamboo does an adult panda eat every day?', ['About twelve kilograms', 'About two kilograms', 'About fifty kilograms'], 0],
      ['What does Anna want to be?', ['A scientist', 'A guide', 'A pilot'], 0]] },
{ id: 's3', icon: '📱', title: 'The lost phone', words: [['realised', 'понял, осознал'], ['receptionist', 'администратор'], ['honest', 'честный'], ['reward', 'награда']],
  text: `Tom was waiting for the bus when he realised that his phone wasn't in his pocket. He had used it in a café ten minutes before. He ran back, but the table was empty.
The receptionist at the hotel next door asked him what had happened. Tom told her that he had lost his phone and that all his photos from the holiday were on it. She said that a girl had brought a phone in a few minutes earlier. It was Tom's phone!
The girl had left her name and number. Tom called her to say thank you. She said that she had found it under the table and that anyone would do the same. Tom's mum wanted to give her a reward, but the girl refused.
Since that day, Tom has always checked his pockets before he leaves a café.`,
  q: [['Where had Tom used his phone?', ['In a café', 'On the bus', 'At school'], 0], ['Why was the phone important to Tom?', ['His holiday photos were on it', 'It was new', 'It was his dad\'s'], 0],
      ['Who had found the phone?', ['A girl', 'The receptionist', 'A bus driver'], 0], ['What did the girl say?', ['Anyone would do the same', 'She wanted money', 'She was going to keep it'], 0],
      ['What has Tom done since that day?', ['He has always checked his pockets', 'He has bought a new phone', 'He has never gone to cafés'], 0]] },
{ id: 's4', icon: '🌊', title: 'The storm in Nha Trang', words: [['forecast', 'прогноз'], ['wave', 'волна'], ['closed', 'закрытый'], ['damaged', 'повреждённый']],
  text: `In November, a big storm hit the coast near Nha Trang. The weather forecast had warned people for three days, so the schools were closed and the boats stayed in the port.
Minh and his little sister were watching the sea from their window. The waves were higher than the trees, and the wind was so strong that it was hard to stand outside. In the evening the electricity went off, and the family had dinner by candlelight.
The next morning, the streets were full of branches and leaves. Some roofs had been damaged, and a few cars had been moved by the water. But nobody in their street was hurt.
Minh helped his neighbours to clean the street. "If everybody helps, it will be finished by lunch," his father said. He was right.`,
  q: [['Why were the schools closed?', ['Because of the storm', 'Because of a holiday', 'Because of a fire'], 0], ['How high were the waves?', ['Higher than the trees', 'Very small', 'As high as a house door'], 0],
      ['What happened in the evening?', ['The electricity went off', 'The family went out', 'The storm stopped'], 0], ['What was in the streets the next morning?', ['Branches and leaves', 'Snow', 'Tourists'], 0],
      ['What did Minh do?', ['He helped to clean the street', 'He went to school', 'He stayed in bed'], 0]] },
{ id: 's5', icon: '🎮', title: 'Too much screen time', words: [['noticed', 'заметил'], ['marks', 'оценки'], ['deal', 'уговор, сделка'], ['instead', 'вместо этого']],
  text: `Last year, Daniel used to play video games for five or six hours a day. He often went to bed after midnight and he was always tired at school. His teacher noticed that his marks were getting worse.
One evening his parents sat down with him and showed him his screen time: thirty-eight hours in one week! Daniel was shocked. He hadn't realised it was so much.
They made a deal. For every hour of homework or English practice, he could play for one hour. At first, Daniel was angry and said that it wasn't fair. But after a month, he was sleeping better and his marks had improved.
Now Daniel plays less and goes snowboarding with his friends instead. He says that if he hadn't made the deal, he would still be tired every day.`,
  q: [['How long did Daniel use to play every day?', ['Five or six hours', 'One hour', 'Ten minutes'], 0], ['Who noticed his marks were getting worse?', ['His teacher', 'His friend', 'His sister'], 0],
      ['How much screen time did he have in one week?', ['Thirty-eight hours', 'Eight hours', 'Eighty hours'], 0], ['What was the deal?', ['One hour of study for one hour of games', 'No games at all', 'Games only at weekends'], 0],
      ['What happened after a month?', ['He slept better and his marks improved', 'He stopped going to school', 'He bought a new game'], 0]] },
{ id: 's6', icon: '🛩️', title: 'The missed flight', words: [['traffic jam', 'пробка'], ['gate', 'выход на посадку'], ['announcement', 'объявление'], ['luckily', 'к счастью']],
  text: `The flight to Moscow was at seven in the morning, so the Petrov family left home at four. Unfortunately, there was an accident on the road and they were stuck in a traffic jam for an hour.
When they finally arrived at the airport, they ran to the check-in desk. The woman there told them that the desk had closed five minutes before. Dad asked if there was another flight. She said that the next one was at two in the afternoon, but there were only three seats left. Luckily, there were four of them, and Grandma was going to travel the next day anyway.
They spent the morning in the airport café. Kate read a book and her brother played chess with Dad. "If we had left at three, we would be in the air now," Mum said with a smile.`,
  q: [['Why were they late?', ['There was a traffic jam after an accident', 'Dad woke up late', 'The car was broken'], 0], ['What had happened at the check-in desk?', ['It had closed five minutes before', 'It was full of people', 'It had not opened yet'], 0],
      ['When was the next flight?', ['At two in the afternoon', 'At seven in the evening', 'The next morning'], 0], ['How did they spend the morning?', ['In the airport café', 'At home', 'In a hotel'], 0],
      ['What did Mum say?', ['If they had left at three, they would be in the air', 'They would never fly again', 'The airport was boring'], 0]] },
{ id: 's7', icon: '🎂', title: 'The secret party', words: [['secret', 'секрет'], ['decorations', 'украшения'], ['surprise', 'сюрприз'], ['whispered', 'прошептал']],
  text: `Sasha's mum was going to be forty on Saturday, and Sasha wanted to give her a real surprise. He asked his dad if they could have a secret party. Dad agreed, but he said that Sasha would have to organise most of it.
For two weeks, Sasha was very busy. He invited Mum's friends by phone, he made decorations at his friend's house, and he saved money to buy flowers. Grandma promised to bake a chocolate cake.
On Saturday, Dad took Mum to the cinema. While they were watching the film, the guests arrived and the flat was decorated. When Mum opened the door, everyone shouted "Surprise!" She was so happy that she started to cry.
Later she whispered to Sasha that it had been the best birthday of her life.`,
  q: [['How old was Mum going to be?', ['Forty', 'Thirty', 'Fifty'], 0], ['Who organised most of the party?', ['Sasha', 'Grandma', 'Mum'], 0],
      ['Where did Sasha make the decorations?', ['At his friend\'s house', 'At school', 'At the cinema'], 0], ['What were Dad and Mum doing while the guests arrived?', ['Watching a film', 'Shopping', 'Cooking'], 0],
      ['What did Mum whisper?', ['It had been the best birthday of her life', 'She didn\'t like surprises', 'She wanted to go home'], 0]] },
{ id: 's8', icon: '🧑‍🚀', title: 'A letter from the future', words: [['imagine', 'представить'], ['robot', 'робот'], ['crowded', 'переполненный'], ['remain', 'оставаться']],
  text: `Our English teacher asked us to imagine our lives in the year 2050 and write a letter to ourselves. This is what I wrote.
"Dear me, I hope that you have become an engineer and that you are living near the mountains. If I could choose, I would build a house with big windows and a view of the snow. In 2050, most cars will be driven by computers, and robots will clean the houses. Maybe people will travel to the Moon for their holidays, but I think the mountains will remain my favourite place.
Have you kept your old snowboard? Do you still speak English with your friends? Please don't work too much. Remember that the best days were the ones you spent outside with your family.
Love, me (13 years old)"
The teacher said she would give the letters back to us in ten years.`,
  q: [['What did the teacher ask the students to do?', ['Write a letter to themselves in the future', 'Draw a robot', 'Read a book about 2050'], 0], ['What job does the writer hope to have?', ['Engineer', 'Teacher', 'Driver'], 0],
      ['What kind of house would he build?', ['A house with big windows and a view of the snow', 'A house on the Moon', 'A very small house in the city'], 0], ['What will robots do in 2050, according to the letter?', ['Clean the houses', 'Teach English', 'Go snowboarding'], 0],
      ['When will the teacher give the letters back?', ['In ten years', 'Next week', 'In 2050'], 0]] },
{ id: 's9', icon: '⚽', title: 'The new coach', words: [['strict', 'строгий'], ['practice', 'тренировка'], ['improve', 'улучшать'], ['final', 'финал']],
  text: `When the new football coach arrived in September, the boys didn't like him at all. He was very strict. Practice started at seven in the morning, and nobody was allowed to use a phone. If a player was late, the whole team had to run around the field.
After a few weeks, some boys wanted to leave the team. Pavel told his father that the coach was unfair. His father asked him if he had improved. Pavel thought about it and had to agree: he was running faster and passing the ball much better.
By the spring, the team had won eight games in a row. In May they played in the city final. They were losing 1–0 at half-time, but they scored twice in the second half and won the cup.
After the match, the coach said he was proud of every single player.`,
  q: [['When did practice start?', ['At seven in the morning', 'At noon', 'After school'], 0], ['What happened if a player was late?', ['The whole team had to run', 'He had to go home', 'Nothing'], 0],
      ['What did Pavel\'s father ask him?', ['If he had improved', 'If he wanted a new coach', 'If he liked football'], 0], ['How many games had the team won in a row by the spring?', ['Eight', 'Two', 'Twelve'], 0],
      ['What was the score at half-time in the final?', ['They were losing 1–0', 'They were winning 2–0', 'It was 0–0'], 0]] },
{ id: 's10', icon: '🏔️', title: 'Lost in the fog', words: [['fog', 'туман'], ['path', 'тропа'], ['calm', 'спокойный'], ['rescued', 'спасённый']],
  text: `Ivan and his uncle were walking in the mountains when the fog came down. In a few minutes they couldn't see more than five metres in front of them, and they lost the path.
Ivan was frightened, but his uncle stayed calm. "If we keep walking, we might fall," he said. "We'll wait here and call for help." Luckily, his phone still had some battery. He called the mountain rescue team and described where they were. The team told them to stay in one place and keep warm.
They waited for two hours. Ivan's uncle told him stories to make the time go faster. Finally, they heard voices and saw the lights of the rescue team. Ivan and his uncle were taken down to the village, where they were given hot tea.
Since then, Ivan has never gone to the mountains without checking the weather forecast first.`,
  q: [['Why did they lose the path?', ['Because of the fog', 'Because it was dark', 'Because of snow'], 0], ['What did the uncle decide to do?', ['Wait and call for help', 'Keep walking', 'Climb higher'], 0],
      ['How long did they wait?', ['Two hours', 'Ten minutes', 'All night'], 0], ['What did the uncle do while they were waiting?', ['He told stories', 'He slept', 'He built a fire'], 0],
      ['What does Ivan always do now?', ['Check the weather forecast first', 'Walk alone', 'Take a map only'], 0]] },
];
/* ---------- 🎤 speaking challenge: one question a day, he answers out loud (20–60 s) ---------- */
const SPEAK_PROMPTS = [
  ['What did you do last weekend?', 'Past simple: went, played, saw… Then, after that, finally.'],
  ['Describe your best day on the snow.', 'Past simple + past continuous: I was riding when…'],
  ['Have you ever been to another country? Tell me about it.', 'Present perfect: I have been… / Past simple: Last year I went…'],
  ['What would you do if you had one million dollars?', 'Second conditional: If I had…, I would…'],
  ['What will you do if it snows tomorrow?', 'First conditional: If it snows, I will…'],
  ['Tell me about your best friend.', 'He is… / We have known each other for… / We usually…'],
  ['Describe your bedroom.', 'There is / there are… next to, opposite, between.'],
  ['What did you use to do when you were six?', 'used to: I used to play…, but now I…'],
  ['What is your favourite film or game, and why?', 'I like it because… / The best part is…'],
  ['Tell me about a time you were scared.', 'Past continuous + past simple: I was walking when…'],
  ['What have you learned this week?', 'Present perfect: I have learned… / I have already…'],
  ['Describe Nha Trang to a tourist.', 'It is famous for… / You can… / Don\'t miss…'],
  ['What is better: the city or the countryside?', 'In my opinion… / On the other hand… / However…'],
  ['If you could meet a famous person, who would it be?', 'Second conditional: If I could…, I would ask…'],
  ['What happened at school today?', 'Past simple + reported speech: The teacher said that…'],
  ['How do people make pho? Describe it.', 'Passive: The noodles are cooked… / Then meat is added…'],
  ['What do you want to be in the future?', 'I want to… / I would like to… / I hope I will…'],
  ['Tell me about your family.', 'My dad works as… / My mum… / We often…'],
  ['What did your teacher tell you yesterday?', 'Reported speech: She told us that… / She asked if…'],
  ['Describe your perfect holiday.', 'I would go to… / We would stay… / Every day we would…'],
  ['Is it good for kids to have phones? Why?', 'I think… because… / One advantage is… / One disadvantage is…'],
  ['What have you never done but want to try?', 'Present perfect: I have never… / I would love to…'],
  ['Tell me about a present you got.', 'It was given to me by… / I got it when…'],
  ['What were you doing at 8 o\'clock yesterday evening?', 'Past continuous: I was… while my mum was…'],
  ['Describe a rule at your school. Is it fair?', 'We have to… / We are not allowed to… / I think it is fair because…'],
  ['How has your English changed this year?', 'Present perfect: I have learned… / Now I can…, but before I couldn\'t…'],
  ['What would you change in your town?', 'If I were the mayor, I would…'],
  ['Tell me about your favourite sport.', 'I have played it since… / The rules are… / I like it because…'],
  ['What will you do in the summer holidays?', 'going to / will: I am going to… / I think I will…'],
  ['Describe the weather today and what you did.', 'It was… so I… / Because of the rain…'],
  ['Who helps you the most and how?', 'My … helps me with… / When I had a problem, she…'],
  ['What is the most interesting place you have visited?', 'Present perfect + past simple: I have visited… It was…'],
];
const speakToday = () => { const d = Math.floor(new Date(ymd() + 'T12:00').getTime() / DAY); return SPEAK_PROMPTS[d % SPEAK_PROMPTS.length]; };
const DAY = 86400000;
/* 🪟 the pop-up settings editor (Dad's desk → 📱 Phone, and the parent remotes) */
const POP_STAY = { clip: 'Until the video ends', secs: 'For a set time', close: 'Until it is closed' };
const POP_AGAIN = { never: 'Only once', screen: 'Each time the screen turns on', every: 'Every N minutes' };
let POP_OPEN = '';
function popSecs(s) { return s >= 3600 && s % 3600 === 0 ? s / 3600 + ' h' : s >= 60 && s % 60 === 0 ? s / 60 + ' min' : s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : s + ' s'; }
function popSummary(k, p) {
  const K = popKind(k); if (!p.on) return 'Off';
  if (K.answer) return `${p.okSec > 0 ? `Buttons after ${p.okSec} s` : 'Buttons at once'} · ${p.sound ? 'sound' : 'silent'}`;
  const stay = p.stay === 'clip' ? 'plays once' : p.stay === 'secs' ? `stays ${popSecs(p.secs)}` : p.stay === 'whole' ? (k === 'night' ? 'stays all night' : 'stays the whole time') : 'stays until closed';
  const cl = p.close === 'none' ? (k === 'alert' ? 'only "Start my English"' : 'he can\'t close it') : p.close === 'pin' ? 'closes with your PIN' : p.okSec < 0 ? 'OK after the video' : p.okSec ? `OK after ${p.okSec} s` : 'OK at once';
  const ag = K.state ? (p.again === 'screen' ? ' · again each time the screen turns on' : p.again === 'every' ? ` · again every ${p.every} min` : '') : '';
  return `${stay} · ${cl}${ag}`;
}
function vPops(src, remote) {          // src: {kind: settings} being edited
  const sel = (k, f, map, cur) => `<select data-pop="${k}" data-pk="${f}">${Object.entries(map).map(([v, l]) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  return POP_KINDS.map(K => {
    const k = K.k, p = popCfg(k, { pop: src }), open = POP_OPEN === k, where = K.guard && K.app ? 'Guard + app' : K.guard ? 'Guard' : 'App';
    let body = '';
    if (open) {
      const unit = p.secs >= 3600 && p.secs % 3600 === 0 ? 3600 : p.secs >= 60 && p.secs % 60 === 0 ? 60 : 1;
      const stays = { ...POP_STAY }; if (K.state) stays.whole = k === 'night' ? 'All night (the whole sleep time)' : k === 'pun' ? 'The whole punishment' : 'The whole lock';
      const closes = { none: k === 'alert' ? 'No: only "▶ Start my English"' : 'No, he can\'t', ok: 'Yes, with an OK button', ...(K.guard ? { pin: 'Only with Mom\'s / Dad\'s PIN' + (K.app ? ' (in the app: OK)' : '') } : {}) };
      const oks = { '-1': 'After the video', 0: 'At once', 3: 'After 3 s', 5: 'After 5 s', 10: 'After 10 s', 15: 'After 15 s', 30: 'After 30 s', 60: 'After 1 min', 120: 'After 2 min', 300: 'After 5 min' }; if (!(String(p.okSec) in oks)) oks[p.okSec] = `After ${p.okSec} s`;
      const btnLbl = K.answer || k === 'alert' ? 'Buttons come' : p.close === 'pin' ? 'The PIN button comes' : 'The OK button comes';
      body = `<div class="popk-body">
        ${K.answer ? '' : `<label class="popk-f"><span>Show it</span><input type="checkbox" data-pop="${k}" data-pk="on" ${p.on ? 'checked' : ''}></label>`}
        ${p.on && !K.answer ? `<label class="popk-f"><span>How long it stays</span>${sel(k, 'stay', stays, p.stay)}</label>
          ${p.stay === 'secs' ? `<label class="popk-f"><span>Time</span><span class="popk-t"><input type="number" min="1" max="1440" step="any" data-pop="${k}" data-pk="secsN" value="${+(p.secs / unit).toFixed(2)}">${sel(k, 'secsU', { 1: 'sec', 60: 'min', 3600: 'hours' }, unit)}</span></label>` : ''}
          <label class="popk-f"><span>Can he close it?</span>${sel(k, 'close', closes, p.close)}</label>` : ''}
        ${p.on && (K.answer || k === 'alert' || p.close !== 'none') ? `<label class="popk-f"><span>${btnLbl}</span>${sel(k, 'okSec', oks, p.okSec)}</label>` : ''}
        ${p.on && K.state ? `<label class="popk-f"><span>Comes back</span>${sel(k, 'again', POP_AGAIN, p.again)}</label>${p.again === 'every' ? `<label class="popk-f"><span>Every (minutes)</span><input type="number" min="1" max="600" data-pop="${k}" data-pk="every" value="${p.every}"></label>` : ''}` : ''}
        ${p.on ? `<label class="popk-f"><span>Video loops<small>Off: it stops on its last picture</small></span><input type="checkbox" data-pop="${k}" data-pk="loop" ${p.loop ? 'checked' : ''}></label>
          <label class="popk-f"><span>Sound</span><input type="checkbox" data-pop="${k}" data-pk="sound" ${p.sound ? 'checked' : ''}></label>` : ''}
        <div class="popk-hint">${esc(K.hint)}${K.state && p.on && p.stay !== 'clip' ? ' · A 📞 Phone button is always on it, and calls and the alarm clock push it away.' : ''}${p.close === 'pin' ? ' · PIN = the Shredder Guard PIN; after it the window stays away for 30 min.' : ''}</div>
        ${src?.[k] ? `<button class="${remote ? 'pbtn' : 'btn'} popk-reset" data-popreset="${k}">↺ Back to how it was</button>` : ''}</div>`;
    }
    return `<div class="popk ${open ? 'open' : ''}"><button class="popk-h" data-popopen="${k}"><span class="popk-i">${K.icon}</span><span class="popk-n"><b>${esc(K.name)}</b><small>${esc(popSummary(k, p))}</small></span><span class="popk-w">${where} ${open ? '▴' : '▾'}</span></button>${body}</div>`;
  }).join('');
}
function popInput(el, src) {           // one field changed: write the whole (checked) settings of that pop-up into src
  const k = el.dataset.pop, f = el.dataset.pk; if (!k || !f) return false;
  const p = popCfg(k, { pop: src });
  if (f === 'on' || f === 'loop' || f === 'sound') p[f] = el.checked;
  else if (f === 'secsN' || f === 'secsU') { const row = el.closest('.popk'), n = +row.querySelector('[data-pk="secsN"]').value || 0, u = +row.querySelector('[data-pk="secsU"]').value || 1; p.secs = Math.max(3, Math.min(86400, Math.round(n * u))); }
  else if (f === 'okSec' || f === 'every') p[f] = Math.max(f === 'every' ? 1 : -1, Math.round(+el.value || 0));
  else p[f] = el.value;
  if (f === 'stay' && p.stay === 'close' && p.close === 'none') p.close = 'ok';
  src[k] = popCfg(k, { pop: { [k]: p } });
  return true;
}
const REQS = () => STATE?.requests || [];
