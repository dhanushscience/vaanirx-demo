# VaaniRx demo build spec (implementer: this file is enough; DECISIONS.md/critic.md K1-K25 win any dispute)

Static demo, plain HTML/CSS/JS, no npm, no framework, no backend, no keys. Budget: app.js 330, styles.css 100,
index.html 80, test.js 40 (at least 300 own lines). Sample data only; approval, OTP and call are simulated.

## 1. Ordered tasks
| # | Task (files) | Scope / constraint | Acceptance |
|---|---|---|---|
| T1 | Data, `extract`, `state`, `test.js` (20 min) | Extraction; C6, C7; K5, K7-K15, K20 | `node test.js` passes section 6 |
| T2 | `index.html` screens 1-2 | Patient, consultation; C10, C14; K17 | Doctor picks 1 of 2 patients, English, "OTP verified (simulated)". Box "Click here, hold your Wispr Flow key and speak", Load sample, Extract; typing/paste work; badge "LLM: key not set" |
| T3 | Review, lock, approve | C1-C4; K2-K6, K15, K20 | Section 5 L checks |
| T4 | Printout + print CSS | C8, C11; K1, K25 | O1, O2, O6: 2 pages, same data as cards, no buttons; before approval only "Not approved" |
| T5 | Patient phone | C9, C13; K16, K18, K19, K24 | O3-O5: exactly 3 buttons, speaks only on tap |
| T6 | docker-compose.yml, .env.example, .gitignore, README.md, deck.md, deck.pdf | C10; K21, K22 | Section 8 |

## 2. Data and contract (app.js)
Classic script. No `document`/`window`/clock use outside `init()`. End with:
`if (typeof module!=='undefined') module.exports={MEDICINES,PATIENTS,SAMPLE,extract,state,lockSeconds,blockers,nextDose,spokenDose};`
`if (typeof document!=='undefined') init();`

`extract(text) -> {items, unparsed}` (pure). `unparsed` = doctor sentences containing numbers that fed no card.
Item: `{id, heard, name, strength, slots:[m,a,n]|null, food:'before'|'after'|null, days:int|null, source, flags:[], opened:false, confirmed:false, removed:false}`. `strength` is a string like `'650 mg'`. `source` = the exact sentence.
`state(item)`: `'cancelled'` if flags has `cancelled`; else `'block'` if name/strength empty or slots null or days null, or (any block flag and !confirmed); else `'amber'` if any amber flag and !confirmed; else `'ok'`.
Block flags: `near unknown strength-differs conflict unsupported suffix duplicate restored`. Amber flags: `lookalike strength-list food-missing twice speaker`. A missing field needs no flag (null blocks). Each flag has a short English reason on the card.
`lockSeconds(n)=Math.max(20,5*n)`. `blockers(items, elapsed) -> string[]`.
`nextDose(items, hour) -> {slot, tomorrow, items}|null`; slot hours 8, 14, 20; first slot later than `hour` with any slot>0, else tomorrow's first. `// shortcut: no dates or course end; add scheduler in full build`.
`PATIENTS`: सुनीता देवी (Sunita Devi), 00000 00001; रमेश कुमार (Ramesh Kumar), 00000 00002; Hindi.

### MEDICINES `{name,strength,look:{en,hi},confusable?}` (appearance illustrative; no generic aliases)
| name | strength | look.en | look.hi | confusable |
|---|---|---|---|---|
| Dolo | 650 mg | long white tablet | लंबी सफ़ेद गोली | |
| Crocin | 500 mg | round white tablet | गोल सफ़ेद गोली | |
| Azithral | 500 mg | oval white tablet | अंडाकार सफ़ेद गोली | |
| Pan | 40 mg | oval yellow tablet | अंडाकार पीली गोली | |
| Cetzine | 10 mg | small white round tablet, like a button | बटन जैसी छोटी गोल सफ़ेद गोली | Cetanil |
| Glycomet | 500 mg | large round white tablet | बड़ी गोल सफ़ेद गोली | |
| Amlong | 5 mg | small flat white tablet | छोटी चपटी सफ़ेद गोली | |
| Telma | 40 mg | long white tablet with a middle line | बीच में लकीर वाली लंबी सफ़ेद गोली | |
| Augmentin | 625 mg | large long white tablet | बड़ी लंबी सफ़ेद गोली | |
| Cetanil | 10 mg | small round pink tablet | छोटी गोल गुलाबी गोली | Cetzine |

