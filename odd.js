/* 🧠 Logic — logic training for Dobrynia (loaded by index.html only, after shared.js).
   Six kinds: 🔷 shapes · 🔢 numbers · 🔤 English words · 🅰️ letters (odd one out) · 🧊 3D (cube nets, folded paper) · 🎣 spot the scam. Each has its own level 1–20 that follows him:
   right → up a little, wrong → down more, so he stays at "hard but possible".
   Shapes, numbers and letters are made fresh every time from rules with a known answer; a task is thrown away and made again
   if any OTHER rule (of his level or a bit above) would also single out a different item, so there is always one fair answer.
   From level 6 a right tap must also come with the right reason (one of three), so lucky guesses don't count.
   A run = 10 tasks. It is logged as {kind: 'odd', n, right, lv, coins} (never fills a session slot, never counts as English time). */

const ODD_KINDS = [['shape', '🔷', 'Shapes'], ['num', '🔢', 'Numbers'], ['word', '🔤', 'Words'], ['letter', '🅰️', 'Letters'], ['fold', '🧊', '3D'], ['scam', '🎣', 'Scams']];
const ODD_DEF = { on: true, coins: 2, cap: 200, start: 3 };            // coins: per level point of each right answer · cap: per day
const oddCfg = () => ({ ...ODD_DEF, ...(CFG.odd || {}) });
const oddRnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const oddPick = a => a[Math.floor(Math.random() * a.length)];
const oddShuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const oddCount = lvl => lvl < 5 ? 4 : lvl < 12 ? 5 : 6;
const oddKey = v => JSON.stringify(v);
// the one item whose value differs while all the others share one value; -1 if there is none
function oddSingle(vals) {
  const k = vals.map(oddKey);
  for (let i = 0; i < k.length; i++) { const o = k.filter((_, j) => j !== i); if (k[i] !== o[0] && o.every(x => x === o[0]) && vals[i] !== null && o[0] !== 'null') return i; }
  return -1;
}
/* A pred is a feature of an item: {id, lvl, f(x) → value (null = does not apply), say(v) → "All the others …" or null}.
   A task = a pred + the value v the others share; the odd one has another (non-null) value. */
function oddBuild(pred, v, n, gen, preds, lvl, uniq = true, tries = 400) {
  for (let t = 0; t < tries; t++) {
    const good = [], seen = new Set();
    for (let g = 0; good.length < n - 1 && g < 300; g++) { const x = gen(true, v); if (x == null || pred.f(x) !== v) continue; const k = oddKey(x); if (uniq && seen.has(k)) continue; seen.add(k); good.push(x); }
    if (good.length < n - 1) return null;
    let bad = null;
    for (let g = 0; g < 300; g++) { const x = gen(false, v); if (x == null) continue; const fv = pred.f(x); if (fv === null || fv === v || seen.has(oddKey(x))) continue; bad = x; break; }
    if (!bad) continue;
    const items = oddShuf([...good, bad]), ans = items.indexOf(bad);
    const fair = preds.filter(p => p.lvl <= lvl + 4).every(p => { const s = oddSingle(items.map(p.f)); return s < 0 || s === ans; });
    if (!fair) continue;
    // reasons: the right one + two that are false for this set (statements about features that do not single out the answer)
    const others = items.filter((_, i) => i !== ans), wrong = [];
    for (const p of oddShuf(preds.filter(p => p.id !== pred.id && p.lvl <= lvl + 6))) {
      if (wrong.length >= 2) break;
      if (oddSingle(items.map(p.f)) === ans) continue;                                   // another true explanation: never offer it as wrong
      const vals = others.map(p.f).filter(x => x !== null); if (!vals.length) continue;
      const w = oddPick(vals), s = p.say(w); if (!s || others.every(x => p.f(x) === w) || wrong.includes(s)) continue;
      wrong.push(s);
    }
    for (const p of oddShuf(preds)) {                                                  // not enough? statements that are plainly false here
      if (wrong.length >= 2) break;
      for (const c of oddShuf([true, false, 1, 2, 3, 4, 9, 10, 27, 0])) {
        let s2 = null; try { s2 = p.say(c); } catch { }
        if (!s2 || /undefined|NaN/.test(s2) || s2 === pred.say(v) || wrong.includes(s2) || others.every(x => p.f(x) === c)) continue;
        wrong.push(s2); break;
      }
    }
    return { items, ans, why: pred.say(v), wrong };
  }
  return null;
}

/* ---------- 🔢 numbers ---------- */
const oddDigits = x => String(x).split('').map(Number);
const oddIsPrime = x => { if (x < 2) return false; for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return true; };
const oddFib = new Set([1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987]);
const oddDivs = x => { let c = 0; for (let i = 1; i <= x; i++) if (x % i === 0) c++; return c; };
const oddB = (yes, no) => v => v ? yes : no;
const ODD_NUM = [
  { id: 'even', lvl: 1, f: x => x % 2 === 0, say: oddB('All the others are even numbers.', 'All the others are odd numbers.') },
  { id: 'len', lvl: 1, f: x => String(x).length, say: v => `All the others have ${v} digit${v > 1 ? 's' : ''}.` },
  { id: 'm5', lvl: 2, f: x => x % 5 === 0, say: oddB('All the others can be divided by 5.', null) },
  { id: 'last', lvl: 2, f: x => x % 10, say: v => `All the others end in ${v}.` },
  { id: 'm10', lvl: 3, f: x => x % 10 === 0, say: oddB('All the others are multiples of 10.', null) },
  { id: 'm3', lvl: 4, f: x => x % 3 === 0, say: oddB('All the others can be divided by 3.', null) },
  { id: 'm4', lvl: 5, f: x => x % 4 === 0, say: oddB('All the others can be divided by 4.', null) },
  { id: 'sq', lvl: 6, f: x => Number.isInteger(Math.sqrt(x)), say: oddB('All the others are square numbers (1, 4, 9, 16…).', null) },
  { id: 'm9', lvl: 7, f: x => x % 9 === 0, say: oddB('All the others can be divided by 9.', null) },
  { id: 'prime', lvl: 8, f: oddIsPrime, say: oddB('All the others are prime numbers.', 'None of the others is a prime number.') },
  { id: 'pow2', lvl: 9, f: x => (x & (x - 1)) === 0, say: oddB('All the others are powers of 2 (2, 4, 8, 16…).', null) },
  { id: 'pal', lvl: 9, f: x => x > 9 ? String(x) === String(x).split('').reverse().join('') : null, say: oddB('All the others read the same backwards.', null) },
  { id: 'dsum', lvl: 10, f: x => oddDigits(x).reduce((a, b) => a + b, 0), say: v => `In all the others the digits add up to ${v}.` },
  { id: 'm7', lvl: 11, f: x => x % 7 === 0, say: oddB('All the others can be divided by 7.', null) },
  { id: 'cube', lvl: 12, f: x => Number.isInteger(Math.round(Math.cbrt(x))) && Math.round(Math.cbrt(x)) ** 3 === x, say: oddB('All the others are cube numbers (1, 8, 27, 64…).', null) },
  { id: 'down', lvl: 13, f: x => x > 9 ? oddDigits(x).every((d, i, a) => !i || d < a[i - 1]) : null, say: oddB('In all the others each digit is smaller than the one before.', null) },
  { id: 'fib', lvl: 14, f: x => oddFib.has(x), say: oddB('All the others are Fibonacci numbers (each is the sum of the two before: 1, 2, 3, 5, 8…).', null) },
  { id: 'tri', lvl: 15, f: x => Number.isInteger((Math.sqrt(8 * x + 1) - 1) / 2), say: oddB('All the others are triangle numbers (1, 3, 6, 10, 15…).', null) },
  { id: 'harshad', lvl: 16, f: x => x % oddDigits(x).reduce((a, b) => a + b, 0) === 0, say: oddB('All the others can be divided by the sum of their own digits.', null) },
  { id: 'dprod', lvl: 17, f: x => x > 9 ? oddDigits(x).reduce((a, b) => a * b, 1) : null, say: v => `In all the others the digits multiply to ${v}.` },
  { id: 'div3', lvl: 18, f: x => oddDivs(x) === 3, say: oddB('All the others have exactly 3 divisors.', null) },
  { id: 'pron', lvl: 19, f: x => { const k = Math.floor(Math.sqrt(x)); return k * (k + 1) === x; }, say: oddB('All the others are a number times the next number (2, 6, 12, 20…).', null) },
  { id: 'dsq', lvl: 20, f: x => Number.isInteger(Math.sqrt(oddDigits(x).reduce((a, b) => a + b, 0))), say: oddB('In all the others the digits add up to a square number.', null) },
];
function oddNumTask(lvl) {
  const hi = lvl < 3 ? 20 : lvl < 6 ? 50 : lvl < 10 ? 100 : lvl < 15 ? 300 : 999, lo = lvl < 6 ? 1 : lvl < 12 ? 2 : 10;
  const pool = []; for (let x = lo; x <= hi; x++) pool.push(x);
  const rules = ODD_NUM.filter(p => p.lvl <= lvl && p.lvl >= lvl - 6);
  for (let t = 0; t < 30; t++) {
    const p = oddPick(rules), vals = [...new Set(pool.map(p.f).filter(x => x !== null))], v = oddPick(vals);
    if (!p.say(v)) continue;
    const yes = pool.filter(x => p.f(x) === v); if (yes.length < 6) continue;
    const r = oddBuild(p, v, oddCount(lvl), ok => oddPick(ok ? yes : pool), ODD_NUM, lvl);
    if (r) return { kind: 'num', ...r, show: x => `<b class="odd-t">${x}</b>`, text: String };
  }
  return null;
}

