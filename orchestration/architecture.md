# Software architecture: how is it built?

## MUST (demo today)

### Files
| File | Holds |
| --- | --- |
| `public/index.html` | Step buttons and five `<section>`s: patient, consultation, review, printout, phone. "LLM: key not set" and "Demo: simulated" labels. Loads `app.js` by `<script src defer>` only. CSP meta (below). |
| `public/app.js` | Data, pure functions, then DOM/timer/speech code inside `init()`. |
| `public/styles.css` | Layout, card states, fingerprint animation, phone frame, `@media print` (only the printout prints). No inline styles. |
| `test.js` (repo root) | `require('./public/app.js')` + `node:assert`. Run `node test.js`. |
| `docker-compose.yml`, `.env.example`, `.gitignore`, `README.md` | Serve; `.gitignore` lists `.env`; `.env.example` placeholders only; one command and click path. |

`app.js` is a classic script (no `import`/`export`). Nothing above the last line touches `document`,
`window`, `speechSynthesis` or the clock:
```js
if (typeof module !== 'undefined') module.exports = { MEDICINES, extract, lockSeconds, blockers, state, nextSlot };
if (typeof document !== 'undefined') init(); // all DOM access lives inside init()
```

### Data (in memory only; reload clears it; no localStorage)
`MEDICINES` has exactly the 10 brands in `medical-safety.md` (K8, K9): `{ name, strength, look: {en, hi}, confusable }`.
Cetzine and Cetanil carry each other as `confusable`. No generic aliases. Looks are illustrative.
`PATIENTS`: `{ id, name, phone }` (fake phones; doctor picks one; English only).

Rx item (K5 contract; `extract` returns these):
```js
{ id: 'rx1', heard: 'Dolo', name: 'Dolo', strength: '650 mg',   // strength null if unknown
  slots: [1, 0, 1],    // tablets morning, afternoon, night; null if not heard or unsupported
  food: 'after',       // 'before' | 'after' | null  (never 'any')
  days: 5,             // positive integer | null
  source: 'Doctor: ...', flags: [],  // see flag list below
  opened: false, confirmed: false, removed: false }
```
Flags: BLOCK kinds `unknown`, `near`, `unsupported`, `conflict`, `missingfield`, `restored`; AMBER kinds
`confusable`, `nofood`, `unspokenstrength`, `twiceaday`, `nospeaker`; and `cancelled`.

### Pure functions
```js
extract(text, medicines = MEDICINES) -> { items: Item[], unparsed: string[] }
state(item) -> 'removed' | 'cancelled' | 'block' | 'amber' | 'ok'   // derived, never stored
lockSeconds(cardCount) -> Math.max(20, 5 * cardCount)               // every card counts, cancelled too (K2)
blockers(items, elapsedSec) -> string[]                              // empty means Approve is enabled
nextSlot(items, nowHHMM) -> { item, time } | null                    // shortcut: clock only, no dates, state dies on reload
```

`blockers` (K6): elapsed below `lockSeconds`; any amber not opened; any block not confirmed; any
cancelled not removed; no live item (live = not removed, not cancelled). Approve enables only when the
list is empty. Doctor sees the reasons as the button text.

### Extraction rules (patient safety first)
- Lines starting `Patient:` are ignored. No prefixes at all: every card is AMBER `nospeaker` (K14).
- Split on newline, `;` and sentence stops (not decimal points), then at each medicine mention. Fields attach only to their own segment.
- Exact name: OK. Edit distance 1-2: `near`, BLOCK, shows heard word and candidate (K7). Listed `confusable` pair: AMBER, both shown.
- `tablet/capsule/syrup/inj X`, or a dose with no listed name: `unknown`, BLOCK, name as heard. Never dropped.
- Frequency: `N-N-N` (0, 1, 2 per slot; spaced or number words). `morning` 1-0-0, `at night` 0-0-1, `three times a day` 1-1-1 (K10). `twice a day` gives [1,0,1] AMBER `twiceaday` (K11). `once a day` with no time: `slots: null`, BLOCK (K10).
- Two different frequency, duration or strength values for one medicine: BLOCK `conflict`.
- Food: `before food/khane se pehle`, `after food/khane ke baad`. None heard: `food: null`, AMBER `nofood`, omitted from print and speech (K12). Both: BLOCK.
- Days: digits or one to ten, `N days`/`N din`. Missing: `days: null`, BLOCK. Never borrowed from the next medicine.
- Strength: spoken value kept. Not spoken: list value, AMBER `unspokenstrength` (K13). Spoken and different from list: BLOCK `conflict`, both values shown.
- Unsupported forms (fractions, 4-part, `0-0-0`, weekly, alternate day, "every N hours", SOS, "if needed"): one regex, `slots: null`, BLOCK `unsupported`. Never truncated.
- "no, not that", "stop", "cancel", "don't take": `cancelled`, struck out until the doctor removes or restores it. Restore clears `cancelled`, adds `restored` (BLOCK).
- Sentences that feed no card go to `unparsed`. The review lists them. No acknowledge step (K20).