### SAMPLE (copy exactly)
```
Doctor: Namaste, what is the problem today?
Patient: I have fever and cough. I took Crocin yesterday.
Doctor: Dolo 650 mg 1-0-1 after food for 5 days.
Doctor: Azithrel 500 mg 1-0-0 after food for 3 days.
Doctor: Cetzine 10 mg 0-0-1 khane ke baad 3 days.
Doctor: Pan 40 mg 1-0-0 before food for 5 days. No, not that one.
Doctor: Drink warm water and rest.
```
Expected, in order (name/strength/slots/food/days -> state, flags), unparsed empty, no Crocin:
1. Dolo/650 mg/[1,0,1]/after/5 -> ok, []
2. Azithral (heard "Azithrel")/500 mg/[1,0,0]/after/3 -> block, [near]; card: "heard Azithrel, did you mean Azithral 500 mg?"
3. Cetzine/10 mg/[0,0,1]/after/3 -> amber, [lookalike]; card names Cetanil
4. Pan/40 mg/[1,0,0]/before/5 -> cancelled
Lock = 20 s.

## 3. Extraction rules (never guess, never default, never drop)
1. Split by `Doctor:`/`Patient:` (also mid-line). Patient text, including unprefixed continuation lines, is ignored. No prefix anywhere (or text before the first prefix): treat as doctor, add `speaker`.
2. Sentences: split on newline, `;`, `!`, `?`, and `.` not between digits. A medicine's segment runs from its name to the next medicine (known or unknown) or sentence end. No borrowing across segments.
3. Names, case/punctuation-insensitive: exact first. Near = Levenshtein 1 for names of 4-6 letters, 1-2 for 7+, none for Pan -> `name`=candidate, `heard`=word, `near`. Exact `confusable` name -> `lookalike`. Name followed by `H|AM|M|Plus|D` -> `suffix`.
4. Unknown: `tab|tablet|cap|capsule|syrup|inj X` (X a word, not after/before/for/of/daily/once/twice/at/in/khane), or a sentence with a dose pattern and no medicine (X = first non-stopword, else "unknown") -> card, `unknown`. Never mapped to a listed drug.
5. Dose: `N-N-N` or `N N N` or number words ("one zero one"), N in 0-2, not all 0. `twice a day`/`do baar` [1,0,1]+`twice`; `three times a day` [1,1,1]; `morning` [1,0,0]; `at night` [0,0,1]; `once a day`/`once daily` with no time -> null.
6. Food: `after food|khane ke baad` after; `before food|khane se pehle` before; none -> null+`food-missing`; both or negated -> null+`conflict`.
7. Days: `(digits|one..ten) (days?|din)`; weeks x7. `come back/review/follow up ... N days` is not a duration (strip first).
8. Strength: number (optional mg/mcg/g) right after the name, once dose and duration are removed. Absent -> list value+`strength-list`. Differs (value or unit) -> keep spoken, `strength-differs`.
9. Single regex for unsupported: half, quarter, ½, `n/n`, 4-part dose, 0-0-0, weekly, once a week, alternate day, every N hours, four times, SOS, if needed, when required, as needed, if fever/pain, syrup, ml -> slots null, `unsupported`.
10. Whitelist: any digit left in a segment after consuming name, dose, duration, strength -> `unsupported`. Two different dose/duration/strength values, or `sorry|instead|make it` -> `conflict`, slots null. Same medicine twice -> both `duplicate`.
11. Cancel: after removing the food phrase, `stop|cancel|don't|dont|do not|not|no need|avoid|allergic|band karo|mat lo|nahi` anywhere in the sentence -> every medicine in it gets `cancelled` (negated food: also cancelled, that is the safe side). A following medicine-less sentence starting `no|not that|stop|cancel|don't` cancels the previous item.