/* ---------- 🅰️ letters ---------- */
const ODD_AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', oddPos = c => ODD_AZ.indexOf(c) + 1;
const oddSteps = s => s.split('').slice(1).map((c, i) => oddPos(c) - oddPos(s[i]));
const ODD_LET = [
  { id: 'vowel', lvl: 1, form: 1, f: s => s.length === 1 ? 'AEIOU'.includes(s) : null, say: oddB('All the others are vowels.', 'All the others are consonants.') },
  { id: 'step', lvl: 2, form: 3, f: s => { if (s.length < 3) return null; const d = oddSteps(s); return d.every(x => x === d[0]) && d[0] > 0 ? d[0] : 0; }, say: v => v === 1 ? 'All the others are letters next to each other in the alphabet.' : v > 1 ? `In all the others each letter is ${v} steps after the one before.` : null },
  { id: 'sym', lvl: 5, form: 1, f: s => s.length === 1 ? 'AHIMOTUVWXY'.includes(s) : null, say: oddB('All the others look the same in a mirror (left ↔ right).', null) },
  { id: 'gap', lvl: 7, form: 2, f: s => s.length === 2 ? oddPos(s[1]) - oddPos(s[0]) : null, say: v => v > 0 ? `In all the others the second letter is ${v} after the first.` : null },
  { id: 'line', lvl: 9, form: 1, f: s => s.length === 1 ? 'AEFHIKLMNTVWXYZ'.includes(s) : null, say: oddB('All the others are made only of straight lines.', null) },
  { id: 'mirror', lvl: 11, form: 2, f: s => s.length === 2 ? oddPos(s[0]) + oddPos(s[1]) : null, say: v => v === 27 ? 'All the others are mirror pairs: A–Z, B–Y, C–X …' : `In all the others the two letters' places add up to ${v} (A = 1, B = 2 …).` },
  { id: 'pat', lvl: 13, form: 4, f: s => s.length === 4 ? oddSteps(s).join(',') : null, say: v => `All the others follow the same jumps (${v.split(',').map(x => (x > 0 ? '+' : '') + x).join(', ')}).` },
  { id: 'primepos', lvl: 15, form: 1, f: s => s.length === 1 ? oddIsPrime(oddPos(s)) : null, say: oddB('All the others are at a prime number place in the alphabet (B = 2, C = 3, E = 5 …).', null) },
  { id: 'even2', lvl: 17, form: 3, f: s => s.length === 3 ? s.split('').every(c => oddPos(c) % 2 === 0) : null, say: oddB('All the others use only letters at even places (B, D, F …).', null) },
];
function oddLetGen(form, p, v) {
  return (ok) => {
    if (ok && p.id === 'step') { const a = oddRnd(1, 26 - 2 * v); return ODD_AZ[a - 1] + ODD_AZ[a - 1 + v] + ODD_AZ[a - 1 + 2 * v]; }
    if (ok && p.id === 'gap') { const a = oddRnd(1, 26 - v); return ODD_AZ[a - 1] + ODD_AZ[a - 1 + v]; }
    if (ok && p.id === 'mirror') { const a = oddRnd(Math.max(1, v - 26), Math.min(26, v - 1)); return ODD_AZ[a - 1] + ODD_AZ[v - a - 1]; }
    if (ok && p.id === 'pat') { const d = v.split(',').map(Number); let a = oddRnd(1, 26), s = ODD_AZ[a - 1]; for (const x of d) { a += x; if (a < 1 || a > 26) return null; s += ODD_AZ[a - 1]; } return s; }
    if (!ok && ['step', 'gap', 'mirror', 'pat'].includes(p.id)) {   // a near miss: one letter one step off
      const s = oddLetGen(form, p, v)(true); if (!s) return null; const i = oddRnd(1, s.length - 1), a = oddPos(s[i]) + oddPick([-1, 1]);
      return a < 1 || a > 26 ? null : s.slice(0, i) + ODD_AZ[a - 1] + s.slice(i + 1);
    }
    let s = ''; for (let i = 0; i < form; i++) s += ODD_AZ[oddRnd(0, 25)]; return s;
  };
}
function oddLetTask(lvl) {
  const rules = ODD_LET.filter(p => p.lvl <= lvl && p.lvl >= lvl - 8);
  for (let t = 0; t < 30; t++) {
    const p = oddPick(rules);
    let v;
    if (p.id === 'step') v = oddRnd(1, lvl < 5 ? 1 : 4);
    else if (p.id === 'gap') v = oddRnd(2, 6);
    else if (p.id === 'mirror') v = lvl < 13 ? 27 : oddRnd(15, 35);
    else if (p.id === 'pat') v = oddPick(['2,-1,2', '1,2,3', '3,-1,3', '-1,3,-1', '2,2,-3', '1,-2,4']);
    else v = Math.random() < (p.say(false) ? .5 : 1) ? true : false;
    if (!p.say(v)) continue;
    const r = oddBuild(p, v, oddCount(lvl), oddLetGen(p.form, p, v), ODD_LET, lvl);
    if (r) return { kind: 'letter', ...r, show: x => `<b class="odd-t ${x.length > 2 ? 'sm' : ''}">${x}</b>`, text: String };
  }
  return null;
}

