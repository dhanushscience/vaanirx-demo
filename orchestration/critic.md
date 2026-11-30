# Critic: scores, conflicts, decisions (30 Nov 2026)

**Gate: NOT PASSED.** Product, medical safety, UX, architecture and quality have a score below 4; conflicts are open
until the orchestrator copies the decisions below into `DECISIONS.md`. `public/` is empty: design review only.

## Scores (0-5)
| Agent | Correct | Safety | Feasible | Constraint fit | Result |
|---|---|---|---|---|---|
| Product | 3 | 3 | 5 | 4 | rework |
| Medical safety | 4 | 5 | 3 | 4 | rework |
| UX | 3 | 3 | 3 | 4 | rework |
| Security | 4 | 5 | 5 | 4 | pass |
| Architecture | 3 | 4 | 3 | 4 | rework |
| Quality | 3 | 3 | 3 | 4 | rework |

## Conflicts and proposed decisions (rule: 1 safety, 2 doctor time, 3 no keys, 4 orchestrator)
| # | Conflict | Decision (rule) |
|---|---|---|
| K1 | Back page: product Kannada; UX, architecture, medical Hindi; spec allows either | **Hindi**, Devanagari; keep `khane ke baad` (4) |
| K2 | Lock: all say `max(20, 5*items)`, but items counted is undefined | Formula stands; count every card, cancelled too (1) |
| K3 | Timer: architecture wall clock from Extract; medical from review shown; quality L12 pauses when away | 1 s decrement only while review is visible and page not hidden (1) |
| K4 | Edit before approval: architecture/medical restart timer and opened marks; doctor then pays again per fix | Draft edit keeps timer and other cards. Any change after approval, transcript keystroke, re-Extract or patient switch: full reset (1, 2) |
| K5 | Item contract: quality array with `freq` string, `flagged`, `cancelled`; architecture `{items,advice,unparsed}` with `slots`, `flags[]`; medical `state`, `reasons[]` | `extract(text) -> {items, unparsed}`; item `{id,heard,name,strength,slots:[m,a,n]or null,food:'before'/'after'/null,days,source,flags:[],opened,confirmed,removed}`; `state(item)` derives ok/amber/block/cancelled (4) |
| K6 | Flag tiers: medical amber=open, block=type/confirm/remove; architecture every flag needs confirm; product/UX only open; quality mixed | Medical's two tiers. Approve = time done, all amber opened, zero block, cancelled resolved, at least 1 live item (1) |
| K7 | Near-miss: spec/product/architecture amber; medical BLOCK | BLOCK, show heard word and candidate (1) |
| K8 | Medicine list: architecture 10 brands; quality 6 generics; medical needs `Cetanil`, absent | Architecture brands, Shelcal replaced by Cetanil 10 mg (`confusable` with Cetzine). No generic aliases (no silent brand swap). Quality rewrites cases in brands (1) |
| K9 | Looks must be unique (H14); architecture Dolo and Telma are both "white long" | Give all 10 a distinct en/hi description; speech always says name and strength (1) |
| K10 | `once a day`, no time: quality 1-0-0; medical/architecture null | null, BLOCK. `morning` 1-0-0, `at night` 0-0-1. `three times a day` 1-1-1 (1) |
| K11 | `twice a day`: quality unflagged; medical amber; architecture flag plus confirm | [1,0,1] amber (1) |
| K12 | Food not heard: architecture blocks (`any`); medical/quality amber | Amber, omitted from print and speech; drop `any` (2) |
| K13 | Strength: unspoken/different handled three ways | Unspoken: list value, amber. Different: keep spoken, BLOCK (1) |
| K14 | No speaker labels: medical all amber; architecture/quality treat as doctor | No prefix anywhere: all amber "speaker unknown" (1) |
| K15 | Cancelled medicine: product LATER; medical, quality, architecture MUST | MUST: struck out, Confirm removal or Restore (restored = BLOCK) (1) |
| K16 | Max 3 actions: UX applies to review; medical needs edit, remove, restore, confirm per card | Cap applies to patient screen 5 (C9). Review has per-card controls; no Add (1) |
| K17 | Screen 1: UX patient-facing Hindi with Help; product/spec doctor picks patient | Doctor picks, English, OTP "verified (simulated)" (2) |
| K18 | Speech on open: UX every screen; quality no speech before approval; browsers may block speech without a click | Speak only on button taps on screen 5, after approval (1) |
| K19 | Next dose: product first item; UX fixed lunch line; architecture dated schedule; quality R8 end dates untracked | Next slot by clock from approved items, says "next dose at ...", never "take now". No dates (state dies on reload). `shortcut:` in code (1) |
| K20 | Unparsed lines: architecture blocks until acknowledged; medical shows them; quality LATER | Show doctor lines with numbers that fed no card; no acknowledge button (1, 2) |
| K21 | Port: spec `3000:80`; security/architecture localhost | `127.0.0.1:3000:80`; localhost:3000 checklist still holds (4) |
| K22 | Video says correction "is saved to his glossary"; spec Section 8 "Not stored" | Say "in the full build, this correction is saved". Deck slide 5 also marks glossary learning as full build (1) |
| K23 | Tests: medical `selfCheck()` banner; architecture `test.js`; quality manual table | `test.js` only; no banner (4) |
| K24 | Voice: architecture local voice only; UX any hi-IN; security prefers local | Local voice only, else large text and "no offline Hindi voice" (3) |
| K25 | CSP and "not approved" wording differ | Security's full CSP; one string "Not approved" (4) |

