// 🤖 Penalty robot: after midnight (his time) it counts the sessions he missed yesterday and adds the penalties for today
// (shared.js penApply: one of 5 tiers, 10–30 min, by chance, secret start times in his free time). Signed with the robot key Dad made on his desk.
// Runs from Shredder Guard's .github/workflows/robot.yml every 30 min. Env: DATA_TOKEN (data repo), ROBOT_KEY ({id, priv} from Dad's desk), OWNER.
// Test without writing anything: DRY=1 (and FAKE_RULES=file.json FAKE_LOG=file.json FAKE_TZ=-420 to run offline).
const fs = require('fs'), vm = require('vm'), path = require('path'), { spawnSync } = require('child_process');
const env = process.env, dry = !!env.DRY;

async function main() {
  const ctx = { console, Date, Math, JSON, fetch, atob, btoa, TextEncoder, TextDecoder, Uint8Array, setInterval: () => 0, setTimeout: () => 0, structuredClone,
    crypto: globalThis.crypto, navigator: {}, localStorage: { getItem: () => null, setItem() {} } };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'shared.js'), 'utf8') + `
;var CFG = structuredClone(CFG_DEFAULT), LOG = []; const clock = () => new Date();
this.api = { set: (c, l) => { CFG = c; LOG = l; }, punOld, ymd, addDays, penCfg, penMissed, logicMissed, penApply, penWarn, penReplan, ghClient, b64, SIG, SIGH, CFG_DEFAULT, fmtDur: typeof fmtDur === 'function' ? fmtDur : null };`, ctx);
  const A = ctx.api, gh = A.ghClient(() => ({ owner: env.OWNER || 'Niksky1984', token: env.DATA_TOKEN }));
  const read = async p => { if (env['FAKE_' + p]) return { text: fs.readFileSync(env['FAKE_' + p], 'utf8'), sha: 'fake' }; return gh.text(p); };

  // 1. his time zone (his phone writes it to log/state.json), then run again in it, so "yesterday" and the hours are his
  if (!env.TZ_SET) {
    let off = env.FAKE_TZ;
    if (off === undefined) { const st = await gh.text('log/state.json').catch(() => null); try { off = JSON.parse(st.text).tz; } catch {} }
    off = Math.round(+off || 0); const h = -off / 60;   // getTimezoneOffset: -420 = UTC+7 → Etc/GMT-7
    const tz = off % 60 === 0 ? (h === 0 ? 'UTC' : `Etc/GMT${h > 0 ? '-' : '+'}${Math.abs(h)}`) : 'UTC';
    const r = spawnSync(process.execPath, [__filename], { stdio: 'inherit', env: { ...env, TZ: tz, TZ_SET: '1' } });
    process.exit(r.status ?? 1);
  }

  // 2. the rules (signed) and his sessions
  const f = env.FAKE_RULES ? { text: JSON.stringify({ text: fs.readFileSync(env.FAKE_RULES, 'utf8') }), sha: 'fake' } : await gh.text('rules.json');
  if (!f) return console.log('no rules yet');
  const cfg = { ...structuredClone(A.CFG_DEFAULT), ...JSON.parse(JSON.parse(f.text).text) }, P = A.penCfg(cfg);
  if (!P.on) return console.log('penalties are off');
  // the robot key must match the one in the rules: checked on every run, so a wrong secret fails today, not on the first penalty night
  const K = JSON.parse(env.ROBOT_KEY || 'null'), RK = (cfg.keys || []).find(k => k.id === K?.id);
  if (!dry || env.ROBOT_KEY) {
    if (!K?.priv || !K.id) throw new Error('ROBOT_KEY secret is missing: make it on Dad\'s desk → 📱 Phone → ⛔ Penalties');
    if (!RK) throw new Error('The robot key is not in the rules (removed on Dad\'s desk?): make a new one there');
    const t = new TextEncoder().encode('robot-check'), s = await crypto.subtle.sign(A.SIGH, await crypto.subtle.importKey('jwk', K.priv, A.SIG, false, ['sign']), t);
    if (!await crypto.subtle.verify(A.SIGH, await crypto.subtle.importKey('jwk', RK.pub, A.SIG, false, ['verify']), s, t)) throw new Error('ROBOT_KEY in GitHub is not the key in the rules: paste the newest one from Dad\'s desk');
    console.log('robot key OK');
  }
  const now = Date.now(), today = A.ymd(new Date(now)), months = [...new Set([today, A.addDays(today, -4)].map(d => d.slice(0, 7)))];
  let log = [];
  if (env.FAKE_LOG) log = JSON.parse(fs.readFileSync(env.FAKE_LOG, 'utf8'));
  else for (const m of months) { const t = await gh.text(`log/sessions-${m}.json`).catch(() => null); if (t) try { log.push(...JSON.parse(t.text)); } catch {} }
  A.set(cfg, log);

  // 3. every day since penalties were switched on (at most the last 2: if the robot missed a night), not done yet, up to yesterday
  let types = []; try { types = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'content', 'words.json'), 'utf8')).media?.punish || []; } catch {}
  const days = []; for (let d = A.addDays(today, -2); d < today; d = A.addDays(d, 1)) if ((!P.from || d >= P.from) && !cfg.penDone?.[d]) days.push(d);
  const added = [], lines = [], hhmm = t => new Date(t).toTimeString().slice(0, 5);
  for (const d of days) { const lg = A.logicMissed(d, cfg), o = { now, types, logic: lg }, missed = A.penMissed(d) + lg, a = A.penApply(cfg, d, missed, o); added.push(...a);
    lines.push(`${d}: missed ${missed}${lg ? ' (incl. 🧠 logic)' : ''} → ${a.map(p => `${p.name} ${p.min} min at ${hhmm(p.due)} (${A.ymd(new Date(p.due))})`).join(', ') || 'no penalty'}${cfg.penDone[d]?.streak ? ` · ${cfg.penDone[d].streak} days in a row` : ''}${o.bonus ? ` · 🌟 clean week: +${o.bonus} coins` : ''}`); }
  // ⏰ last-chance messages, and 📅 penalties that a new busy time now covers move to free time
  // Guard 3.5+ shows the ⏰ warning itself, on time (GitHub runs this robot only every few hours): then the robot stays quiet, so he never gets two
  let guard = null; if (env.FAKE_GUARD) guard = JSON.parse(env.FAKE_GUARD); else { const g = await gh.text('log/guard.json').catch(() => null); try { guard = JSON.parse(g.text); } catch {} }
  const gv = String(guard?.v || '0').split('.').map(n => parseInt(n) || 0), guardWarns = (gv[0] > 3 || (gv[0] === 3 && (gv[1] || 0) >= 5)) && now - (guard.at || 0) < 6 * 3600000;
  const warned = guardWarns ? [] : A.penWarn(cfg, now), moved = A.penReplan(cfg, now);
  if (warned.length) lines.push(`⏰ last chance sent: ${warned.map(i => `${cfg.slots[i].from}–${cfg.slots[i].to}`).join(', ')}`);
  if (moved.length) lines.push(`📅 moved (busy time): ${moved.map(m => `${hhmm(m.from)} → ${hhmm(m.to)}`).join(', ')}`);
  if (!lines.length) return console.log(`${today} ${hhmm(now)}: nothing to do`);
  lines.forEach(l => console.log(l));
  // 🗄 penalties that ended more than 30 days ago leave rules.json (his phone reads it every minute) for log/punish-archive.json
  const old = A.punOld(cfg, now);
  if (old.length) console.log(`🗄 ${old.length} old punishment${old.length === 1 ? '' : 's'} to the archive`);
  if (dry) return console.log('DRY: nothing written');
  if (old.length) try {
    const a = await gh.text('log/punish-archive.json').catch(() => null); let list = []; try { list = a ? JSON.parse(a.text) : []; } catch {}
    const m = new Map(list.map(x => [x.id, x])); for (const p of old) m.set(p.id, p);
    await gh.put('log/punish-archive.json', A.b64.utf8(JSON.stringify([...m.values()])), '🤖 archive', a?.sha || undefined);
    const ids = new Set(old.map(p => p.id)); cfg.puns = cfg.puns.filter(p => !ids.has(p.id));
  } catch (e) { console.log('archive skipped:', e.message); }   // they stay in the rules; next time again

  // 4. sign with the robot key and save (strict: if a parent saved at the same moment, the next run does it again on top)
  cfg.v = Math.max(cfg.v || 0, now);
  const text = JSON.stringify(cfg), key = await crypto.subtle.importKey('jwk', K.priv, A.SIG, false, ['sign']);
  const sig = A.b64.enc(await crypto.subtle.sign(A.SIGH, key, new TextEncoder().encode(text)));
  await gh.put('rules.json', A.b64.utf8(JSON.stringify({ text, sig, kid: K.id })), `🤖 ${[days.length ? 'penalties ' + days.join(', ') : '', warned.length ? 'last chance' : '', moved.length ? 'moved' : ''].filter(Boolean).join(' · ')}`, f.sha, true);
  console.log('saved');

  // 5. tell Mom and Dad (ntfy), if alerts are on
  const n = cfg.notify || {};
  if ((added.length || moved.length) && n.on && n.topic && n.ev?.punish !== false) await fetch(n.server || 'https://ntfy.sh', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic: n.topic, title: added.length ? `🤖 ${added.length} penalt${added.length === 1 ? 'y' : 'ies'} for ${cfg.name || 'him'}` : `🤖 Penalty times moved (busy time)`, message: lines.join('\n'), tags: ['no_entry'], priority: 3 }) }).catch(() => {});
}
main().catch(e => { console.error('robot:', e.message); process.exit(1); });
