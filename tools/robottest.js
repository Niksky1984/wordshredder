// 🧪 The penalty robot (tools/robot.js) still works with the current shared.js: key check, penalties for missed days, nothing written.
// Shredder Guard's robot.yml runs robot.js from wordshredder main every night, so a broken robot = penalties silently stop. node tools/robottest.js
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
(async () => {
  const S = crypto.subtle, alg = { name: 'ECDSA', namedCurve: 'P-256' }, k = await S.generateKey(alg, true, ['sign', 'verify']);
  const pub = await S.exportKey('jwk', k.publicKey), priv = await S.exportKey('jwk', k.privateKey);
  const day = n => new Date(Date.now() + 7 * 3600000 - n * 86400000).toISOString().slice(0, 10);   // his days (UTC+7)
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'robot-')), f = n => path.join(dir, n);
  fs.writeFileSync(f('rules.json'), JSON.stringify({ pen: { on: true, from: day(3), max: 3 }, keys: [{ id: 'robot', name: 'robot', pub }], puns: [{ id: 'p-old', auto: day(40), st: 'wait', due: Date.now() - 40 * 86400000, min: 20 }] }));
  fs.writeFileSync(f('log.json'), JSON.stringify([{ day: day(1), ok: true, slot: 0, start: 1, end: 2 }]));   // yesterday: 1 of 3 done
  const run = extra => spawnSync(process.execPath, [path.join(__dirname, 'robot.js')], { encoding: 'utf8',
    env: { ...process.env, DRY: '1', FAKE_RULES: f('rules.json'), FAKE_LOG: f('log.json'), FAKE_TZ: '-420', FAKE_GUARD: 'null', ROBOT_KEY: JSON.stringify({ id: 'robot', priv }), ...extra } });
  let fails = 0; const ok = (c, w, out) => { if (c) console.log('✅ ' + w); else { fails++; console.log('❌ ' + w + '\n' + out); } };
  const r = run({}), out = r.stdout + r.stderr;
  ok(r.status === 0, 'robot runs', out);
  ok(/robot key OK/.test(out), 'robot key checked', out);
  ok(new RegExp(day(1) + ': missed 2 → ').test(out), 'yesterday: 2 missed → penalties', out);
  ok(new RegExp(day(2) + ': missed 3 → ').test(out), 'a day it missed is caught up', out);
  ok(/🗄 1 old punishment to the archive/.test(out), 'a penalty served 40 days ago goes to the archive', out);
  ok(/DRY: nothing written/.test(out), 'dry run writes nothing', out);
  const wrong = await S.exportKey('jwk', (await S.generateKey(alg, true, ['sign', 'verify'])).privateKey);
  const w = run({ ROBOT_KEY: JSON.stringify({ id: 'robot', priv: wrong }) });
  ok(w.status !== 0 && /not the key in the rules/.test(w.stdout + w.stderr), 'a wrong key fails loudly', w.stdout + w.stderr);
  // 🧠 daily logic: done on day 2 (10 tasks), not done yesterday → yesterday counts one more
  const R = JSON.parse(fs.readFileSync(f('rules.json'), 'utf8')); R.odd = { on: true, daily: 10, dailyFrom: day(2) }; fs.writeFileSync(f('rules2.json'), JSON.stringify(R));
  fs.writeFileSync(f('log2.json'), JSON.stringify([{ day: day(1), ok: true, slot: 0, start: 1, end: 2 }, { kind: 'odd', day: day(2), n: 10, right: 7, ok: true, slot: -1, start: 1, end: 2 }]));
  const g = run({ FAKE_RULES: f('rules2.json'), FAKE_LOG: f('log2.json') }), go = g.stdout + g.stderr;
  ok(new RegExp(day(1) + ': missed 3 \\(incl. 🧠 logic\\) → ').test(go) && new RegExp(day(2) + ': missed 3 → ').test(go), 'logic not done = one more missed; done = nothing extra', go);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(fails ? `\n${fails} failed` : '\nall passed'); process.exit(fails ? 1 : 0);
})();
