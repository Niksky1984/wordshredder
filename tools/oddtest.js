// 🧪 🧠 Logic tasks (odd.js): every kind makes fair tasks at every level, and the 3D maths is right. Exits 1 on a failure.
// Runs in the Tests workflow: node tools/oddtest.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = { console, Date, Math, JSON, setInterval: () => 0, setTimeout: () => 0, structuredClone, crypto: require('crypto').webcrypto, navigator: {}, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const src = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
vm.runInContext(src('shared.js') + '\n;var CFG = structuredClone(CFG_DEFAULT), LOG = []; const clock = () => new Date();\n' + src('odd.js') + `
;this.api = { ODD_KINDS, ODD_MAKE, foldNet, foldShapeKey, paperRegion, paperOpen, paperKey, PAPER_FOLDS };`, ctx);
const A = ctx.api;
let fails = 0;
const ok = (cond, what) => { if (!cond) { fails++; console.log('❌ ' + what); } else console.log('✅ ' + what); };

// 1. every kind, every level: a task comes out, the answer is one of the items, the reason is there and differs from the wrong reasons
for (const [k, ico, name] of A.ODD_KINDS) {
  const bad = []; let made = 0;
  for (let lvl = 1; lvl <= 20; lvl++) for (let i = 0; i < 40; i++) {
    let t = null; for (let tr = 0; tr < 5 && !t; tr++) t = A.ODD_MAKE[k](lvl);
    if (!t) { if (k !== 'word') bad.push(`no task at level ${lvl}`); continue; }   // words need his word list (empty here)
    made++;
    if (!(t.ans >= 0 && t.ans < t.items.length)) bad.push(`answer out of range at ${lvl}`);
    if (!t.why || !Array.isArray(t.wrong) || t.wrong.includes(t.why)) bad.push(`reasons at ${lvl}`);
    if ((lvl >= 6 && k !== 'fold' || t.whyAlways) && t.wrong.length < 2) bad.push(`fewer than 2 wrong reasons at ${lvl}`);
    if (typeof t.show(t.items[t.ans]) !== 'string' || typeof t.text(t.items[t.ans]) !== 'string') bad.push(`show/text at ${lvl}`);
    if (k === 'fold' || k === 'scam') { const keys = t.items.map(x => JSON.stringify(x)); if (new Set(keys).size !== keys.length) bad.push(`two equal choices at ${lvl}`); }
  }
  ok(!bad.length, `${ico} ${name}: ${made} tasks${bad.length ? ' — ' + [...new Set(bad)].slice(0, 4).join('; ') : ''}`);
}

// 2. 🧊 cube nets: of the 35 shapes of 6 squares, exactly the 11 known nets fold into a cube
{
  const shapes = new Map(), grow = cells => {
    if (cells.length === 6) { shapes.set(A.foldShapeKey(cells), cells); return; }
    for (const [x, y] of cells) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const c = [x + dx, y + dy]; if (cells.some(([a, b]) => a === c[0] && b === c[1])) continue;
      const n = [...cells, c]; if (!shapes.has('p' + A.foldShapeKey(n) + n.length)) { shapes.set('p' + A.foldShapeKey(n) + n.length, 1); grow(n); }
    }
  };
  grow([[0, 0]]);
  const hexo = [...shapes.entries()].filter(([key]) => !key.startsWith('p')).map(([, c]) => c);
  ok(hexo.length === 35, `35 shapes of 6 squares (got ${hexo.length})`);
  ok(hexo.filter(c => A.foldNet(c)).length === 11, `exactly 11 fold into a cube (got ${hexo.filter(c => A.foldNet(c)).length})`);
}

// 3. ✂️ paper: opening doubles the holes for each fold, and every opened hole lies on the paper
{
  const bad = [];
  for (const seq of [['L'], ['T'], ['L', 'T'], ['R', 'D'], ['T', 'L']]) {
    const reg = A.paperRegion(seq); if (!reg.length) { bad.push(seq.join('') + ' empty'); continue; }
    const open = A.paperOpen(seq, [reg[0]]);
    if (open.length !== 2 ** seq.length) bad.push(seq.join('') + ' count');
    if (open.some(([x, y]) => x < 0 || x > 4 || y < 0 || y > 4)) bad.push(seq.join('') + ' off the paper');
    if (A.paperKey(open).split(' ').length !== open.length) bad.push(seq.join('') + ' holes on top of each other');
  }
  ok(!bad.length, `paper folds open right${bad.length ? ' — ' + bad.join('; ') : ''}`);
}

console.log(fails ? `\n${fails} failed` : '\nall passed'); process.exit(fails ? 1 : 0);
