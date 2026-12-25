# Word Shredder — briefing for Claude (read this first, it saves the exploring)

Son's English-word app (Christmas / ski theme, strict anti-cheat) + Dad's and Mom's control pages. Owner: Nikita (Niksky1984). Single-file HTML pages, no build step, GitHub Pages (push to `main` = live in ~1 min).

## Token rules (important)
- The pages are huge (index ~380 KB, admin ~360 KB, parent ~315 KB ≈ 90k tokens EACH). **Never Read a whole page.**
- Find code with `tools/map.sh [file] [filter]` (function/const index with line numbers), then `grep -n` and read only a 20–60 line range.
- Validate with `tools/check.sh` (node --check of every `<script>`). Run it after every change.
- Patch surgically: Edit tool or a Python replace that asserts the anchor occurs exactly once. Never rewrite a page.
- Python patch pitfall: if a helper both edits an outer string and returns its own copy, the edits get lost — re-grep that every change landed.

## Files
| File | What | Version const |
|---|---|---|
| index.html | Son's app (sessions, rewards, penalties, in-app pop-ups, alerts when Guard is missing) | `APP_VERSION` |
| admin.html | Dad's desk (rules, 📱 Phone tab incl. 🪟 pop-up settings, signs rules) | `ADMIN_VERSION` |
| parent.html | Parent remote for Dad and Mom (`parent-mom.webmanifest`), quick actions, signs with per-remote keys | `PARENT_VERSION` |
| shared.js | Code shared by index / admin / parent (see below) | — |
| editor.html | Studio (words, media, publish content/) | — |
| content/ | words.json + media used by all pages | — |
| sw.js | network-first service worker (no cache bump needed) | — |
| tools/ | map.sh, check.sh (Claude's helpers) | — |

## Data and security
- Rules live in the PRIVATE repo `Niksky1984/wordshredder-data` → `rules.json` = `{text, sig…}`: `text` is the JSON config (CFG), signed by Dad's desk / remote keys. **Never edit rules.json by hand** — the signature breaks and the phone rejects it. Config changes go through the pages (`touch()`+Save in admin, `change(C => …)` in parent).
- Logs / rewards from the son's phone are in the same data repo (`log/`, `rewards/`) — read only the newest files.

## Shared code: `shared.js` (ONE copy, loaded by index + admin + parent before their own script)
- 160 functions / constants that were identical in the pages live only in `shared.js`: `punNow punSched punAct punState punTidy awakeMs awakeEnd asleepAt sleepDays ctlCfg ctlWhy popCfg POP_KINDS POP_DEF PCLK* verifyRules ghClient rewardState treasury sendMsg phoneAct dayStatus streakDays …` (`tools/map.sh shared.js` lists them). Change them there, never re-add a copy to a page (a second `const` = SyntaxError, the page dies).
- shared.js may use page things (CFG, LOG, STATE, clock(), render()…) only inside functions, never at load time.
- Still different per page (each page has its own): `render loadAll clock ago gh tab ANIMS vTasks peakLearned peakVerbs`, and the clock's CSS (index + parent).
- Mirrored in Shredder Guard: `ctlHint` ↔ `Control.hint` (lock-window line), `POP_DEF` ↔ `Pop.java`, punishments (`punNow punSched awakeMs asleepAt`) ↔ `Pun.java` / `Control.asleepAt`, clock ↔ `PunClock.java`.
- 🧪 After changing punishment / sleep logic run `node tools/parity.js` (rewrites `tools/parity-cases.json`) and commit it: Guard's build checks its Java against these cases and refuses to ship if they differ. The `Tests` workflow fails if the file is stale.
- 🧪 After changing penalty logic (`pen*`, `busyAt`) run `node tools/pentest.js` (also in the Tests workflow; made-up rules only, the repo is public). `node tools/robottest.js` dry-runs the robot with a fresh key (Tests workflow too).
- sw.js precaches shared.js (offline); bump `CACHE` when the file list changes.

## Added in 2.6 (where to find it)
- ⚡ earn time off: `punEarnCfg/punEarnRoom/punEarnApply` (shared), `punEarnAsk/punEarnCard` (index), `vPunEarn` + Waiting `k:'earn'` (parent). 🗓 modes: `PROFILES/profileOn/profileOff/profileNow` (shared), `vModeWin` (parent). 🕓 history/undo: `vHistWin/histDetail` (parent, `HIST_NO` = never undone). 📊 `weekReport/vReportWin` (parent). 🧠 `memoryRate` (shared), sessions log `rv`. 📱 `phoneCard/openRules` (index). 🤖 `aiFill` (editor, Claude API, key in localStorage `ws-claude-key`).
- ⛔ (2.9) penalties for missed sessions: `PEN_TIERS/PEN_DEF/penCfg/busyDay/busyAt/penFree/penPlan/penMissed/penApply/penToday` (shared). `CFG.pen` + `CFG.busy` (weekly school / training / tutor) are desk-only (`vPenDesk/vBusyDesk`; the remote's `change()` keeps the server's copy, like `punPrice`). The 🤖 robot `tools/robot.js` runs from shredder-guard `.github/workflows/robot.yml` (every 30 min, secrets DATA_TOKEN + ROBOT_KEY): after his midnight it adds puns `{auto: day, tier, due}` owned by Dad, records `CFG.penDone[day]`, signs with key id `robot` (made on the desk → `CFG.keys`). Test: `DRY=1 FAKE_RULES=cfg.json FAKE_LOG=log.json FAKE_TZ=-420 node tools/robot.js`. Guard needs nothing (p.due = 🎲 start). Index `penCard`, remote `penLine`.
- (2.11) `penWarn` (⏰ last chance msgs, `CFG.penWarned`), `penStreak` + `penTier(P, rnd, streak)` (📈 `pen.esc`), 🌟 `pen.bonus` → `CFG.bank` + `CFG.penBonus`, `penPlace/penReplan/penFits` (📅 `CFG.busyOnce`, remote `vBusyOnce`; robot also replans every run), 🧠 `mail.quiz [{q, a:[right, wrong…]}]` (index kv `mailQuiz` → state `mailQuiz`, remote `vQuizEdit`), shredder-guard watchdog alert `robot` when `penDone[yesterday]` is missing at 01:30 his time.
- ⏰ (Guard 3.5) GitHub runs the robot's cron only every 3–6 h, so Guard shows the last-chance warning itself (`Msg.warn`, same rule as `penWarn`); the robot skips `penWarn` while `log/guard.json` reports v ≥ 3.5 within 6 h (test: `FAKE_GUARD='{"v":"3.5","at":…}'`).
- (2.12) `punOld(C, now)` (shared): punishments finished > 30 days ago, incl. served 🎲 ones that stay `st:'wait'` in the file; the remote's `archiveOld` and the robot move them to `log/punish-archive.json`. Index `penCard` ⏳ countdown of the open slot; remote `vPenDiary` (📒 under 🎲 Random); desk `LOADED/LOAD_ERR` (⚠ Not connected box, Save blocked). Guard 3.6: the ⏰ pop-up has ▶ Do my session now.
- (2.13) 5 tiers `PEN_TIERS` easy/light/mid/tough/hard = 10/15/20/25/30 min, weights 5…1 on the scale `PEN_W` 0–5 (`pen.wv = 2`; older saved `w` ignored by `penCfg`). `penChances(P, streak)` (shared) = the one source of chances (penTier, desk `penOdds`, remote tiles + `mailTemplate`). Videos: Studio types `pen-light`, `pen-tough`.
- 🧠 (2.14) Logic (odd.js) kinds `fold` (🧊 `foldNet/foldCubeTask/foldNetTask/paperTask`, no reason step) and `scam` (🎣 `SCAMS/HONEST/SCAM_WHY/oddScamTask`, `whyAlways`). Daily requirement `CFG.odd.daily` + `dailyFrom` (desk `vOddRules`): `logicDaily/logicDone/logicMissed` (shared); the robot adds `logicMissed` to `penMissed` and passes `o.logic` → `penDone[day].logic`. Index `penCard` 🧠 banner, remote `oddLine`. Guard's ⏰ warning does not cover logic. Test: `node tools/oddtest.js`.
- 🎰 (2.15) `slotReveal/slotLeft/slotPics/SLOT_G` (index): today's `penToday()` penalties not in kv `penSeen` are revealed on `img/slot.webp` (screen cut out transparent; `SLOT_G` = its rect as fractions). Auto from renderHome, or `data-action="slot"` (penCard). penApply's message no longer lists the minutes.
- 🗂 (2.16) session plan `CFG.plan {on, from, tasks:[[id…]]}` (desk `vPlanDesk`, remote `change()` keeps the server's copy): `PLAN_TASKS/PLAN_DEF/planOn/planTasks/planTaskState/planSlotDone/planMarked` (shared); `dayStatus` counts a slot as done by the `{kind:'slot'}` marker or all tasks done in its window. Index `planMark` writes the marker; Guard 3.7 (`Checker`) counts only markers when the plan is on. Index `sessCard/openSessWin/sessRows/TASK_INFO/TASK_IMG` (task icons go in `img/task/`, status badges `img/task/st-*.webp`), Studio media `sess1–4`.
- 🕊 (2.18) `pardonAll/pardonEnd/pardonOn` (shared), `CFG.pardon {from,to,by,why,at,n,added}`: cancels unserved puns, excuses days (`🕊 Pardon (Dad)`), `penApply` adds 0 when the landing day is pardoned. Desk `vPardon` (Phone tab), index banner.
- 📬 (2.9) mailbox: `CFG.mail` (last 40) via `mailSend` (shared; also a Guard msg with the Studio `mailbox` 1:1 video). Index `mailButton/mailDelivery/openMail`, read times kv `mailRead` → `log/state.json mailRead`. Remote `vMailWin/mailTemplate`.
- 🧩 (2.8) Odd one out: `odd.js` (loaded by index ONLY, after shared.js; `tools/check.sh` checks it). Generators `ODD_NUM/ODD_LET/ODD_SH/ODD_WORDS`, `oddBuild` (fairness + wrong reasons), `openOdd`. Levels in kv `odd`; runs in LOG with `kind:'odd'` (excluded from `englishMinutes`, coins in `treasury`). Settings `CFG.odd {on,coins,cap,start}` (`vOddRules`, admin). Remote: `oddLine` (vToday), `weekReport.odd`.
- 💲 (2.7) punishment prices `CFG.punPrice {min, types}`: `punPriceCfg/punPriceOf` (shared; `punAct add` and `punEarnRoom` enforce it), `vPunPrice` (admin, desk only), the remote's `change()` always keeps the server's `punPrice`.

## Related
- Shredder Guard (Android, `Niksky1984/shredder-guard`): reads the same rules; its pop-ups follow `CFG.pop` (see its CLAUDE.md). Any new rules field the phone must obey needs a Guard change too.
- README.md has a "New in x.y" section per release — add one for user-visible changes.

## Testing
`python3 -m http.server 8765` in the repo, then Playwright (mobile viewport 400×860, `is_mobile=True`). Pages need a token/link to fully render; test functions in isolation with `page.evaluate` (e.g. inject `vPops(...)` into a div), and screenshot.

## Deploy check
`git push origin HEAD:main`, then `gh run list -R Niksky1984/wordshredder -L 1` (pages-build-deployment).
