// 🧪 Word Shredder ↔ Shredder Guard parity: the punishment rules (punNow, sleep pause, 🎲 random activation) must give the
// same answer on his phone (Guard, Java Pun.java) as in the pages (shared.js). Run: node tools/parity.js
// It writes tools/parity-cases.json (the cases + the pages' answers); Guard's build checks its own answers against them.
process.env.TZ = 'UTC';
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { console, Date, Math, JSON, setInterval: () => 0, setTimeout: () => 0, structuredClone, crypto: require('crypto').webcrypto, navigator: {}, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'shared.js'), 'utf8') + '\n;let CFG = structuredClone(CFG_DEFAULT); this.api = { punNow, punState, awakeMs, awakeEnd, CFG_DEFAULT };', ctx);
const { punNow, CFG_DEFAULT } = ctx.api;
const M = 60000, T0 = Date.UTC(2026, 11, 14, 20, 0);          // Monday 14 Dec 2026, 20:00 UTC
const night = { on: true, from: '22:30', to: '06:35' }, week = { on: true, from: '22:30', to: '06:35', days: [{ on: true, from: '21:00', to: '07:00' }, { on: true, from: '22:45', to: '06:35' }, { on: true, from: '22:30', to: '06:35' }, { on: true, from: '22:30', to: '06:35' }, { on: true, from: '22:30', to: '06:35' }, { on: false, from: '22:30', to: '06:35' }, { on: false, from: '22:30', to: '06:35' }] };
const P = (id, owner, min, st, x = {}) => ({ id, name: 'P ' + id, owner, min, st, ...x });
const cases = [];
const add = (name, puns, punRun, n, nowList) => { for (const dt of nowList) { const cfg = { control: { night: n }, puns, punRun }, now = T0 + dt * M;
  const r = punNow(now, { ...structuredClone(CFG_DEFAULT), ...cfg }); cases.push({ name: `${name} @${dt}m`, cfg, now, why: r ? `${r.owner}'s punishment: ${r.cur.name}` : null, left: r ? r.left : 0 }); } };
add('plain run', [P('a', 'Dad', 30, 'run')], { owner: 'Dad', ids: ['a'], from: T0 }, { on: false }, [0, 10, 29, 30, 31]);
add('two in a row', [P('a', 'Mom', 20, 'run'), P('b', 'Mom', 15, 'run')], { owner: 'Mom', ids: ['a', 'b'], from: T0 }, { on: false }, [5, 19, 20, 34, 35, 60]);
add('pauses at night', [P('a', 'Dad', 180, 'run')], { owner: 'Dad', ids: ['a'], from: T0 }, night, [100, 150, 200, 600, 640, 700]);
add('weekly sleep', [P('a', 'Dad', 120, 'run')], { owner: 'Dad', ids: ['a'], from: T0 + 60 * M }, week, [100, 160, 300, 700, 2000]);
add('random: due', [P('r', 'Dad', 15, 'wait', { due: T0 + 30 * M })], null, { on: false }, [0, 29, 30, 44, 45]);
add('random: waits for a run', [P('a', 'Mom', 60, 'run'), P('r', 'Dad', 15, 'wait', { due: T0 + 10 * M })], { owner: 'Mom', ids: ['a'], from: T0 }, { on: false }, [20, 59, 60, 74, 75]);
add('random: two chained', [P('r1', 'Dad', 10, 'wait', { due: T0 + 5 * M }), P('r2', 'Mom', 10, 'wait', { due: T0 + 8 * M })], null, { on: false }, [4, 5, 14, 15, 24, 25]);
add('random: at night', [P('r', 'Dad', 60, 'wait', { due: T0 + 120 * M })], null, night, [120, 140, 160, 600, 700]);
add('cancelled / done ignored', [P('x', 'Dad', 60, 'cancel', { due: T0 }), P('y', 'Dad', 60, 'done')], null, { on: false }, [10]);
fs.writeFileSync(path.join(__dirname, 'parity-cases.json'), JSON.stringify({ note: 'made by tools/parity.js from shared.js; checked by Shredder Guard (tools/Parity.java) in its build', cases }, null, 1));
console.log(`parity: ${cases.length} cases written`);
