/* 🧩 Odd one out — logic training for Dobrynia (loaded by index.html only, after shared.js).
   Four kinds: 🔷 shapes · 🔢 numbers · 🔤 English words · 🅰️ letters. Each has its own level 1–20 that follows him:
   right → up a little, wrong → down more, so he stays at "hard but possible".
   Shapes, numbers and letters are made fresh every time from rules with a known answer; a task is thrown away and made again
   if any OTHER rule (of his level or a bit above) would also single out a different item, so there is always one fair answer.
   From level 6 a right tap must also come with the right reason (one of three), so lucky guesses don't count.
   A run = 10 tasks. It is logged as {kind: 'odd', n, right, lv, coins} (never fills a session slot, never counts as English time). */

const ODD_KINDS = [['shape', '🔷', 'Shapes'], ['num', '🔢', 'Numbers'], ['word', '🔤', 'Words'], ['letter', '🅰️', 'Letters']];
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

/* ---------- a run of 10 ---------- */
const ODD_MAKE = { shape: oddShapeTask, num: oddNumTask, word: oddWordTask, letter: oddLetTask };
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
  return `<button class="vbtn oddbtn" data-action="odd"><span class="vb-ico">🧩</span><span class="vb-tx"><b>Odd one out</b><small>${lv ? ODD_KINDS.map(([k, i]) => `${i} ${oddLvl(lv[k] || 1)}`).join(' · ') : 'Find the one that does not belong · 10 tasks'}</small></span></button>`;
}
async function openOdd() {
  if (sess) return;
  const S = await oddState(), C = oddCfg(), start = Date.now(), id = uid(), N = 10;
  const kinds = oddShuf([...Array(N)].map((_, i) => ODD_KINDS[i % 4][0])), lv0 = { ...S.r };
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
    task.lvl = lvl; phase = 'pick'; picked = -1; left = 40 + lvl * 4;
    const [, ico, name] = ODD_KINDS.find(x => x[0] === k);
    $o('#odd-h').innerHTML = `<b>${i + 1}/${N}</b> · ${ico} ${name} · level ${lvl}`;
    $o('#odd-b').innerHTML = `<p class="odd-q">Which one does not belong?</p><div class="odd-grid n${task.items.length} k-${task.kind}">${task.items.map((x, j) => `<button class="odd-it" data-oi="${j}">${task.show(x)}</button>`).join('')}</div><div id="odd-r"></div>`;
    stop(); const T = left; $o('#odd-tb').style.width = '100%';
    timer = setInterval(() => { left--; $o('#odd-tb').style.width = Math.max(0, left / T * 100) + '%'; if (left <= 0) answer(-1, "Time's up."); }, 1000);
  }
  function answer(j, note = '') {
    if (phase !== 'pick' && phase !== 'why') return;
    const t = task, ok = j === t.ans;
    if (ok && phase === 'pick' && t.lvl >= 6 && t.wrong.length >= 2) {           // from level 6: also say why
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
    $o('#odd-r').innerHTML = `<div class="odd-fb ${ok ? 'ok' : 'no'}"><b>${ok ? '✓ Right!' : '✗ Not this time.'}</b>${note ? ` ${esc(note)}` : ''}<br>The odd one: <b>${esc(t.text(t.items[t.ans]))}</b>. ${esc(t.why)}${c ? `<br><span class="gold-num">+${c} coins</span>` : ''}${after !== before ? `<br>${after > before ? '⬆️' : '⬇️'} Level ${after}` : ''}</div>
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
    $o('#odd-h').innerHTML = '<b>🧩 Odd one out</b>'; $o('.odd-bar').style.visibility = 'hidden';
    $o('#odd-b').innerHTML = `<h2 style="margin:8px 0">${res.right} of ${res.n} right</h2>
      <div class="odd-lv">${ODD_KINDS.map(([k, ic, nm]) => `<div><span>${ic}</span><b>${oddLvl(S.r[k])}</b><small>${nm}${up.some(u => u[0] === k) ? (oddLvl(S.r[k]) > oddLvl(lv0[k]) ? ' ⬆️' : ' ⬇️') : ''}</small></div>`).join('')}</div>
      ${res.coins ? `<p class="gold-num" style="font-size:20px">+${res.coins} coins</p>` : oddCoinsToday() >= C.cap ? `<p class="hint">Today's coins for puzzles are used up (${C.cap}). Levels still go up.</p>` : ''}
      <button class="primary" id="odd-done">Done</button>`;
    if (res.n && res.right / res.n >= .8) confetti(60);
    $o('#odd-done').onclick = close;
  }
  next();
}