## 4. Review screen
- Order: block, amber, cancelled, ok. Each card shows state as a word (not colour only), reasons, source line, strength large, dose digits plus words; null shows "Not stated". Null food shows "Not stated" and is omitted from print and speech.
- Block: inputs name (datalist of list), strength, dose `M-A-N` (0-2), food select, days (1-365); Confirm (rejects blank/invalid) and Remove. Amber: Open (sets opened, reveals same inputs). OK: Open to edit. Cancelled: Confirm removal (removed=true) or Restore (drop `cancelled`, add `restored`). No Add.
- Draft edit: sets that card confirmed=false, keeps timer and other cards' marks; an edited block card needs Confirm again. Redraw only on actions, not every timer tick (keeps focus).
- Show card count and `unparsed` lines ("Not turned into a medicine"). No acknowledge button.

## 5. Lock and approval
Blockers: elapsed < lockSeconds(all cards, incl. cancelled/removed); any live card with amber flags unopened; any live non-cancelled block; any cancelled card not removed or restored; zero live non-cancelled cards. Live = !removed. Button text says why ("1 to fix, 1 to open, 8 s"). Opening an amber card is enough (no confirm).
- One `setInterval` for the app, +1 s only while review is visible and `!document.hidden`.
- Approve handler rechecks blockers; fingerprint CSS animation "Simulated biometric approval (demo)" (static if reduced motion); then recheck, set `approved` = deep copy of live items + patient.
- One `reset()` (clears items, approved, elapsed, pending timeout, speech, print, phone, `body.approved`): on any transcript `input`, re-Extract, Load sample, patient switch (also clears transcript), or any card change after approval (that edit keeps the draft text but restarts timer and opened/confirmed marks). No storage; reload clears.
- Checks (hand): L1 tabs 4/5 before approval show "Not approved", no medicine in DOM. L2 Ctrl+P before approval shows only "Not approved". L3-L6 re-Extract, typing, card edit, patient switch revoke. L7 edit during animation cancels it. L8 needs time AND opened. L9 blank confirm rejected. L10 devtools-enabled button does nothing. L11 5x Extract: one timer. L12 hidden page: no countdown. L13 6 cards: 30 s. L14 reload unapproved. L15 unresolved cancelled blocks; removed one never printed/spoken.

## 6. test.js (`require('./public/app.js')`, node:assert; the only automated tests)
| ID | Input | Expect |
|---|---|---|
| S | SAMPLE | section 2 result exactly |
| E1 | `Doctor: Dolo 650 mg 1-0-1 after food for 5 days.` | Dolo/650 mg/[1,0,1]/after/5 ok |
| E5 | `Doctor: Dolu 650 1-0-1 after food 5 days.` | Dolo, heard Dolu, block near |
| E6 | `Doctor: Tab Zorvex 20 mg 1-0-0 before food 7 days.` | name Zorvex, block unknown |
| E8 | `Doctor: Augmentin 375 mg 1-1-1 after food 5 days.` | strength 375 mg, block strength-differs |
| E9 | `Doctor: Take Amlong.` | slots null, days null, block |
| E10 | `Doctor: Azithral 500 mg 1-0-1 5 days. No, not that one.` | cancelled |
| E12 | `Patient: I took Dolo 650 yesterday. Doctor: Cetzine 10 mg 0-0-1 after food 3 days.` | Cetzine only |
| E15 | `Doctor: Dolo 650 1-0-1 after food. Cetzine 10 mg 0-0-1 for 3 days.` | Dolo days null; Cetzine food null |
| X | `once a day` / `1-1-1-1` / `half tablet` | slots null, block |
| N | no prefix `Dolo 650 1-0-1 after food 5 days` | amber speaker |
| K | lockSeconds(1)=20, (6)=30; sample blocked at 19 s; at 20 s still blocked by cards 2-4; after Azithral confirmed, Cetzine opened, Pan removed -> [] at 20, non-empty at 19; empty items blocked |
| D | nextDose of Dolo [1,0,1]: hour 9 -> slot 2 today; hour 21 -> slot 0 tomorrow |

