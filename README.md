# Word Shredder

A strict word trainer (words, phrases, sentences, EN ↔ RU) with a Christmas ski-resort look.

| File | What it is |
|---|---|
| `index.html` | The app on his phone |
| `editor.html` | **Studio**: add words and media on the PC, then *Publish to site* |
| `manifest.webmanifest`, `sw.js`, `icons/` | Make it installable and work offline |
| `content/` | Created by Studio when you publish: the word list, pictures and media |

## How it works

- **No self-grading.** Every card is a test: choose from 6, type it, hear it and type it, type the missing part, or build the sentence from word tiles. The last step before *Learned* is always typed.
- **Own keyboard.** There is no text field, so no autocorrect, suggestions, paste or voice typing.
- **Anti-cheat.** A time limit per answer, leaving the app during a card counts as a miss, no hints, a miss costs 3 points, and fast guesses, time-outs and app switches are logged.
- **Schedule.** Sessions per day in time windows. A session counts only if the timer is finished with enough correct answers. More sessions than scheduled count as extras.
- **Rewards.** Perfect week, extra sessions, every N learned items. Status: in progress → earned → paid.

## Media (labelled placeholders show until you load yours in Studio → Media & levels)

| Slot | Ratio | Format |
|---|---|---|
| Home scene | 16:9 | silent loop, 6–10 s, MP4 or GIF |
| Session finished video | 16:9 | MP4 with sound, about 10 s |
| "Correct" reaction | 16:9 | silent, 2–3 s |
| "Wrong" reaction | 16:9 | silent, 2–3 s |
| Word and verb pictures | 4:3 | PNG or JPG, e.g. 1200×900 (any size works; it is cropped to 4:3 from the centre) |
| Level pictures (15) | 1:1 | PNG or GIF |
| Avatars (up to 12) | 1:1 | PNG or JPG, shown as a circle. He picks one on the home screen, or uses his own photo |
| Reward animations | 1:1 | silent loop (stage 2, set in the admin page) |
| App icon (`icons/`) | 1:1 | PNG 180, 192, 512 px |

## Where your files go

| What | Where |
|---|---|
| Words, phrases, sentences (+ optional pictures) | Studio → **Words** → *Import Excel* or *+ Add word*, then drag the pictures onto the page |
| Irregular verb pictures (100) | Studio → **Irregular verbs** → drag all of them at once (named like the verb: `go.png`, `cut.jpg`) |
| Home scene, finished video, correct / wrong reactions | Studio → **Media & levels** |
| Avatars (up to 12), level pictures (15) | Studio → **Media & levels** |
| Reward animations | Admin page → **Rewards** → *Add animation* |
| App icon | Replace the files in `icons/` on GitHub |

Then **Publish to site** (Studio) or **Save & send to his phone** (admin page).

## Irregular verbs

100 verbs built into Studio, in learning order (10 sets of 10). Verbs have **their own button** (home screen and Verbs tab), their own blue practice window and their own score. Verb practice never fills a word session and does not count for word levels; word sessions contain no verbs. Admin page → Rules: *Verb practice length* (default 5 min) and *Irregular verbs in rotation* (default 6). Rewards can use the rule *Every N irregular verbs learned*. First meeting: pick the right forms out of 6. After that: type **both** the past simple and the past participle; one wrong form = miss. Both learnt/learned, burnt/burned, was/were and got/gotten are accepted. His **Verbs** tab shows the sets and his progress.

## New in 2.18 · 🕊 full pardon
- Also in Dad's remote (3.8): ⛔ Punishment → 🕊 Full pardon.
- Dad's desk → 📱 Phone → 🕊 Full pardon: pick the last pardoned day (and a message). In one step every punishment that is not served yet ends (waiting, 🎲 secret, running; Mom's too), every day until then is excused (no sessions needed, no penalties, no last-chance warnings, no alerts), and the robot adds no penalty that would land on a pardon day. He gets a 🕊 message and sees "Full pardon until …" on his home screen. "End the pardon early" gives the next days back.

## New in 2.17 · 🔄 updates itself
- Dad's task icons in the session window; bigger status circles (no text), and ❔ What the circles mean explains them.
- The app checks for a new version when he comes back to it (and every 30 min) and reloads itself, never during a session or with a window open. Settings shows the version at the bottom.

## New in 2.16 · 🗂 session cards and session tasks
- His home screen: each session is a big 16:9 video card (Studio → 🗂 Session 1–3, ⭐ Bonus session) with a silver frame that fills with gold as he does that session's tasks (full = 100%, fire-coloured when done). The open one plays and pulses ▶ NOW; later ones are dimmed, missed ones grey.
- Tap a card (or "Open the … session ›"): the session window lists every task as a pill with its status badge: 🔥 Done · 🏂 Started · 🧊 Not started. Tap a task to start it.
- Dad's desk → Sessions → 🗂 What each session includes: tick 🔁 verbs / 📖 reading / 🎤 speaking (one a day) / 🧠 logic per session. With it on (from tomorrow by default), a session counts only when the words drill and all its tasks are done inside its time window, otherwise it is missed (⛔ penalty). Needs Shredder Guard 3.7.
- The 📝 rule letter in the remote lists each session's tasks.

## New in 2.15 · 🎰 penalty slot machine
- The morning message no longer says how long his penalties are: "How long? Open Word Shredder and pull the lever 🎰".
- Word Shredder shows the 🎰 Punishment List machine (img/slot.webp). He pulls the lever, the reel spins through frames of the 5 penalty videos and stops on his penalty; its video grows to the biggest square on the screen, plays and goes. One spin per penalty, then a summary. The start times stay secret.
- Closed without spinning: his home screen shows "🎰 N penalties today: how long? Tap and pull the lever".