## Over-scope (60 min, 400-600 lines): cut
- Immutable reducer, action table, dated `schedule`/`nextDose`, `advice` extraction: use one state object and small functions.
- `selfCheck()` banner, Add card, unparsed acknowledgement, M1 duplicate-generic merge.
- Speak-on-open, replay icons, skip links, arrow-key tablist, Escape handling, simulated call screen (a text line is enough).
- Special parsers for fractions, weekly, alternate day, 4-part, SOS: one "unsupported" regex giving `slots: null` (BLOCK). Never truncate.
- Running all 39 quality cases by hand. Automate E1, E5, E6, E8-E10, E12, E15 and lock checks; hand-check L1-L7, O1, O5, O6, E16.
- Budget: `app.js` 330, `styles.css` 100, `index.html` 80, `test.js` 40 = 550. Time: extract+test 20, review/lock 15, print/phone 10, CSS/Docker/README/deck 15.
- If late, drop in order: L12 pause on tab switch is kept; drop animation polish, patient choices beyond 2, M2 weeks.

## Rework requests (one round, edits to own file only)
**Product**: (1) Back page Hindi (K1). (2) Move cancelled handling to MUST (K15). (3) "What do I take now?" speaks the
next slot, not the first item (K19). (4) Near-miss is BLOCK, not amber (K7).

**Medical safety**: (1) Split H1-H16 into demo MUST and the single "unsupported -> BLOCK" regex; drop `selfCheck()` and M1.
(2) Name the 10-brand list incl. Cetanil and distinct looks (K8, K9). (3) H13: draft edits do not reset timer or opened
marks (K4). (4) H15: replace end-date control with the K19 session-only behaviour.

**UX**: (1) Add BLOCK and CANCELLED card states with type, confirm, remove, restore controls (K6, K16). (2) Screen 1 doctor
side (K17). (3) Remove speak-on-open (K18). (4) Replace the sample reply with one naming medicine, strength, count, look,
food, as "next dose", and add the null-food wording (K9, K12, K19). (5) Cut skip link, tablist, Escape, call screen.

**Architecture**: (1) Adopt K5 contract and K6 blockers. (2) Timer per K3, edits per K4. (3) Drop reducer, dates, `advice`,
Add, unparsed acknowledgement (K20). (4) List per K8/K9 with `confusable`. (5) Rules per K10-K14. (6) CSP per security;
confirm `file://` opening works under it or remove that claim.

**Quality**: (1) Contract header to K5. (2) Restate E1-E16 in the K8 brands. (3) `once a day` null (E2), `twice a day` amber
(E3), near-miss BLOCK (E5), no-prefix case amber. (4) Sample text: 3 live medicines incl. one near-miss BLOCK and one
look-alike amber, plus 1 cancelled. (5) Mark the minimal subset above as MUST, rest LATER.

**Security**: none required. Note only: `.gitignore` belongs in the file list; D5 and K24 agree.

Not checked: any code, the legal claims in `security.md`, Hindi wording, brand/appearance accuracy (illustrative only).

## Round 2 re-score (30 Nov 2026)

**Gate: NOT PASSED.** Architecture and quality are below 4, and conflicts O1-O5 are open. The requested rework edits are
present in the five files (checked in the text, not just in `fixer.md`). Design review only; no code or test checked.
Security was not reworked; its first-pass scores carry over.

| Agent | Correct | Safety | Feasible | Constraint fit | Result |
|---|---|---|---|---|---|
| Product | 4 | 4 | 5 | 4 | pass |
| Medical safety | 4 | 5 | 4 | 4 | pass |
| UX | 4 | 4 | 4 | 4 | pass |
| Security (unchanged) | 4 | 5 | 5 | 4 | pass |
| Architecture | 3 | 3 | 4 | 4 | rework |
| Quality | 3 | 4 | 4 | 4 | rework |

### Open items
| # | Open conflict or defect | Proposed resolution (rule) |
|---|---|---|
| O1 | Next dose after the last slot: medical H15 says wrap to the next morning; architecture `nextSlot` and its test return null; UX says "no dose left" | Wrap to tomorrow, as BUILD_SPEC test D and `spokenDose` do (1) |
| O2 | `nextSlot` returns one `item`; two medicines due in one slot would leave one unspoken. UX sample also names only one | Return and speak every item in the slot, as BUILD_SPEC `spokenDose` does (1) |
| O3 | Architecture rules are weaker than medical H1-H11: cancel cues lack `do not`, `not`, `avoid`, `allergic`, Hindi cues; no suffix BLOCK (`Telma H`), negated food, follow-up "after 5 days", or `sorry/instead` rule; unprefixed Patient continuation not ignored. Line-based `Patient:` skip also breaks quality E12 (both speakers on one line). Quality R3 puts Hindi negation LATER, H1 makes it MUST | BUILD_SPEC section 3 covers these; architecture points to it, quality fixes R3 (1) |
| O4 | Sample consultation: quality (Crocen BLOCK, Azithral cancelled; medical and architecture follow it) differs from BUILD_SPEC section 2 (Azithrel BLOCK, Pan cancelled). Test inputs E5, E6, E8, E12, E15 and the automated set also differ | Pick one; orchestrator records it in `DECISIONS.md` (4) |
| O5 | K25 not applied: medical "NOT APPROVED", UX "Not approved yet", quality L1/L2 other strings | "Not approved" everywhere (4) |

Minor, not gating: product demo metric for Approve omits "cancelled resolved"; architecture sends every unused sentence to
`unparsed`, K20 says doctor lines with numbers; UX Dolo look omits "scored" from the medical table.

`DECISIONS.md` makes K1-K25 binding but does not say whether BUILD_SPEC beats the agent files on O1-O4; one line there
would close them for the build. Not checked: `public/`, `test.js`, Hindi wording, legal claims.