### Derived state (`state(item)`)
`removed` wins; then `cancelled`; then BLOCK flags not `confirmed` -> `block`; then AMBER flags not
`opened` -> `amber`; else `ok`. Typing a value and pressing Confirm clears the BLOCK flag. Opening
clears AMBER.

### Timer (K3)
`remaining` starts at `lockSeconds(all cards)` when review first shows. A 1 s interval decrements it
only while the review is visible and `document.visibilityState === 'visible'`. Re-render shows it; the
interval does not rebuild focused inputs.

### Edits and resets (K4)
- Draft card edit: keeps the timer and other cards' opened marks. The edited card loses `confirmed`/`opened` and must be checked again.
- Full reset (approval, print, phone, timer, all opened marks) on: any transcript input, re-Extract, patient switch, or any change after approval.
- Approve: runs the fingerprint animation, then re-checks `blockers` in the click handler. The approved snapshot is a deep copy of live items; print and phone render only from it.

### UI wiring
One `state` object `{ patientId, text, items, unparsed, remaining, approved }`. Each handler mutates it, then calls `render()`. Insert user text with `textContent` or `.value`, never `innerHTML`. Speech runs only from a screen 5 button tap, after approval; local voice only (K24).

### Docker, CSP, offline
```yaml
services:
  web:
    image: nginx:alpine
    ports: ["127.0.0.1:3000:80"]   # localhost only; spec shows "3000:80"
    volumes: ["./public:/usr/share/nginx/html:ro"]
```
`docker compose up`, then `http://localhost:3000`. No build, no `.env`, no variables read.
CSP meta, full string from security.md (D3):
`<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">`
This blocks inline scripts and styles, so the page uses only external `app.js` and `styles.css`.
Opening `public/index.html` directly is **not** claimed: `file://` behaviour under this CSP is not
verified, so the README gives only the Docker route. No CDN, web fonts, analytics or `fetch`.

## test.js (minimum)
- Sample consultation gives the four items in `quality.md`'s sample, with the states listed there.
- Runs the H1-H16 inputs from `medical-safety.md` as assertions.
- `lockSeconds(1) == 20`, `lockSeconds(6) == 30`; `blockers` non-empty at 19 s and with one unopened amber, a BLOCK or an unresolved cancelled item.
- `nextSlot` for `1-0-1` returns 08:00 at 07:00, 20:00 at 14:00, and null at 21:00.
- No `selfCheck()` in the app; no banner.

## LATER (full build)
- Node service + SQLite (spec Section 7 tables). Adapters with one interface each, offline default when no key: `stt`, `extract`, `translate`, `tts`, `vision`, `telephony`, `approve`.
- Today's `extract()` becomes the offline extractor; cloud output must pass the same item schema and `blockers()`.
- Cloud failure or timeout falls back to offline and marks every item low confidence. Keys stay server-side.
- Dated schedule, end dates, `advice` extraction, WebAuthn with logged PIN fallback, server-enforced lock, audit log, glossary learning, consent and retention.

## Rework round 1
- (1) K5 contract adopted: item shape, `extract -> {items, unparsed}`, derived `state(item)`. K6 blockers adopted in `blockers`.
- (2) Timer per K3 (visible review only). Edits and resets per K4.
- (3) Dropped: reducer and action table, dated schedule and `nextDose`, `advice`, Add card, unparsed acknowledgement (K20 list only, no button).
- (4) Ten-brand list per K8/K9 with `confusable`; the table itself stays in `medical-safety.md`.
- (5) Rules per K10 to K14 (once/twice a day, food not heard, strength, no-prefix, sample expectations).
- (6) CSP replaced with security's full string (D3). The `file://` claim is removed as unverified; Docker only.
- Also: `.gitignore` added to the file list (DECISIONS item 2). Confidence scores removed (K5 has none).