## New in 2.14 · 🧠 Logic: 3D thinking, scams, required every day
- 🧩 Odd one out is now **🧠 Logic**, with two new kinds (every run of 10 has each kind at least once):
  - 🧊 **3D**: which cube can this net fold into (mirror images and opposite sides as traps); which net does NOT fold into a cube; paper folded 1–3 times and punched — what does it look like opened?
  - 🎣 **Scams**: 3–4 messages (SMS, e-mail, chat), one is a scam. He finds it and must say why (asks for a code, rushes you, prize, strange link, pay first, keep it secret, a "friend" with a new number). Made-up brands only.
- ✅ **Required every day** (Dad's desk → 🧠 Logic training → "Required every day: tasks"; 10 = one run, starts tomorrow by default). Not done by midnight = one more missed session for the penalty robot (📒 diary: "incl. 🧠 logic"). His home screen shows "🧠 Logic today 4/10" (tap to start); the remote's Today shows his progress; the 📝 rule letter mentions it. Excused days don't count.
- 🧪 `tools/oddtest.js` (Tests workflow): every kind at every level makes a task with one answer; exactly 11 of the 35 six-square shapes fold into a cube; paper opens right.

## New in 2.13 · 🎲 5 penalty levels
- Penalties for missed sessions: 🟢 10 · 🟡 15 · 🟠 20 · 🟤 25 · 🔴 30 min. The shorter, the likelier: 33% · 27% · 20% · 13% · 7%.
- 📈 2 missed days in a row: 19% · 21% · 23% · 21% · 15%. 3+ days in a row: always the longest.
- Dad's desk: how often each one comes, from never to very often (0–5); the chances in % under the tiers. Weights saved before this change are ignored (the new defaults apply until you change one).
- Remote: the 5 videos with their chances; the 📝 rule letter lists all 5 with their chances.

## New in 2.12 · ⏳ session countdown · ⏰ warnings on time · steadier robot
- His home screen shows **"⏳ The 17:00–21:30 session closes in 1 h 20 min"** while a session is open; inside the last-chance window it turns red: **"⏰ Last chance!"**.
- GitHub runs scheduled jobs only every 3–6 hours, so: Shredder Guard 3.5 shows the ⏰ last-chance pop-up itself, on time; the watchdog starts the penalty robot when it is late after his midnight; the "robot did not run" alert waits until 09:00.
- Dad's desk: a red **"⚠ Not connected"** box (with GitHub's reason) when it could not load his rules, and Save is blocked then; one broken log file no longer stops the desk.
- Remote 3.4: **📒 Penalty diary** under 🎲 Random penalties: the last 14 days, missed sessions → which penalties → served / waiting / cancelled, the 📈 streak and clean days toward the 🌟 bonus.
- **Penalty odds as Dad wants them:** 🟢 10 min often, 🟠 20 min normal, 🔴 30 min rare (new "rare" choice) → about 57% / 29% / 14%. 📈 2 days in a row now makes 30 min 2× as likely (was 3×): 33% each. The desk shows the real chances under the tiers.
- Automatic tests for the penalty rules (`tools/pentest.js`) run on every change.

## New in 2.11 · ⏰ last chance · 📈 escalation · 🌟 clean week · 🧠 letter check · 📅 one-off busy times