/* ---------- 🔷 shapes (drawn here) ---------- */
const ODD_SIDES = { circle: 0, tri: 3, sq: 4, pent: 5, hex: 6 }, ODD_SHN = { circle: 'circles', tri: 'triangles', sq: 'squares', pent: 'pentagons (5 sides)', hex: 'hexagons (6 sides)' };
const ODD_COL = ['#e5484d', '#3b82f6', '#22b573', '#f5b301'], ODD_COLN = ['red', 'blue', 'green', 'yellow'];
const ODD_SH = [
  { id: 's', lvl: 1, f: x => x.s, say: v => `All the others are ${ODD_SHN[v]}.` },
  { id: 'c', lvl: 1, f: x => x.c, say: v => `All the others are ${ODD_COLN[v]}.` },
  { id: 'f', lvl: 1, f: x => x.f, say: v => v ? 'All the others are filled in.' : 'All the others are empty inside.' },
  { id: 'z', lvl: 2, f: x => x.z, say: v => v ? 'All the others are big.' : 'All the others are small.' },
  { id: 'd', lvl: 3, f: x => x.d, say: v => `All the others have ${v} dot${v === 1 ? '' : 's'}.` },
  { id: 'spar', lvl: 6, f: x => x.s === 'circle' ? null : ODD_SIDES[x.s] % 2 === 0, say: oddB('All the others have an even number of sides.', 'All the others have an odd number of sides.') },
  { id: 'dpar', lvl: 7, f: x => x.d % 2 === 0, say: oddB('All the others have an even number of dots.', 'All the others have an odd number of dots.') },
  { id: 'deq', lvl: 9, f: x => x.s === 'circle' ? null : x.d === ODD_SIDES[x.s], say: oddB('In all the others the number of dots equals the number of sides.', null) },
  { id: 'dsum', lvl: 11, f: x => x.s === 'circle' ? null : x.d + ODD_SIDES[x.s], say: v => `In all the others sides + dots = ${v}.` },
  { id: 'ddiff', lvl: 12, f: x => x.s === 'circle' ? null : ODD_SIDES[x.s] - x.d, say: v => v > 0 ? `In all the others there ${v === 1 ? 'is 1 dot' : `are ${v} dots`} fewer than sides.` : v < 0 ? `In all the others there ${v === -1 ? 'is 1 dot' : `are ${-v} dots`} more than sides.` : null },
  { id: 'inner', lvl: 14, f: x => x.i && x.s !== 'circle' && x.i !== 'circle' ? ODD_SIDES[x.i] - ODD_SIDES[x.s] : null, say: v => v === 0 ? 'In all the others the inner shape is the same as the outer one.' : `In all the others the inner shape has ${Math.abs(v)} ${v > 0 ? 'more' : 'fewer'} side${Math.abs(v) > 1 ? 's' : ''} than the outer one.` },
  { id: 'idots', lvl: 16, f: x => x.i && x.i !== 'circle' ? ODD_SIDES[x.i] === x.d : null, say: oddB('In all the others the inner shape has as many sides as there are dots.', null) },
];
const ODD_SHV = { s: ['s'], c: ['c'], f: ['f'], z: ['z'], d: ['d'], spar: ['s'], dpar: ['d'], deq: ['s', 'd'], dsum: ['s', 'd'], ddiff: ['s', 'd'], inner: ['s', 'i'], idots: ['i', 'd'] };
const ODD_SHR = { s: () => oddPick(Object.keys(ODD_SIDES)), c: () => oddRnd(0, 3), f: () => Math.random() < .5, z: () => Math.random() < .5, d: () => oddRnd(0, 6), i: () => oddPick(['tri', 'sq', 'pent', 'hex']) };
function oddShapeTask(lvl) {
  const rules = ODD_SH.filter(p => p.lvl <= lvl && p.lvl >= lvl - 7), noiseN = lvl < 3 ? 0 : lvl < 6 ? 1 : lvl < 10 ? 2 : 3;
  for (let t = 0; t < 40; t++) {
    const p = oddPick(rules), vars = ODD_SHV[p.id], inner = vars.includes('i');
    const base = { s: oddPick(['tri', 'sq', 'pent', 'hex']), c: oddRnd(0, 3), f: Math.random() < .5, z: true, d: lvl < 3 ? 0 : oddRnd(0, 4), i: inner ? 'sq' : null };
    if (inner) base.f = false;                                                      // an inner shape needs an empty outer one
    const noise = oddShuf(['c', 'z', 'd', 'f', 's'].filter(k => !vars.includes(k) && !(inner && k === 'f'))).slice(0, noiseN);
    const gen = () => { const x = { ...base }; for (const k of [...vars, ...noise]) x[k] = ODD_SHR[k](); if (x.i && x.s === 'circle') return null; return x; };
    const sample = []; for (let g = 0; g < 200; g++) { const x = gen(); if (x) sample.push(p.f(x)); }
    const vals = [...new Set(sample.filter(x => x !== null))], v = oddPick(vals);
    if (v === undefined || !p.say(v)) continue;
    const r = oddBuild(p, v, oddCount(lvl), () => gen(), ODD_SH, lvl, noiseN > 0 || vars.length > 1);
    if (r) return { kind: 'shape', ...r, show: oddSvg, text: x => `${ODD_COLN[x.c]} ${x.s}` };
  }
  return null;
}
function oddPoly(n, cx, cy, r) { const pts = []; for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + (n === 4 ? Math.PI / 4 : 0) + k * 2 * Math.PI / n; pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`); } return pts.join(' '); }
function oddShapeEl(s, cx, cy, r, attrs) { return s === 'circle' ? `<circle cx="${cx}" cy="${cy}" r="${r}" ${attrs}/>` : `<polygon points="${oddPoly(ODD_SIDES[s], cx, cy + (s === 'tri' ? r * .15 : 0), r * (s === 'tri' ? 1.15 : s === 'sq' ? 1.2 : 1))}" ${attrs}/>`; }
function oddSvg(x) {
  const col = ODD_COL[x.c], r = x.z ? 38 : 24, fill = x.f ? `fill="${col}"` : 'fill="none"';
  const dots = Array.from({ length: x.d }, (_, k) => `<circle cx="${60 - (x.d - 1) * 8 + k * 16}" cy="112" r="5.5" fill="#e8f1f8"/>`).join('');
  return `<svg viewBox="0 0 120 124" class="odd-svg">${oddShapeEl(x.s, 60, 52, r, `${fill} stroke="${col}" stroke-width="5" stroke-linejoin="round"`)}${x.i ? oddShapeEl(x.i, 60, 54, r * .45, `fill="none" stroke="#e8f1f8" stroke-width="4" stroke-linejoin="round"`) : ''}${dots}</svg>`;
}

/* ---------- 🔤 English words (a hand-made bank: the right answer is decided by people, not drawn) ---------- */
const ODD_WORDS = [
  [1, 'food', 'All the others are fruits.', 'apple pear plum banana cherry grape peach', 'carrot potato onion cucumber'],
  [1, 'life', 'All the others are animals.', 'dog cat horse cow sheep goat rabbit', 'car bus train bike'],
  [2, 'look', 'All the others are colours.', 'red blue green yellow purple pink brown', 'table chair window door'],
  [2, 'home', 'All the others are clothes.', 'shirt jacket scarf sweater jeans coat', 'bread cheese soup butter'],
  [3, 'sport', 'All the others are winter sports.', 'skiing snowboarding skating sledding curling', 'surfing swimming diving sailing'],
  [3, 'body', 'All the others are parts of the body.', 'arm leg hand foot knee elbow shoulder', 'cloud river stone forest'],
  [4, 'home', 'All the others are things for the kitchen.', 'fork spoon plate cup knife pan', 'pillow blanket toothbrush towel'],
  [4, 'count', 'All the others are numbers.', 'seven eleven twenty nine thirty four', 'several many few'],
  [5, 'work', 'All the others are jobs.', 'doctor teacher pilot farmer baker driver', 'hospital school airport farm'],
  [5, 'grammar', 'All the others are verbs (doing words).', 'run jump swim write read sing', 'happy quick blue tall'],
  [6, 'grammar', 'All the others are irregular past forms.', 'went saw took ate came wrote', 'walked played jumped watched'],
  [6, 'nature', 'All the others are kinds of weather.', 'rain snow fog wind storm hail', 'mountain valley hill lake'],
  [7, 'meaning', 'All the others mean "very big".', 'huge enormous giant vast massive', 'tiny little narrow'],
  [7, 'life', 'All the others are mammals.', 'dolphin whale seal walrus otter', 'shark tuna cod salmon'],
  [8, 'grammar', 'All the others are adverbs (they tell how something is done).', 'quickly slowly happily carefully loudly', 'lovely friendly lonely silly'],
  [8, 'space', 'All the others are planets.', 'Mars Venus Jupiter Saturn Mercury Neptune', 'Moon Sun Sirius'],
  [9, 'grammar', "All the others are uncountable (you can't say \"two …\").", 'rice water sand milk advice information', 'coin bottle apple idea'],
  [9, 'music', 'All the others are musical instruments.', 'violin piano guitar drum flute trumpet', 'song concert melody'],
  [10, 'spelling', 'All the others have a silent letter.', 'knife write lamb knee wrist comb', 'black drink sweet plant'],
  [10, 'world', 'All the others are continents.', 'Asia Europe Africa Australia Antarctica', 'Canada Brazil Egypt India'],
  [11, 'spelling', 'All the others are made of two words (snow + ball).', 'snowball sunflower football toothbrush rainbow', 'elephant umbrella banana'],
  [11, 'meaning', 'All the others are opposites.', 'hot – cold|up – down|early – late|full – empty|win – lose', 'big – large|fast – quick|begin – start'],
  [12, 'spelling', 'In all the others "un" means "not".', 'unhappy unfair unkind unusual unsafe', 'uncle under unit'],
  [13, 'meaning', 'All the others mean "not afraid".', 'brave bold fearless daring heroic', 'timid cowardly nervous'],
  [13, 'grammar', 'All the others are irregular past participles.', 'written spoken taken broken chosen', 'listened opened finished'],
  [14, 'spelling', 'All the others make another word backwards (stop → pots).', 'stop live star part reward', 'house table green window'],
  [14, 'sound', 'All the others are pairs that sound the same.', 'sea – see|knight – night|pair – pear|hour – our|write – right', 'cat – cut|ship – sheep|live – leave'],
  [15, 'spelling', 'All the others read the same backwards.', 'level radar civic kayak refer noon', 'lever river motor'],
  [15, 'meaning', 'All the others are names for groups of animals.', 'flock herd pack swarm', 'nest den hive'],
  [16, 'spelling', 'All the others use the same letters (listen).', 'silent enlist tinsel inlets listen', 'lintel listed'],
  [16, 'spelling', 'All the others hide a number word (often → ten).', 'often weight stone canine lonely', 'table river apple'],
  [17, 'spelling', 'All the others are still a word without their first letter (bread → read).', 'bread price cloud spark pirate', 'tiger table garden'],
  [18, 'spelling', 'All the others hide an animal (scatter → cat).', 'scatter beard pirate important cowardly', 'window garden silver'],
  [19, 'spelling', 'In all the others the letters are in alphabetical order.', 'almost begin chimp first ghost below', 'plant house green'],
  [20, 'spelling', 'All the others contain three alphabet letters in a row (fiRST).', 'first define hijack stuck', 'planet garden window'],
];
function oddWordTask(lvl) {
  const sp = s => s.includes('|') ? s.split('|') : s.split(' ');
  const pool = ODD_WORDS.filter(w => w[0] <= lvl && w[0] >= lvl - 4), e = oddPick(pool.length ? pool : ODD_WORDS.filter(w => w[0] <= lvl));
  const n = Math.min(oddCount(lvl), sp(e[3]).length + 1), good = oddShuf(sp(e[3])).slice(0, n - 1), bad = oddPick(sp(e[4]));
  const items = oddShuf([...good, bad]), wrong = oddShuf(ODD_WORDS.filter(w => w[1] !== e[1] && w[2] !== e[2] && Math.abs(w[0] - lvl) <= 6)).slice(0, 2).map(w => w[2]);
  return { kind: 'word', items, ans: items.indexOf(bad), why: e[2], wrong, show: x => `<b class="odd-t ${x.length > 7 ? 'sm' : ''}">${esc(x)}</b>`, text: String };
}

/* ---------- 🧊 3D thinking: cube nets and folded paper (everything is computed, so there is always exactly one right answer) ---------- */
const FOLD_COL = ['#e5484d', '#3b82f6', '#22b573', '#f5c400', '#9b5de5', '#f2f2f2'], FOLD_COLN = ['red', 'blue', 'green', 'yellow', 'purple', 'white'];
const fV = { add: (a, b) => a.map((x, i) => x + b[i]), neg: a => a.map(x => -x), dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], key: a => a.join(',') };
const FOLD_AX = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
/* Fold a net (cells [[col,row]]) into a cube that hangs below the paper, so the drawn side is outside, as drawn.
   Each cell gets the cube side (outward normal) it becomes; null when two cells land on the same side (not a cube net). */
function foldNet(cells) {
  const at = new Map(cells.map((c, i) => [c.join(','), i])), F = [];
  F[0] = { n: [0, 0, 1], e: [1, 0, 0], s: [0, -1, 0] };                  // the first cell is the top; east = +x, south (row + 1) = -y
  const q = [0], D = [[1, 0, 'e', 1], [-1, 0, 'e', -1], [0, 1, 's', 1], [0, -1, 's', -1]];
  while (q.length) {
    const i = q.shift(), [c, r] = cells[i], f = F[i];
    for (const [dc, dr, ax, sg] of D) {
      const j = at.get(`${c + dc},${r + dr}`); if (j === undefined || F[j]) continue;
      const d3 = sg > 0 ? f[ax] : fV.neg(f[ax]), g = { n: d3, e: f.e, s: f.s };   // fold over the edge: that way becomes the new side…
      const nd = sg > 0 ? fV.neg(f.n) : f.n; g[ax] = nd;                            // …and going on that way now points down the side
      F[j] = g; q.push(j);
    }
  }
  const n = F.map(f => f && fV.key(f.n));
  return n.every(Boolean) && new Set(n).size === 6 ? F.map(f => f.n) : null;
}
function foldHexo() {                                                     // a random connected shape of 6 squares
  const cells = [[0, 0]], has = new Set(['0,0']);
  while (cells.length < 6) { const [c, r] = oddPick(cells), [dc, dr] = oddPick([[1, 0], [-1, 0], [0, 1], [0, -1]]), k = `${c + dc},${r + dr}`; if (!has.has(k)) { has.add(k); cells.push([c + dc, r + dr]); } }
  const mc = Math.min(...cells.map(x => x[0])), mr = Math.min(...cells.map(x => x[1]));
  return cells.map(([c, r]) => [c - mc, r - mr]);
}
const foldShapeKey = cells => {                                           // the same shape turned or flipped = the same key
  const vars = []; let p = cells;
  for (let f = 0; f < 2; f++) { for (let t = 0; t < 4; t++) { p = p.map(([c, r]) => [r, -c]); const mc = Math.min(...p.map(x => x[0])), mr = Math.min(...p.map(x => x[1]));
    vars.push(p.map(([c, r]) => [c - mc, r - mr]).map(x => x.join(',')).sort().join(' ')); } p = p.map(([c, r]) => [-c, r]); }
  return vars.sort()[0];
};
function foldNetSvg(cells, cols, sz = 22) {
  const W = Math.max(...cells.map(x => x[0])) + 1, H = Math.max(...cells.map(x => x[1])) + 1;
  return `<svg viewBox="-2 -2 ${W * sz + 4} ${H * sz + 4}" class="fold-net" style="width:${Math.min(170, (W * sz + 4) * 1.6)}px">${cells.map(([c, r], i) =>
    `<rect x="${c * sz}" y="${r * sz}" width="${sz}" height="${sz}" fill="${cols ? FOLD_COL[cols[i]] : '#cfe3f2'}" stroke="#0b1722" stroke-width="1.6"/>`).join('')}</svg>`;
}
// a cube seen from above-front: top / left / right sides showing colours t, l, r
function foldCubeSvg([t, l, r]) {
  const P = a => a.map(p => p.join(',')).join(' '), sh = (c, o) => `<polygon points="${c}" fill="#000" opacity="${o}"/>`;
  const top = P([[60, 14], [100, 37], [60, 60], [20, 37]]), lf = P([[20, 37], [60, 60], [60, 106], [20, 83]]), rt = P([[60, 60], [100, 37], [100, 83], [60, 106]]);
  return `<svg viewBox="0 0 120 120" class="odd-svg"><polygon points="${top}" fill="${FOLD_COL[t]}"/><polygon points="${lf}" fill="${FOLD_COL[l]}"/>${sh(lf, .12)}<polygon points="${rt}" fill="${FOLD_COL[r]}"/>${sh(rt, .26)}
    <g fill="none" stroke="#0b1722" stroke-width="2.5" stroke-linejoin="round"><polygon points="${top}"/><polygon points="${lf}"/><polygon points="${rt}"/></g></svg>`;
}
/* Which cube? The colour of each side is known from the fold. A view shows 3 sides around one corner: top t, left l (front), right r.
   Seen from the front-right, (right, left, top) = (+x, -y, +z): any real view has det(r, l, t) = -1. det +1 = the mirror image (impossible). */
function foldCubeTask(lvl) {
  for (let tries = 0; tries < 60; tries++) {
    const cells = foldHexo(), N = foldNet(cells); if (!N) continue;
    const col = oddShuf([0, 1, 2, 3, 4, 5]), colOf = v => col[N.findIndex(n => fV.key(n) === fV.key(v))];
    const det = (r, l, t) => fV.dot(fV.cross(r, l), t), orth = (a, b) => fV.dot(a, b) === 0;
    const views = []; for (const t of FOLD_AX) for (const l of FOLD_AX) for (const r of FOLD_AX) views.push({ t, l, r });
    const real = views.filter(v => orth(v.t, v.l) && orth(v.t, v.r) && orth(v.l, v.r) && det(v.r, v.l, v.t) === -1);
    const mirror = views.filter(v => orth(v.t, v.l) && orth(v.t, v.r) && orth(v.l, v.r) && det(v.r, v.l, v.t) === 1);
    const opp = views.filter(v => { const ks = [v.t, v.l, v.r].map(fV.key); if (new Set(ks).size < 3) return false; const pairs = [[v.t, v.l], [v.t, v.r], [v.l, v.r]];
      return pairs.filter(([a, b]) => fV.dot(a, b) === -1).length === 1 && pairs.filter(([a, b]) => fV.dot(a, b) === 0).length === 2; });
    const nMir = lvl < 6 ? 0 : lvl < 12 ? oddRnd(1, 2) : 3, n = lvl < 4 ? 3 : 4;
    const pickD = (L, k, used) => oddShuf(L).filter(v => { const s = [v.t, v.l, v.r].map(colOf).join(); if (used.has(s)) return false; used.add(s); return true; }).slice(0, k);
    const right = oddPick(real), used = new Set([[right.t, right.l, right.r].map(colOf).join()]);
    const wrongs = [...pickD(mirror, Math.min(nMir, n - 1), used), ...pickD(opp, n - 1 - Math.min(nMir, n - 1), used)];
    if (wrongs.length < n - 1) continue;
    const items = oddShuf([right, ...wrongs]), ans = items.indexOf(right), ex = wrongs.map(v => {
      const sides = [v.t, v.l, v.r], o = [[0, 1], [0, 2], [1, 2]].find(([a, b]) => fV.dot(sides[a], sides[b]) === -1);
      return o ? `${FOLD_COLN[colOf(sides[o[0]])]} and ${FOLD_COLN[colOf(sides[o[1]])]} are opposite sides: you never see them together` : null; }).filter(Boolean);
    const mirr = wrongs.length - ex.length;
    return { kind: 'fold', q: 'Fold this net into a cube. Which cube is it?', head: foldNetSvg(cells, cells.map((_, i) => col[i])), items: items.map(v => [v.t, v.l, v.r].map(colOf)), ans, time: 40,
      why: `Fold it in your head, side by side.${ex.length ? ' ' + [...new Set(ex)].slice(0, 2).join('; ') + '.' : ''}${mirr ? ` ${mirr === 1 ? 'One cube is' : 'Some cubes are'} the mirror image: the right colours, but going round the corner the wrong way.` : ''}`,
      wrong: [], show: foldCubeSvg, text: x => `top ${FOLD_COLN[x[0]]}, left ${FOLD_COLN[x[1]]}, right ${FOLD_COLN[x[2]]}` };
  }
  return null;
}
// Which net does NOT fold into a cube?
function foldNetTask(lvl) {
  const n = lvl < 8 ? 3 : 4, good = [], keys = new Set(); let bad = null;
  for (let t = 0; t < 2000 && (good.length < n - 1 || !bad); t++) {
    const c = foldHexo(), k = foldShapeKey(c); if (keys.has(k)) continue;
    if (foldNet(c)) { if (good.length < n - 1) { good.push(c); keys.add(k); } }
    else if (!bad) { bad = c; keys.add(k); }
  }
  if (!bad || good.length < n - 1) return null;
  const items = oddShuf([...good, bad]);
  return { kind: 'fold', q: 'Which of these will NOT fold into a cube?', items, ans: items.indexOf(bad), time: 35,
    why: 'Fold it in your head: two of its squares would land on the same side of the cube, and one side would stay open.', wrong: [],
    show: c => foldNetSvg(c), text: () => 'this net' };
}
/* Folded paper: a 4×4 sheet is folded (half, quarter, then corner to corner), a hole is punched, then it is opened.
   Unfolding = mirror every hole across each fold line, last fold first. */
const PAPER_FOLDS = {
  L: { line: [[2, 0], [2, 4]], m: ([x, y]) => [4 - x, y], keep: ([x]) => x < 2, h: ([x]) => 2 - x, say: 'the right half onto the left' },
  R: { line: [[2, 0], [2, 4]], m: ([x, y]) => [4 - x, y], keep: ([x]) => x > 2, h: ([x]) => x - 2, say: 'the left half onto the right' },
  T: { line: [[0, 2], [4, 2]], m: ([x, y]) => [x, 4 - y], keep: ([, y]) => y < 2, h: ([, y]) => 2 - y, say: 'the bottom half up' },
  D: { line: [[0, 0], [4, 4]], m: ([x, y]) => [y, x], keep: ([x, y]) => x > y, h: ([x, y]) => x - y, say: 'corner to corner' },
};
function paperRegion(seq) { const pts = []; for (let x = .25; x < 4; x += .5) for (let y = .25; y < 4; y += .5) if (seq.every(f => PAPER_FOLDS[f].keep([x, y]))) pts.push([x, y]); return pts; }
const paperOpen = (seq, holes) => { let h = holes; for (const f of [...seq].reverse()) h = [...h, ...h.map(PAPER_FOLDS[f].m)]; return h; };
const paperKey = h => [...new Set(h.map(p => p.map(v => v.toFixed(2)).join(',')))].sort().join(' ');
function paperSvg(holes, seq = [], step = -1) {
  const s = 26, r = [], lines = seq.slice(0, step).map(f => PAPER_FOLDS[f]);
  let poly = [[0, 0], [4, 0], [4, 4], [0, 4]];                            // the folded sheet: the square cut by each fold's half-plane
  for (const f of seq.slice(0, Math.max(0, step))) { const h = PAPER_FOLDS[f].h, out = [];
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], ha = h(a), hb = h(b); if (ha >= 0) out.push(a); if (ha * hb < 0) { const t = ha / (ha - hb); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); } }); poly = out; }
  r.push(`<polygon points="${poly.map(([x, y]) => `${x * s},${y * s}`).join(' ')}" fill="#eaf2f8" stroke="#9fb6c8" stroke-width="1.2"/>`);
  const cut = step >= 0 && seq[step] ? PAPER_FOLDS[seq[step]].line : null;
  return `<svg viewBox="-3 -3 ${4 * s + 6} ${4 * s + 6}" class="odd-svg paper">${step >= 0 ? `<rect x="0" y="0" width="${4 * s}" height="${4 * s}" fill="none" stroke="rgba(255,255,255,.18)" stroke-dasharray="3 3"/>` : ''}${r.join('')}
    ${step < 0 ? `<rect x="0" y="0" width="${4 * s}" height="${4 * s}" fill="none" stroke="#9fb6c8" stroke-width="1.5"/>` : ''}
    ${cut ? `<line x1="${cut[0][0] * s}" y1="${cut[0][1] * s}" x2="${cut[1][0] * s}" y2="${cut[1][1] * s}" stroke="#e5484d" stroke-width="3" stroke-dasharray="7 5"/>` : ''}
    ${holes.map(([x, y]) => `<circle cx="${x * s}" cy="${y * s}" r="${s * .16}" fill="#0b1722"/>`).join('')}</svg>`;
}
function paperTask(lvl) {
  const seqs = lvl < 4 ? [['L'], ['R'], ['T']] : lvl < 9 ? [['L', 'T'], ['R', 'T'], ['T', 'L']] : lvl < 14 ? [['L', 'T'], ['R', 'T'], ['D'], ['T', 'R']] : [['D', 'T'], ['L', 'T', 'D'], ['D', 'L'], ['L', 'T']];
  for (let t = 0; t < 80; t++) {
    const seq = oddPick(seqs), reg = paperRegion(seq); if (!reg.length) continue;
    const holes = oddShuf(reg).slice(0, lvl < 10 ? 1 : 2), open = paperOpen(seq, holes), K = paperKey(open);
    const fake = [
      [...holes, ...holes.map(([x, y]) => [x + (x < 2 ? 2 : -2), y])],                    // slid across, not mirrored
      paperOpen(seq.slice(1), holes),                                                     // forgot one fold
      paperOpen(seq.map(f => f === 'T' ? 'L' : f === 'L' || f === 'R' ? 'T' : f), holes), // mirrored the wrong way
      open.filter((_, i) => i !== open.length - 1),                                       // one hole missing
      [...open, [4 - holes[0][1], holes[0][0]]],                                         // one hole too many
      open.map(([x, y]) => [x, y < 2 ? y + .5 : y - .5]),                                 // all in the wrong place
    ].map(h => h.filter(([x, y]) => x > 0 && x < 4 && y > 0 && y < 4));
    const seen = new Set([K]), wrongs = [];
    for (const h of oddShuf(fake)) { const k = paperKey(h); if (h.length && !seen.has(k)) { seen.add(k); wrongs.push(h); } }
    const n = lvl < 6 ? 3 : 4; if (wrongs.length < n - 1) continue;
    const items = oddShuf([open, ...wrongs.slice(0, n - 1)]);
    const steps = seq.map((f, i) => `<div class="pf-st">${paperSvg([], seq, i)}<small>${i + 1}. Fold ${PAPER_FOLDS[f].say}</small></div>`).join('') +
      `<div class="pf-st">${paperSvg(holes, seq, seq.length)}<small>${seq.length + 1}. Punch ${holes.length === 1 ? 'a hole' : '2 holes'}</small></div>`;
    return { kind: 'fold', q: 'Now open the paper. What does it look like?', head: `<div class="pf-row">${steps}</div>`, items, ans: items.indexOf(open), time: 30 + seq.length * 15,
      why: `Open it fold by fold, last fold first: each hole gets a mirror twin on the other side of that fold line. ${seq.length} fold${seq.length > 1 ? 's' : ''} → ${open.length} holes.`, wrong: [],
      show: h => paperSvg(h), text: h => `${h.length} holes` };
  }
  return null;
}
function oddFoldTask(lvl) {
  const k = lvl < 3 ? oddPick(['cube', 'paper']) : oddPick(['cube', 'cube', 'net', 'paper', 'paper']);
  return k === 'cube' ? foldCubeTask(lvl) : k === 'net' ? foldNetTask(lvl) : paperTask(lvl);
}
/* ---------- 🎣 Spot the scam: real-looking messages; one is a scam. He picks it, then says why (the red flag). Made-up names only. ---------- */
const SCAM_WHY = {
  code: 'It asks for a password or a code that was sent to you. Real companies and real friends never ask for that.',
  rush: 'It rushes or scares you ("now!", "or your account is deleted") so you act before you think.',
  prize: 'It promises a prize or free stuff you never asked for. Too good to be true.',
  link: 'The link or the sender is fake: it only looks like the real name.',
  pay: 'It wants money in a strange way: gift cards, a "small fee", card numbers, sending money to a stranger.',
  secret: 'It asks you to keep it secret from your parents. Nobody honest asks that.',
  who: 'Someone says they are a person you know, but from a new number or account, and they want something.',
};
// [level, from, channel (sms | chat | mail), text, red flag]
const SCAMS = [
  [1, '+44 7700 900123', 'sms', 'CONGRATULATIONS!!! You won a new phone 🎉 Claim it now: free-prize-win.xyz', 'prize'],
  [1, 'GameHub Team', 'chat', 'Your account will be DELETED in 1 hour!!! Send us your password to save it.', 'code'],
  [2, 'FreeGems', 'chat', 'FREE 10,000 gems for you! Just type your login and password here: gems-free.top', 'prize'],
  [2, 'Unknown', 'sms', 'Your phone has 5 viruses!!! Tap here NOW to clean it or all your photos will be lost.', 'rush'],
  [3, 'Mr. Brown (teacher)', 'mail', 'Hi, it is Mr. Brown. I need 3 gift cards for a class surprise. Buy them and send me the codes. Don\'t tell anyone!', 'secret'],
  [3, '+7 900 555 01 23', 'sms', 'Hi, it\'s Mom. My phone broke, this is my new number. A code just came to your phone, send it to me quickly.', 'who'],
  [4, 'FastPost', 'sms', 'Your parcel is waiting. Pay a 1.99 delivery fee here or it goes back: fastpost-help.info', 'pay'],
  [4, 'Max (new friend)', 'chat', 'I\'m a famous streamer 😎 I give free skins to my fans. Send me your login and I\'ll add them to your account.', 'code'],
  [5, 'GameHub Support', 'chat', 'We noticed a problem with your account. Please reply with the 6-digit code we just sent you, to prove it is you.', 'code'],
  [5, 'Lucky Draw', 'mail', 'You are our 1,000,000th visitor! To get your prize, pay only 5 for shipping. Offer ends today!', 'pay'],
  [6, 'SnowBank', 'sms', 'SnowBank: your card is blocked. Call +1 202 555 0199 now and tell us your card number and PIN to open it.', 'code'],
  [6, 'GameHub', 'mail', 'Your weekly reward is ready! Log in to collect it: gamehub-rewards.login-check.co', 'link'],
  [7, 'Coach Mike', 'chat', 'Hey, it\'s Coach Mike, new account 👋 Can you lend me money for the team bus? Send it to this card, I\'ll pay you back.', 'who'],
  [7, 'Ski Shop', 'mail', 'You paid twice for your skates by mistake! To get your money back, send us the numbers on your parent\'s card.', 'pay'],
  [8, 'Video Share', 'chat', 'omg is this you in this video?? 😂😂 vid-share.click/x7k2', 'link'],
  [8, 'Prize Team', 'sms', 'You won the school raffle! 🎁 Tell your name, address and when your parents are not at home, and we bring it.', 'prize'],
  [9, 'PayFast', 'mail', 'Unusual login from another country. If it wasn\'t you, confirm your account within 24 hours at payfasst-secure.com', 'link'],
  [10, 'GameHub', 'mail', 'From: support@gamehub.com.account-check.net — Your password expires today. Change it here to keep your items.', 'link'],
  [11, 'Talent Agency', 'chat', 'We loved your videos! We want you in a game ad 🌟 Send photos and your address. Keep it secret from your parents, it\'s a surprise!', 'secret'],
  [12, 'Crypto Kid', 'chat', 'My cousin doubled his money in 1 hour 🚀 Send 50 to this wallet and get 100 back tonight. Only 3 places left!', 'pay'],
  [13, 'Dad', 'chat', 'Hi son, I\'m writing from a friend\'s phone, mine died. Send me the code from GameHub that you just got, I need to buy something.', 'who'],
  [14, 'SnowBank Security', 'sms', 'SnowBank: someone tried to pay with your card. To stop it, approve the request in this link: snowbank.secure-stop.net', 'link'],
  [15, 'GameHub', 'chat', 'Hi! I am a GameHub moderator. Your account was reported. To avoid a ban, verify it in the next 10 minutes: gamehub.help-verify.io', 'rush'],
  [16, 'Anna', 'chat', 'Hi! We met at the ski camp, remember? 😊 I\'m a bit lonely. Let\'s talk here only, don\'t tell your parents about me, ok?', 'secret'],
  [18, 'City Post', 'mail', 'We could not deliver your parcel (wrong address). Please update it and pay 0.50 for re-delivery: citypost.delivery-update.com', 'pay'],
  [20, 'GameHub', 'sms', 'GameHub: a new device logged in. If this was not you, reply STOP and the 6-digit code we sent, so we can block it.', 'code'],
];
// [level, from, channel, text] — honest messages: no rush, no prize, no code wanted, no strange link, nothing secret
const HONEST = [
  [1, 'Mom', 'sms', 'I\'m at the shop. Do you want apples or pears?'],
  [1, 'Max', 'chat', 'gg! 😄 want to play again tomorrow after school?'],
  [1, 'School', 'mail', 'Reminder: the ski trip is on Friday. Please bring warm gloves and a snack.'],
  [2, 'Coach Mike', 'sms', 'Training moves to 18:00 today. See you at the rink!'],
  [2, 'Grandma', 'sms', 'Happy Friday, my dear! Call me when you have time. ❤️'],
  [3, 'FastPost', 'sms', 'FastPost: your parcel was delivered to your mailbox at 14:05.'],
  [3, 'Dad', 'chat', 'Did you do your English session? Good job yesterday 👍'],
  [4, 'GameHub', 'sms', 'GameHub: your login code is 482913. Never share this code with anyone, not even with GameHub staff.'],
  [4, 'Library', 'mail', 'The book you asked for is ready. You can pick it up until next Tuesday.'],
  [5, 'SnowBank', 'sms', 'SnowBank: you paid 12.50 at Ski Shop. If this was not you, call the number on the back of your card.'],
  [6, 'GameHub', 'mail', 'Your password was changed. If it wasn\'t you, open the GameHub app yourself and go to Settings → Security.'],
  [7, 'School', 'mail', 'The school is closed on Monday because of the snow storm. Lessons are online, the link is in your school app.'],
  [8, 'Max', 'chat', 'Can you send me the homework photo? I forgot to write it down 😅'],
  [9, 'SnowBank', 'mail', 'Reminder: SnowBank will NEVER ask for your PIN, password or codes. If someone does, it is a scam.'],
  [10, 'Ski Shop', 'mail', 'Thank you for your order #20341. Your skates will be ready to collect on Saturday.'],
  [12, 'GameHub', 'chat', 'Season 5 starts on Monday! New maps and skins are in the shop. Have fun!'],
  [14, 'Coach Mike', 'chat', 'Great game today! Parents: the team photo is on the club website, as usual.'],
];
const SCAM_ICO = { sms: '📱', chat: '💬', mail: '✉️' };
const scamCard = m => `<div class="scam-m"><div class="scam-f">${SCAM_ICO[m[2]]} <b>${esc(m[1])}</b></div><div class="scam-t">${esc(m[3])}</div></div>`;
function oddScamTask(lvl) {
  const pool = SCAMS.filter(s => s[0] <= lvl && s[0] >= lvl - 6), s = oddPick(pool.length ? pool : SCAMS.filter(x => x[0] <= lvl));
  const n = lvl < 6 ? 3 : 4, honest = oddShuf(HONEST.filter(h => h[0] <= lvl + 2)).slice(0, n - 1), items = oddShuf([s, ...honest]);
  const wrong = oddShuf(Object.keys(SCAM_WHY).filter(k => k !== s[4])).slice(0, 2).map(k => SCAM_WHY[k]);
  return { kind: 'scam', q: 'One of these messages is a scam. Which one?', items, ans: items.indexOf(s), time: 50 + n * 10, whyAlways: true,
    why: SCAM_WHY[s[4]], wrong, show: scamCard, text: m => `the message from ${m[1]}` };
}

/* ---------- a run of 10 ---------- */
const ODD_MAKE = { shape: oddShapeTask, num: oddNumTask, word: oddWordTask, letter: oddLetTask, fold: oddFoldTask, scam: oddScamTask };
async function oddState() {
  let S = await kvGet('odd');
  if (!S) { const last = LOG.filter(x => x.kind === 'odd' && x.lv).pop(); S = { r: { ...(last?.lv || {}) } }; }
  for (const [k] of ODD_KINDS) if (!(S.r[k] > 0)) S.r[k] = oddCfg().start;
  return S;
}
const oddLvl = r => Math.max(1, Math.min(20, Math.floor(r)));
const oddCoinsToday = () => LOG.filter(x => x.kind === 'odd' && x.day === ymd()).reduce((a, x) => a + (x.coins || 0), 0);
function oddButton() {
  if (!oddCfg().on) return '';
  const last = LOG.filter(x => x.kind === 'odd').pop(), lv = last?.lv;
  return `<button class="vbtn oddbtn" data-action="odd"><span class="vb-ico">🧠</span><span class="vb-tx"><b>Logic</b><small>${lv ? ODD_KINDS.map(([k, i]) => `${i} ${oddLvl(lv[k] || 1)}`).join(' · ') : 'Find the one that does not belong · 10 tasks'}</small></span></button>`;
}
async function openOdd() {
  if (sess) return;
  const S = await oddState(), C = oddCfg(), start = Date.now(), id = uid(), N = 10;
  const K = ODD_KINDS.map(k => k[0]), kinds = oddShuf([...K, ...oddShuf(K).slice(0, N - K.length)]), lv0 = { ...S.r };   // every kind once, the rest at random
  const res = { n: 0, right: 0, coins: 0, by: {} };
  let i = 0, task = null, timer = null, phase = 'pick', left = 0, picked = -1;
  const sc = openScrim(`<div class="dlg odd" style="max-width:520px"><div class="odd-top"><span id="odd-h"></span><button class="pill" id="odd-x">✕</button></div><div class="odd-bar"><i id="odd-tb"></i></div><div id="odd-b"></div></div>`);
  const $o = s => sc.querySelector(s);
  const stop = () => { clearInterval(timer); timer = null; };
  const vis = () => { if (document.hidden && task && phase !== 'done') answer(-1, 'You left the app: that counts as a miss.'); };
  document.addEventListener('visibilitychange', vis);
  const close = () => { stop(); document.removeEventListener('visibilitychange', vis); sc.close(); render(); };
  $o('#odd-x').onclick = async () => { if (phase === 'done') return close(); if (res.n && !confirm('Stop now? The tasks you did still count.')) return; await finish(); };
  function next() {
    if (i >= N) return finish();
    const k = kinds[i], lvl = oddLvl(S.r[k]);
    task = null; for (let t = 0; t < 5 && !task; t++) task = ODD_MAKE[k](lvl);
    if (!task) { i++; return next(); }
    task.lvl = lvl; phase = 'pick'; picked = -1; left = 40 + lvl * 4 + (task.time || 0);
    const [, ico, name] = ODD_KINDS.find(x => x[0] === k);
    $o('#odd-h').innerHTML = `<b>${i + 1}/${N}</b> · ${ico} ${name} · level ${lvl}`;
    $o('#odd-b').innerHTML = `${task.head ? `<div class="odd-head">${task.head}</div>` : ''}<p class="odd-q">${task.q || 'Which one does not belong?'}</p><div class="odd-grid n${task.items.length} k-${task.kind}">${task.items.map((x, j) => `<button class="odd-it" data-oi="${j}">${task.show(x)}</button>`).join('')}</div><div id="odd-r"></div>`;
    stop(); const T = left; $o('#odd-tb').style.width = '100%';
    timer = setInterval(() => { left--; $o('#odd-tb').style.width = Math.max(0, left / T * 100) + '%'; if (left <= 0) answer(-1, "Time's up."); }, 1000);
  }
  function answer(j, note = '') {
    if (phase !== 'pick' && phase !== 'why') return;
    const t = task, ok = j === t.ans;
    if (ok && phase === 'pick' && (t.lvl >= 6 || t.whyAlways) && t.wrong.length >= 2) {           // from level 6: also say why
      phase = 'why'; picked = j; sc.querySelectorAll('.odd-it').forEach((b, q) => b.classList.toggle('sel', q === j));
      const rs = oddShuf([t.why, ...t.wrong.slice(0, 2)]);
      $o('#odd-r').innerHTML = `<p class="odd-q">Why? Choose the rule.</p>${rs.map(r => `<button class="odd-why" data-ow="${esc(r)}">${esc(r)}</button>`).join('')}`;
      return;
    }
    settle(ok, note);
  }
  function settle(ok, note) {
    stop(); phase = 'shown';
    const t = task, k = t.kind, before = oddLvl(S.r[k]);
    S.r[k] = Math.max(1, Math.min(20.9, S.r[k] + (ok ? .5 : -1)));
    res.n++; if (ok) res.right++;
    const c = ok ? Math.max(0, Math.min(t.lvl * C.coins, C.cap - oddCoinsToday() - res.coins)) : 0; res.coins += c;
    res.by[k] = res.by[k] || { n: 0, ok: 0 }; res.by[k].n++; if (ok) res.by[k].ok++;
    sc.querySelectorAll('.odd-it').forEach((b, q) => { b.disabled = true; b.classList.toggle('good', q === t.ans); b.classList.toggle('bad', !ok && q === picked); });
    const after = oddLvl(S.r[k]);
    $o('#odd-r').innerHTML = `<div class="odd-fb ${ok ? 'ok' : 'no'}"><b>${ok ? '✓ Right!' : '✗ Not this time.'}</b>${note ? ` ${esc(note)}` : ''}<br>${t.kind === 'scam' ? 'The scam' : t.q ? 'The answer' : 'The odd one'}: <b>${esc(t.text(t.items[t.ans]))}</b>. ${esc(t.why)}${c ? `<br><span class="gold-num">+${c} coins</span>` : ''}${after !== before ? `<br>${after > before ? '⬆️' : '⬇️'} Level ${after}` : ''}</div>
      <button class="primary" id="odd-n">${i + 1 < N ? 'Next' : 'Finish'}</button>`;
    if (ok && 'vibrate' in navigator) navigator.vibrate(30);
    $o('#odd-n').onclick = () => { i++; next(); };
  }
  sc.addEventListener('click', e => {
    const b = e.target.closest('[data-oi]'); if (b && phase === 'pick') { picked = +b.dataset.oi; return answer(picked); }
    const w = e.target.closest('[data-ow]'); if (w && phase === 'why') { const ok = w.dataset.ow === task.why; w.classList.add(ok ? 'good' : 'bad'); return settle(ok, ok ? '' : 'Right one, but not the right rule.'); }
  });
  async function finish() {
    stop(); phase = 'done'; await kvSet('odd', S);
    if (res.n) {
      LOG.push({ id, kind: 'odd', day: ymd(new Date(start)), start, end: Date.now(), ok: true, quit: false, slot: -1, n: res.n, right: res.right, coins: res.coins, by: res.by, lv: { ...S.r } });
      await kvSet('sessions', LOG); syncData();
    }
    const up = ODD_KINDS.filter(([k]) => oddLvl(S.r[k]) !== oddLvl(lv0[k]));
    $o('#odd-h').innerHTML = '<b>🧠 Logic</b>'; $o('.odd-bar').style.visibility = 'hidden';
    $o('#odd-b').innerHTML = `<h2 style="margin:8px 0">${res.right} of ${res.n} right</h2>
      <div class="odd-lv">${ODD_KINDS.map(([k, ic, nm]) => `<div><span>${ic}</span><b>${oddLvl(S.r[k])}</b><small>${nm}${up.some(u => u[0] === k) ? (oddLvl(S.r[k]) > oddLvl(lv0[k]) ? ' ⬆️' : ' ⬇️') : ''}</small></div>`).join('')}</div>
      ${res.coins ? `<p class="gold-num" style="font-size:20px">+${res.coins} coins</p>` : oddCoinsToday() >= C.cap ? `<p class="hint">Today's coins for puzzles are used up (${C.cap}). Levels still go up.</p>` : ''}
      <button class="primary" id="odd-done">Done</button>`;
    if (res.n && res.right / res.n >= .8) confetti(60);
    $o('#odd-done').onclick = close;
  }
  next();
}