## 7. Output, security, speech
- CSP, in index.html `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">`. So: no inline script, style, `style=` or `on*=`. No CDN, fonts, fetch, storage, mic. Only `textContent`/`createElement`/`.value` (no innerHTML, insertAdjacentHTML, document.write, eval; E16 `<img src=x onerror=alert(1)>` shows as text). Textarea `autocomplete="off" spellcheck="false"`.
- Every screen shows: "Demo. Sample data. Do not enter real patient details. Approval is simulated." Near box: "Wispr Flow and browser speech services may process audio or text off this device. Use made-up speech only."
- Real buttons, labelled inputs, visible focus, 44 px targets, `aria-live` status line. Step tabs are plain buttons.
- Printout renders only from `approved`; `@media print` prints only the sheet (`body.approved`), else only "Not approved" (that one string everywhere). Front: English table (patient, name, strength, dose, food, days) + "Simulated approval (demo)". Page break. Back (`lang="hi"`): Hindi.
- Hindi templates (draft, needs native check):
  - Slots `सुबह`, `दोपहर`, `रात`; food after `खाने के बाद`, before `खाने से पहले`, null omitted (with its comma).
  - Back title `{patient} के लिए दवा`; line `{slot}: {name} {strength}, {n} गोली, {look}, {food}, {days} दिन`; footer `पत्ते पर दवा का नाम ज़रूर जाँचें। सवाल हो तो डॉक्टर से पूछें।`
  - `spokenDose`: `अगली खुराक {कल }{slot} को: ` then per item `{name} {strength}, {n} गोली, {look}, {food}।` then `पत्ते पर नाम जाँचें।` n = that slot's digit.
  - Unlisted (typed) name look: `पहचान के लिए डॉक्टर या दवा दुकानदार से पूछें`. No dose: `कोई दवा नहीं है। डॉक्टर से पूछें।`
- Phone buttons: `अभी कौन सी दवा लूँ?` (next slot by clock, never "take now"), `मेरी याद दिलाने वाली बातें` (lines above, shown and spoken), `मुझे फ़ोन करें` (shows and speaks `फ़ोन आएगा। (simulated / नकली कॉल)`).
- Speech: voice with `lang` starting `hi` and `localService===true` only (re-read on `voiceschanged`); else large text + "no offline Hindi voice". Text always visible. Cancel previous speech first.

## 8. Other files
- docker-compose.yml: service `web`, `image: nginx:alpine`, `ports: ["127.0.0.1:3000:80"]`, `volumes: ["./public:/usr/share/nginx/html:ro"]`. `.env.example`: comment only, no variables read. `.gitignore`: `.env`.
- README.md: `docker compose up`, http://localhost:3000, click path, where Wispr Flow fits, `node test.js`, real app vs demo, simulated/full-build list, off-device warning, risks (keyword rules miss free phrasing; client-only lock bypassable; no speaker separation; Hindi unchecked; next dose ignores course end). No "DPDP compliant", "secure", "encrypted". Video line: "in the full build, this correction is saved".
- deck.md: the 8 slides under "Pitch deck text" in VaaniRx.md; slide 5 marks glossary learning "(full build)". deck.pdf: `pandoc` or `npx md-to-pdf deck.md`, else browser print to PDF; text selectable.
- Done: `node test.js` passes; fresh clone `docker compose up` shows the demo (not nginx welcome) with no .env, localhost requests only.
- If late drop in order: animation polish, second patient, weeks parsing. Keep pause-on-hidden.