- **⏰ Last chance**: 40 min before a session closes (Dad's desk → ⛔ Penalties, 0 = off), if it is not done, a pop-up on his phone: "Miss it = a penalty tomorrow". The robot sends it (every 30 min, so it comes 10–40 min before).
- **📈 Harder when he repeats it**: 2 days in a row with a missed session = Hard 3× as likely; 3+ days = always Hard. One clean day resets it. His app and the morning message tell him.
- **🌟 Clean-week bonus** (desk, 0 = off): coins after 7 days in a row without a missed session.
- **🛡️ Robot watchdog**: if yesterday's penalties are not given by 01:30 his time, Mom and Dad get "🤖 No penalties given for …".
- **🧠 Did you understand?**: an urgent letter can have up to 3 questions (the 📝 Penalty rule letter fills them in). ✅ Accept wakes up only after the end of the letter AND all answers right; wrong tries are counted and shown in the remote.
- **📅 One-off busy times** (remote → 🎲 Random penalties): "Sat 17:30–19:00 Doctor". Penalties in that time move to other free time; their number never changes. At most 6 h each, 3 a day.

## New in 2.10 · ✅ Urgent letters must be accepted

- A ❗ urgent letter has no ✕ and no way back: he scrolls to the end and taps **✅ All read, understood and accepted**. Until then the 📦 delivery keeps coming back. Mom and Dad get an alert, and the remote's 📬 Mailbox shows "✅ accepted" (or "👀 read · ⏳ not accepted yet").

## New in 2.9 · ⛔ Penalties for missed sessions · 📬 Mailbox

- **Versions on top**: Dad's desk shows `v0.8` next to its title (💾 PC copy when opened from a folder on the PC) and turns red with a link when a newer desk is online. The remote shows its version under the title.
- **🎲 Random penalties** on the remote: its own button on the main screen and its own tab in ⛔ Punishment list, with the three videos (Easy / Middle / Hard) and today's penalties with their secret times. "Mine" no longer mixes them in. The desk shows each tier's video.

- The penalty videos (Missed session · easy / medium / hard) and the 📦 delivery video are on the site already; the desk picks them by default.
- **⛔ Automatic penalties** (Dad's desk → 📱 Phone → ⛔ Penalties): each session he misses = one penalty the next day (at most 3 a day). The app picks 🟢 Easy 10 min, 🟠 Middle 20 min or 🔴 Hard 30 min at random, each with its own video (a Studio punishment type), and starts it at a secret time in his **free time**.
- **🏫 His busy week** (same place): school, training, tutor hours for each weekday. Paste them in one go ("Mon–Fri: school 07:30–16:00") or add them row by row. No penalty starts or runs then, nor in sleep time, nor outside 07:00–22:00.
- The **🤖 robot** does it every night after midnight (Shredder Guard repo → Actions → Penalty robot) and signs with its own key: make it on the desk once and paste it into GitHub as the secret `ROBOT_KEY`. Penalties are Dad's: Mom can't cancel them. Mom and Dad get an alert, he gets a morning message ("2 penalties today: 10 + 30 min").
- His app shows today's penalties and what today's missed sessions will cost tomorrow; 📜 My rules explains it. The remote shows them under Today, with their secret times.
- **📬 Mailbox**: Mom and Dad write letters (remote → 📬 Mailbox), with ❗ urgent if needed. His phone shows a 📦 delivery pop-up with the 1:1 video from Studio → 📬 Mailbox delivery; urgent letters can't be put off. He reads them in his 📬 Mailbox; the remote shows when he read each one. "📝 Penalty rule letter" fills in a letter that explains the new rule.

## New in 2.8 · 🧩 Odd one out (logic training)

- **🧩 Odd one out** on Dobrynia's home screen: 10 puzzles a run, "which one does not belong?", in four kinds: 🔷 shapes, 🔢 numbers, 🔤 English words, 🅰️ letters.
- **20 levels per kind**, each adapting on its own: a right answer moves him up half a level, a wrong one down a level. Easy levels are "one is a different colour"; high levels hide the rule (digit sums, Fibonacci, mirror-symmetric letters, dots vs sides…) among distracting features.
- From level 6 a right tap is followed by **"Why? Choose the rule"**, so guessing doesn't pay. Each puzzle has a timer; leaving the app counts as a miss.
- **Coins:** level × 2 per right answer, at most 200 a day (Dad's desk → 🧩 Odd one out: on/off, coins per level, daily cap, start level). It doesn't count as English time.
- Parents see his levels and last 7 days under Today on the remote and in 📊 the weekly report.

## New in 2.7 · 💲 Punishment prices

- **The house rule for punishments** (Dad's desk → 📱 Phone → 💲 Punishment prices): a minimum for every punishment (15 min unless you change it) and a price per punishment type. A remote gives at least the price: longer is allowed, shorter never. Earned time off never takes a punishment under its price.
- Only Dad's desk can change the prices: the remotes keep the desk's copy whenever they save, and 🕓 undo can't touch them.
- The remote shows each type's price; Dobrynia sees them in 📜 My rules.

## New in 2.6 · ⚡ earn time off · 🗓 modes · 🕓 undo · 📊 weekly report

- **⚡ Earn time off a punishment** (remote → Punishment, per parent, off by default): while your punishment runs, an extra session with 90%+ correct asks you for 5–20 min off. You approve it in ✋ Waiting; never more than the share you chose (25/50/75%). Guard just follows the shorter time.
- **🗓 Modes** (remote → ⚙️ His phone's settings): 🎄 Holiday / 🤒 Sick / ✈️ Travel until a date: sleep time later by 30–90 min and/or the days excused (no penalties, streak safe). "Back to normal" puts everything back. His app shows the mode.
- **🕓 Change history + undo** (remote → ⚙️): every change to his rules with who and when; tap one to see what it changed and ↩ undo it. Punishments are never undone.
- **📱 My phone + 📜 My rules** (his app): why his phone is locked and what opens it; every rule in plain words. Shredder Guard 3.4 shows the same line on the lock window.
- **🧠 Memory**: learned words asked again are counted; the remote shows how many he still knew (and of words learned 30+ days ago).
- **📊 Weekly report** (remote → This week → Weekly report): any past week in detail, with Share.
- **🤖 Fill with Claude** (Studio → word): translation, IPA, example, family, opposite and level for the empty fields. Your own Anthropic API key, kept only in that browser.
- **🩺 Guard health** (remote, top): a red card when Guard is silent, lacks a permission or an update waits; Mom and Dad get alerts by themselves (Guard's watchdog, every 30 min).
- Under the hood: one `shared.js` for the code the pages shared, and a parity test that stops a Guard build whose punishment maths differs from the pages.

## New in 2.5 · 🎲 Random punishments · a tidier remote
- **🎲 Random activation** (parent remote → ⛔ Punishment): switch it on and choose a window (6 h, 1 day, 3 days, 1 week). Every punishment waiting in your list, and every new one, then **starts by itself at a secret random time** in that window, never in sleep time. He gets no warning; you see the time in the punishment's details. Never two at once: a random one waits until the running punishment ends. ▶ Activate still starts one now, ✖ Cancel still works until it starts. Switching it off takes the secret times away. Needs Shredder Guard 3.3 to lock his phone at that time.
- **No Terminate any more:** a running punishment can't be stopped from the remotes. (Dad's desk keeps its emergency *End (override)* with a reason everyone sees.)
- The remote's main screen is shorter: **🪟 Pop-ups** and **🌙 Sleep time** are now one button each that opens their own window (‹ Back to return).
- **Smoother remote (parent remote 2.5):** one card *⚙️ His phone's settings* with a row for 🌙 Sleep time (tonight's times) and 🪟 Pop-ups; every row that opens a window looks the same (icon · title · what's inside · ›). Windows slide in, have a header that stays on top, and the **phone's Back button** closes them and returns to where you were. Videos keep playing when the remote refreshes, switches are real on/off switches, *Save* pulses when there are unsaved changes, and buttons give a small tap you can feel.

## New in 2.4 · ⏱ Live punishment clock
- While a punishment runs, a **ski-lodge kitchen timer** shows the time left: on his home screen in Word Shredder, at the top of 📱 *His phone* in both parent remotes (Dad and Mom), and on his locked screen (Shredder Guard 3.2: in the ⛔ punishment window, after the punishment video).
- **Red = time left.** The dial is 60 minutes: it stays all red while more than 60 min are left, then the red shrinks (90 min left = all red; 30 min left = half red). The minute hand sits on the edge of the red, the second hand ticks, a snowflake caps the middle, and the sign says **PUNISHMENT TIME: h:mm:ss**.
- During sleep time it stands still and the sign says **⏸ Sleep time** (punishment minutes don't count at night).
- When it ends (time is up, or Mom / Dad ends it) the **ice cracks** and Mom's / Dad's **🔓 punishment: unlocked** video plays (Studio → Media). On his phone this also comes as a short window if the clock wasn't on screen (when the ⛔ punishment window is switched on).
- Studio → Media → **⏱ Punishment clock**: your own frame picture (PNG / WebP with a see-through background, about 830 × 865, empty round dial in the middle, blank sign at the bottom). Empty = the built-in clock (img/punclock.webp).

## New in 2.3 · 🪟 Pop-up settings
Dad's desk → 📱 Phone → **🪟 Pop-ups on his phone** (then Save), or the parent remote → **🪟 Pop-ups** (then *Save pop-ups*). Tap a pop-up to change it:
- **How long it stays**: until the video ends · for a set time (seconds, minutes, hours) · **the whole night / lock / punishment** · until it is closed.
- **Can he close it**: no · OK button (after N seconds, or after the video) · only with **Mom's / Dad's PIN** (the Shredder Guard PIN; after it the window stays away for 30 min).
- **Comes back** (night, lock, punishment): only once · **each time the screen turns on** · every N minutes. **Video loops** and **sound** on/off.
- Pop-ups: 🌙 night window, ☀️ good morning, 🔒 lock window (new), ⛔ punishment window (new), 🚨 English-time alert, 🧊 blocked app, 🚫 cheating caught, 💬 messages, 🏆 reward and ⚠️ penalty in the app.
- Examples: night window all night → *Night window* → stays *All night*, close *No*. Only the first 30 min → stays *For a set time* · 30 min, comes back *Each time the screen turns on*.
- Safety: the night / lock / punishment windows have a **📞 Phone** button, and calls and the alarm clock push them away. The lock window never shows while he is doing a session.
- Defaults are exactly how it worked before (lock and punishment windows are off), so nothing changes until you change it. Needs **Shredder Guard 3.1** (it updates itself).

## New in 2.1 · New parent remote (2.0)
- **Top**: your own 🎬 vibe video, then the 🔒 status video of his phone (Mom's / Dad's punishment locked / unlocked, LOCK ON / OFF). Studio → Media & levels → 📱 Parent remote videos (16:9, ~10 s).
- **🔒 Lock**: Lock now · Unlock · timer slider (Lock for / Free for) · Lock until · message with animation · 💬 all messages (full history, search).
- **⛔ Punishments** (Studio → ⛔ Punishments: name, video, Mom / Dad): set the minutes, tap a punishment → it goes to your list (or Add and activate now). **Punishment list**: tick yours → ✖ Cancel / ▶ Activate / ■ Terminate; colours: green active, yellow waiting, red completed, white cancelled. Only one punishment runs at a time; only the parent who gave it can end it (Dad's desk can override with a reason); its minutes pause in sleep time; nothing is ever deleted. While it runs, free time / unlock don't help.
- **🏆 Reward**: coins + what for + animation.
- **📊 Phone usage**: graphs, trend, kinds of apps, days of the week, a 7×24 heat map, top apps with ▲▼, "what it means", any day; 7 days … 5 years (needs Shredder Guard 2.8).
- English first / tasks are now only in Dad's desk.

## New in 2.0 · 📱 Better parent remote
- **📱 His phone card** (remote 1.2): 🔒 Lock now · 🔓 Unlock · 📘 English first · ☀️ No English rule · **⏱ timer slider** (1 min – 12 h, −5 / +5, quick 10 min … 3 h) with **Lock for** / **🎁 Free for** · **🕘 Lock until** a time · **💬 message** that goes with any button (or alone), with an animation · pop-up on his phone for every lock / unlock (switchable).
- **🌙 Sleep time** can be changed in the remote (on/off, from–to, whole phone).
- **📊 Phone usage**: screen time, unlocks, first / last use, sleep-time use, what he is using now, minutes per hour, games / video / chat split, opens per app, 7-day average; **tap an app to ✅ allow / ⏱ rules / ⛔ block** it. Needs Shredder Guard 2.7.
- **Dad's desk → 📱 Phone**: the same timer (Lock for / Free for / Lock until / Unlock).
- **🖼️ Screen border** (Studio → Media & levels → 🖼️ Screen border): a frame over the 9:16 clips and messages; tick which ones. Use `screen_border.webp` (see-through middle). An MP4 can't be a border (no see-through).

## New in 1.9 · 🌙 Sleep time
- Dad's desk → 📱 Phone → 🌙 Sleep time (default 23:10 – 06:10; the whole phone sleeps, only calls and the alarm work). Studio → Media → 🌙 goodnight.mp4 and ☀️ Goodmorning.mp4 (9:16). Needs Shredder Guard 2.6.

## New in 1.8.1 · 🙈 Hide Shredder Guard
- Dad's desk → 📱 Phone → Protections → **🙈 Hide Shredder Guard** (needs Guard 2.5). To open Guard while hidden: dial \*#\*#48273#\*#\* on his phone. Word Shredder must be **installed** (Chrome menu → *Install app*), not just a home-screen shortcut, to be protected from deletion.

## New in 1.8 · ⏰ Ask for time · 💬 Messages
- **⏰ Ask for time**: while phone control is on, his home screen has "Ask for time". He picks Mom or Dad, 15 / 30 / 60 min, and can add why. You get an alert (ntfy) and it appears in the remote under ✋ Waiting (and in Dad's desk → 📱 Phone).
  - **One at a time**: no new question until someone answers (Mom or Dad). If nobody answers within 3 hours, it expires.
  - **After "No"** he can't ask anyone for 15 min (both parents, so he can't try Dad right after Mom).
  - **Give** = free time starts at once (Guard unlocks within ~2 min). Put coins in the box to charge for it (Dad's desk sets a suggested price; 0 = free). The coins come off his balance automatically; the remote warns you if he doesn't have enough.
- **💬 Messages** (remote → "Message to …", or Dad's desk → 📱 Phone): text + a GIF / MP4 from your **Studio animation set**, with **Send** or **🔒 Lock + send**. Answers to his questions send one too (🎁 gave you 30 min / ❌ said no), with your text and animation.
  - Animations: Studio → Media & levels → animation set (9:16 looks best). Names with *gift / yes / party* are suggested for "yes", *no / sorry* for "no", *lock / stop / yeti* for locking; your last choice is remembered.
  - **Shredder Guard 2.4** shows the message full screen over any app (OK after 3 s). With older Guard, he sees it when he opens Word Shredder.
- Settings: Dad's desk → 📱 Phone → "Rules for asking" (on/off, minutes, wait after no, expiry, price). Alerts: Setup → 6 → "⏰ He asks for phone time".

## New in 1.7 · Phase 2 of the top 10
- **🔔 Alerts on your phone (ntfy)**: Dad's desk → Setup → 6. Install the free **ntfy** app (Android / iPhone), tap +, subscribe to the topic shown there (keep it secret). Pick which events you want; "Send a test" checks it. His phone and Guard send: session done / quit / did not count, missed session, task done, speaking recorded, withdrawal & shop requests, tricks caught.
- **🛡️ Guard silent alarm**: Dad's desk → Setup → 6 → "Guard silent" → Copy, then in your **wordshredder-data** repo: Add file → Create new file → `.github/workflows/guard-watchdog.yml` → paste → Commit (the same file is in the zip as `extras/guard-watchdog.yml`). It checks every hour and alerts if Guard stopped reporting for over an hour.
- **📖 Story time**: 10 short B1 stories on his home screen. Read or listen (🔊), tap a word for Russian, "Listen only" hides the text. 5 questions; 3+ right counts as English time (up to 8 min each, adds game time).
- **🎤 Speaking challenge**: one question a day (32 rotating, with a grammar hint). He records 20–60 s and sends it to the private repo (`log/voice/`). You or Mom tap ▶ Listen and Approve (coins, default 300) or Try again — in the remote (✋ Waiting) or Dad's desk (Overview → Tasks). Switch + coins: Dad's desk → Rules.
- **📗 Grammar ×2**: every unit now has 20 questions (480 in total). **✏️ Your own**: Dad's desk → Rules → Grammar → ⬇ Excel, add rows (unit, type choose/type/build, question with ___, answer, options, Russian), ⬆ Upload, Save. They go to his phone with the signed rules.

## New in 1.6 · Phase 1 of the top 10
- **600 words**: `WordShredder_600_words_levels.xlsx` (80 Baby · 280 Boy-shmoi with 200 new A2 · 240 Pro-Snowboarder with 200 new B1, each with a topic). Studio → Import Excel → Publish.
- **🎮 Earn game time** (Dad's desk → 📱 Phone): apps that follow the rules work only while he has game time; every English minute gives N game minutes (default 3), up to a daily maximum. His home screen shows "🎮 Game time today". Needs Shredder Guard 2.2 with Usage access.
- **🔑 A key per parent remote**: each remote link now has its own key. Dad's desk → Setup → 5 lists the remotes with **Remove** (a lost phone stops working at once). Only your master key can change this list. Old remote links still work; make new ones when you can.
- **🔐 Encrypted key backup**: Setup → 2 → "Back up to your private repo (password)". On a new PC: "Restore from your repo" + password.
- **✋ Waiting for you** in the remote: withdrawals, shop, coin rewards, penalties and tasks, with a red badge. **📅 This week**: sessions, perfect days, words, answers right, grammar, English vs phone time, coins, hardest words.

## New in 1.5 · 👪 Parent remote · 📋 Tasks · 🧊 Yeti · 🚫 No cheating
- **Parent remote** (`parent.html`, add it to the home screen): his day, 🔒 Lock now / 📘 English first / 🔓 Free, 🎁 free time, 📋 tasks with coins, 📊 phone usage (today + 7 days). Link: Dad's desk → Setup → 5 · Parent apps (Mom or Dad). All other settings stay in Dad's desk.
- **Tasks**: Mom/Dad send "Wash the dishes · +500"; his phone pops it up; he taps Done; Mom/Dad approve → coins in his treasury ("Not done" sends it back). Also in Dad's desk → Overview → 📋 Tasks.
- **Studio → Media**: 🧊 Blocked app (Yeti_control, 9:16 MP4) plays when he tries a paused app; 🚫 Cheating caught (No_cheating_notice, 9:16 MP4) plays when Guard catches a trick (clock changed by hand, permissions switched off). Both close by themselves. Needs Shredder Guard 2.1 with "Usage access".
- Dad's desk → Overview → 🛡️ Guard lists the tricks caught.
- Your pictures for the parent remote: `icons/parent-180.png`, `parent-192.png`, `parent-512.png` (app icon) and `img/parent/header.png` (round picture top right).

## New in 1.4 · 📱 Phone control (with Shredder Guard 2.0)
- Dad's desk → 📱 Phone: Free / Until English is done / Locked now (saves at once), free time +30 min / +1 h / +2 h, night lock with your hours, every app on his phone as ✅ Allowed / ⏱ Rules / ⛔ Blocked, and protections (no factory reset, safe mode, unknown apps, force stop, date/time changes, new users, USB debugging, account changes).
- Works when Shredder Guard 2.0 is the phone's Device Owner (one-time PC setup, Guard README part 5).

## New in 1.3 · 🚨 Strict alerts + 🛡️ Shredder Guard
- Studio → Media → 🚨 English-time alert: your 9:16 MP4.
- Dad's desk → Rules → 🚨 Strict alerts: on/off, every N minutes, first alert after N minutes. While a session window is open and that session is not counted, the video interrupts him. The buttons ("Start my session now" / "Again in N min") appear only after the video has played. Never during a session, never on excused days; it stops as soon as the session counts.
- In Word Shredder it always works. Over other apps it needs Shredder Guard (the Android app, see ShredderGuard_source.zip → README.md).
- Dad's desk → Setup → 4 · Shredder Guard: makes the Guard code (with your PIN). Overview → 🛡️ Guard: last check, alerts today, warnings when it goes silent or the permission is switched off.

## New in 1.2 · 📘 B1 grammar course
- 5 topics, 24 units, 240 questions: Present Perfect · Conditionals (zero / first / second) · Passive (present & past) · Reported Speech · Past tenses together (past continuous + past simple, used to, past perfect). Each topic starts with a short recap of the A2 form it needs.
- Inside his normal sessions: every 3rd card is a grammar question until the number Dad set (default 4), then every 5th. Three kinds: choose, type the gap (haven't / havent / have not all accepted), build the sentence from tiles (with trap words).
- A new unit starts with its rule card (English, 🇷🇺 button for Russian; he can listen to the examples). A unit is passed at 80% of his last 10 answers; then the next unit opens. Passed units come back for review.
- A session counts only with enough correct grammar answers (default 2). The session header shows 📘 2/2.
- His home: "📘 Grammar · unit N of 24" card → his grammar book (all rules he has reached).
- Dad's desk → Rules → 📘 Grammar: on/off, questions per session, correct answers needed, pass mark, "open the course up to…". Overview → 📘 Grammar: his unit, accuracy, a map of all units, the questions he misses most.

## New in 1.1.1 · polish
- His Rewards tab shows what a reward really pays on his slope (e.g. "+300 · 30% on 🍼 Baby"), or "only on 🏂 Pro" when it doesn't count on his slope.
- Bank: "My deals" and "Offers" sections; an offer he can't afford says how many coins he needs; he gets a message when Dad changes the interest of a flexible deal; the "deal done" pop-up is gold.
- Dad's desk: the treasury shows what is in the bank and when the next deal ends; Rules warns if level 15 can't be reached with his words.
- "Learned items per level" now defaults to 10 (fits the 200 words). If you saved 30 before, change it in Rules.
- Hard mode is a proper switch; small fixes (no repeated "690 · 690", Santa hat, the hill on phones).

## New in 1.1 · 🏦 Bank deals
- Dad's desk → Rewards → 🏦 Bank deals: make offers (e.g. 2 weeks · 5%, 5 weeks · 15%, 10 weeks · 40%). Per offer: weeks locked, interest at the end, how much (%) he may take out early (0 = nothing), "I may change the interest while a deal runs", smallest deal, hidden from him, and a 1:1 GIF from the Studio animation set.
- His treasury → "🏦 Deal with the Bank": he picks an offer and an amount, sees what he gets back and when, and makes the deal (needs internet: the bank checks the clock). The coins are locked; at the end they come back with interest and a pop-up with the offer's GIF.
- A deal keeps the terms it was made with. Only the interest of a deal on a "may change" offer can be changed later (Dad's desk → His deals now).
- Old weekly interest is replaced by deals: if it is still on, Dad's desk shows "Stop it" (interest he already got stays).
- Slope pay defaults: Baby 30%, Boy-shmoi 45%, Pro-Snowboarder 70% (Rules → Difficulty levels).

## New in 1.0.1
- Slope pay is set as a percentage (Rules → Difficulty levels → "pays __ % of coins").
- Animations from the Studio set are put on rewards and penalties by themselves when the file is named like the reward ("perfect_week.gif" ↔ "Perfect week"; "teeth.gif" ↔ "Didn't brush teeth"), or by rule words (streak, black run, spot, missed, clock…). A file named "reward.gif" / "penalty.gif" is the fallback for the rest. Picking "— no animation —" keeps a card empty.
- admin.html opened from a file on your PC now loads the animation set from your GitHub Pages site.
- Help notes under every panel (ⓘ Notes at the top turns them off/on).
- Christmas look for Dad's desk.

## Difficulty levels (1.0)
Three slopes: 🍼 **Baby** (easy everyday words), 🧢 **Boy-shmoi** (average), 🏂 **Pro-Snowboarder** (hard).
- He starts on Baby. Boy-shmoi opens at level 5, Pro-Snowboarder at level 15 (change in Dad's desk → Rules → Difficulty levels). Levels go by his best-ever count of learned words, so a slope never locks again.
- He picks his slope on the home screen. New words come from that slope; learned words from every slope keep coming back for review. When a slope runs out, new words come from his other open slopes.
- Coins: each slope pays a % of the coins written on the reward card (default 30% / 45% / 70%). The slope is the one he was on in that session. Each reward also has "Counts on: 🍼 🧢 🏂" ticks, so a reward can be limited to one slope (e.g. a Pro-only bonus).
- **Set "Learned items per level" to 10.** With 200 words, level 5 = 40 learned and level 15 = 140 learned. At 30 he could never reach level 15.
- Words get their slope from the **Level** column of the Excel (Baby / Boy-shmoi / Pro-Snowboarder) or from the Level menu in Studio. A word with no level counts as Baby.

## Animation set (0.9.1)

Upload your reward and penalty animations **once**, in Studio → **Media & levels** → *Animations for rewards & penalties*: drag them all in (1:1, GIF / WebP / PNG / MP4, up to 8 MB each) and **Publish to site**. In Dad's desk → Rewards, every reward and penalty has a menu: pick one, and you see a preview. One animation can be used for several rewards, and Dad's desk shows them on every device. His phone downloads the set with the other media. (*Upload* next to the menu still adds a one-off file just for that reward.)

## New in 0.9

- **Penalties:** Dad's desk → Rewards → **⚠️ Penalties**. Each one has a name, an amount, an optional text he sees and an optional 1:1 GIF.
  - *Automatic:* missed session, missed whole day, failed Black Run, missed / failed spot check, quit early, changed the clock. These count only from the moment you create the rule, never backwards. Excused days are never fined.
  - *By hand:* teeth, dishes, anything. Tap **⚠️ Fine now** and add a note.
  - Tick *needs my approval* to Apply / Forgive each automatic one yourself. Any fine can be forgiven later.
  - His treasury can go below zero, down to the **lowest balance** you set (default −20,000). Withdraw is locked while he's in the red.
  - His phone shows a pop-up with your GIF, the reason, the amount and his new balance. His Rewards tab lists the penalties.
- **Reminders:** the Overview warns you 30 days before a token expires (enter the dates in Setup), if your signing key isn't backed up, or if his phone hasn't synced for 2 days.
- **🩺 Health check:** Setup → *Check everything*: website, your token, signing key and backup, his phone's last sync and rules, token dates. Each problem comes with a plain fix.

## New in 0.8

- **Spot checks:** Dad's desk → Overview → **🚨 Spot check now**, or random ones each week (Rules → Spot checks). He gets a surprise 5-word typed quiz with a few hours to do it. Not done in time = "missed". Pay coins with the reward *Spot check passed*.
- **Log integrity:** Dad's desk compares every session with the time it actually reached GitHub (GitHub's clock). A session that claims a time after its upload is flagged 🚩 (time faked); one that arrived hours later is flagged ⚠.
- **Excuse a day:** Overview → *excuse* under a day (illness, travel). His streak and perfect week don't break. Only you can do it.
- **Assignments:** Words → *New assignment*: pick words, a due date and bonus coins. They come first in his sessions, with a countdown on his home screen. Done before the due date = coins.
- **Faster timers, Hard mode:** each word's timer shrinks as he answers it quickly (down to 60%). In his Settings he can turn on 🔥 Hard mode: −25% time, no picking from options, session coins × 1.5 (Rules).
- **Studio auto-fill:** ✨ in the word editor, or *Auto-fill missing* in the toolbar. Fills empty IPA, example and opposite from a free online dictionary (dictionaryapi.dev); nothing you typed is overwritten. The Russian is still yours.
- **Word family & opposite:** two optional fields in Studio (and in Excel: columns *Family*, *Opposite*), e.g. `decision (n), decisive (adj)` and `unreliable`. They add "Type the noun of decide" and "Type the opposite of reliable" questions.
- **Charts & monthly report:** Dad's desk → **Charts**: sessions per day, % correct, words learned, treasury. *Open the report* → print or save as PDF.
- **Shredder Wrapped:** his year as a story on his Progress tab (15 Dec – 15 Jan, or switch it on/off in Rules).
- **Shred run:** a downhill mini-game. One lift ticket per session that counts (or bought with coins, price in Rules); one run per ticket; it never pays coins.

## New in 0.7

- **Progress backup:** his progress is copied to your private repo after every sync. A new or wiped phone gets everything back (learned words, review dates, sessions, coins, requests) the moment you open the link on it.
- **Clock check:** before each session the app compares the phone's clock with the internet. A changed clock means no session, and Dad's desk shows "His phone's clock was changed". (Rules → *Sessions need internet*. If you switch it off, a wrong clock is caught at the next sync and those sessions don't count.)
- **Memory:** learned words come back for review after 2, 5, 12, 30, 60 and 120 days, most overdue first. A miss on a learned word sends it back to practice ("forgotten"). Rewards stay safe: they use his best count.
- **Trouble words:** *Fix my mistakes* (home and Words tab) drills the words he misses most. It never counts as a session. Dad's desk → Words shows memory stats, the top-20 trouble words and which test type trips him up.
- **Black Run:** a weekly exam (Mon–Sun, one run) on words he has already learned. All typed, one try each, with a pass mark you set. Pay coins for it with the rewards *Weekly Black Run exam passed* and *Black Run with 95% or more*.
- **Shop, goal, interest:** Rewards → Treasury: shop items with prices, a weekly interest rate, and the goal he is saving for. He buys from the list in his treasury; you approve each purchase.
- **Verbs in sentences:** 200 sentences (past simple and past participle for all 100 verbs), e.g. "We ___ skiing last weekend (go)".
- **Speaking:** sometimes he must say the word; the phone checks it (needs internet and the mic). He can switch to typing on the same card. Rules → *Speaking test*.
- **Badges:** 20 badges from his real history (sessions, words, verbs, streaks, Black Runs, coins). Pay coins with the reward *Every new badge*.
- **Seasonal events:** Rewards → Seasonal events: coins × N and its own weather for a few days (presets: Christmas week, New Year blizzard, Birthday week). He sees a banner.

## Treasury (game coins)

The gold bag next to his streak shows his coins (12.5K, 1.2M). Tap it to open the treasury (9:16), with his balance, a **Withdraw** button (he asks Dad for an amount) and a **History** list.

- **Coins in:** every reward can pay coins (Dad's desk → Rewards → *coins each time*). Rule types include *Perfect day*, *Every session that counts*, *Every finished verb practice*, *Perfect week*, *Every N items / verbs learned*, *Extra sessions*, *Perfect days in a row* and *Special*. Tick **needs my approval** to approve each payout yourself; otherwise it is credited automatically. You can also add or take coins by hand with a note.
- **Coins out:** his request pops up in Dad's desk. **Approve** deducts it, **Decline** leaves his balance as it is. While it waits, that amount is held so he can't ask twice.
- A reward with a text (e.g. "Cinema") is a real-life reward: it shows under *Earned* with **Payment done**. A reward with coins only goes straight to the treasury.
- Everything you decide is signed with your key, so his phone can't fake coins or approvals.

## Weather (the snow)

Dad's desk → **Rules** → **Weather**, with a live preview. Presets: Calm, Light snow, Snowfall, Heavy snow, Blizzard, Changing weather, No snow. Or set it yourself: *Fixed* intensity 0–100, or *Changing* between a weakest and strongest level at the speed you choose; plus wind, gusts, flake size, falling speed and white-out haze. **Save & send to his phone** and his app changes the next time it opens.

## Using Studio and Dad's desk on two devices (PC + phone)

Both pages work on the PC and on your phone. Open them from the site: `…/wordshredder/editor.html` and `…/wordshredder/admin.html`.

- **Studio on a new device:** Website settings → your token → **Load from site**. It pulls everything straight from GitHub.
- **Neither device can undo the other's work.** If you publish from the phone, Studio on the PC stops with *"Changed on your other device"* when you try to publish. Press **Load from site** (your own unpublished words stay), then publish.
- **Dad's desk on a new device:** Setup → your token → **Restore from backup** (the key file). If you saved rules on one device, the other one warns, loads the latest, and you make your change again. It also refreshes by itself when you come back to the page.

## Dad's desk (admin page): `admin.html`

Manage everything from anywhere: schedule, scoring, time limits, rewards with their animations, **Payment done**, his sessions and the honesty report.

**How the link works**

- A **private** repo `wordshredder-data` holds `rules.json` (your rules) and `log/` (his sessions).
- Your rules are **signed** with a key that stays in your browser. His phone only accepts rules with your signature, and never an older copy. If the file is changed by anyone else, the app ignores it and reports it to you.
- His phone has its own token that can only reach `wordshredder-data`.

**One-time setup**

1. On GitHub create a **private** repo named `wordshredder-data`.
2. Tokens (github.com → Settings → Developer settings → Fine-grained tokens), both with *Contents: Read and write*:
   - **Yours:** access to `wordshredder` and `wordshredder-data` (also use it in Studio).
   - **His phone's:** access to `wordshredder-data` only.
3. Open `https://YOUR-NAME.github.io/wordshredder/admin.html` → **Setup**:
   - paste your token → **Connect**
   - **Create a key** → **Back up the key** (keep the file safe)
   - set **Rules** and **Rewards** → **Save & send to his phone**
4. **Setup → Link his phone:** paste his phone's token → **Make the link** → send it to his phone → open it once in Chrome → delete the message.
5. On his phone: Chrome **⋮ → Add to Home screen**.

After that his phone sends each session when it has internet, and picks up your changes every time the app opens.

**Limits**

- Not instant: you see a session a few seconds to a minute after he finishes (or later if he was offline).
- Tokens expire after at most a year; make new ones and link again.
- A new PC needs your key backup (Setup → Restore), otherwise you must link his phone again.
- His phone's token can write the session log, so a determined kid with a PC could fake log entries. The GitHub history of `wordshredder-data` shows every change with date and time.
