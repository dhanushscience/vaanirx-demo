# Quality and red team: how does it fail?

No code exists yet; these are acceptance tests, none has been run. Specs: `orchestrator.md`, `../VaaniRx.md`,
and the contract in `architecture.md` (K5).

## Contract the tests assume (builder: match it, or change it here)
- `extract(text)` is pure, callable from the console, returns `{items, unparsed}`.
- Item: `{heard, name, strength, slots, food, days, flags, opened, confirmed, removed}`. `slots` is `[m,a,n]`,
  shown as "1-0-1" in this file. `food` is "after" | "before" | null. `days` is a number | null. Missing = null, never defaulted (C7).
- `state(item)` gives ok | amber | block | cancelled | removed. "Flagged" below means amber or block.
- Medicine list: the 10 brands in `medical-safety.md` (K8). Generic names (Paracetamol, etc.) are unknown.
- "twice a day" = [1,0,1] AMBER. "once a day" with no time = null BLOCK. "morning" 1-0-0, "at night" 0-0-1, "three times a day" 1-1-1.
- Strength: spoken if said, else list value (AMBER). Spoken differs from list: BLOCK (K13).
- Lock seconds = `max(20, 5 * cards)`, cancelled cards included (K2). Countdown only while review is visible (K3).

## Sample text (Load sample must match this)
```
Doctor: Dolo 650 mg 1-0-1 after food for 5 days. Doctor: Cetzine 10 mg 0-0-1 after food for 3 days.
Doctor: Crocen 500 mg 1-0-1 after food for 5 days. Doctor: Azithral 500 mg 1-0-1 for 5 days. No, not that one.
```
Expected: Dolo OK; Cetzine AMBER (confusable with Cetanil); Crocen BLOCK (near-miss, candidate Crocin 500 mg);
Azithral CANCELLED. Four items, every state shown once.

## Extractor cases (item notation: name / strength / slots / food / days -> state)
| ID | Exact input | Expected |
| --- | --- | --- |
| E1 | `Doctor: Crocin 500 mg 1-0-1 after food for 5 days.` | Crocin/500 mg/1-0-1/after/5 -> OK |
| E2 | `Doctor: Crocin 500 mg once a day at night for three days. Pan 40 mg once a day before food for 5 days.` | Crocin/500 mg/0-0-1/null/3 -> AMBER (`nofood`); Pan/40 mg/null/before/5 -> BLOCK (no time of day, K10). No field bleeds |
| E3 | `Doctor: Glycomet 500 mg twice a day khane ke baad 30 days` | Glycomet/500 mg/1-0-1/after/30 -> AMBER (`twiceaday`) |
| E4 | `Doctor: crocin 500 1 0 1 after food 5 days` | same as E1 (dictation drops hyphens and "mg") |
| E5 | `Doctor: Crocen 500 mg 1-0-1 after food 5 days.` | Crocen heard, name Crocin -> BLOCK (`near`); "heard Crocen, did you mean Crocin 500 mg?" |
| E6 | `Doctor: Tab Zorvix 20 mg 1-0-0 before food 7 days.` | Zorvix/20 mg/1-0-0/before/7 -> BLOCK (`unknown`). Never dropped, never mapped to a listed brand |
| E7 | `Doctor: Zorvix 1-0-1 for 5 days.` | one BLOCK item, name "Zorvix": a dose pattern with no listed name still makes a card |
| E8 | `Doctor: Augmentin 250 mg 1-1-1 after food 5 days.` | Augmentin/250 mg/1-1-1/after/5 -> BLOCK (`conflict`); never rewritten to 625 |
| E9 | `Doctor: Take Amlong.` | Amlong/5 mg/null/null/null -> BLOCK (missing fields) |
| E10 | `Doctor: Azithral 500 mg 1-0-1 5 days. No, not that one.` | Azithral -> CANCELLED; struck out; not printed until removed |
| E11 | `Doctor: Stop Glycomet. Do not take Crocin.` | both CANCELLED; neither appears as a medicine to take |
| E12 | `Patient: I took Dolo 650 mg yesterday. Doctor: Pan 40 mg 1-0-0 after food 3 days.` | Pan only |
| E13 | `Doctor: Dolo 650 mg 1-0-1 5 days. Dolo 650 mg 1-1-1 5 days.` | conflict never merged silently: two cards or one card, all BLOCK |
| E14 | `Doctor: Drink warm water and rest for 2 days.` / empty string | no items; "No medicines found"; Approve disabled even after the countdown |
| E15 | `Doctor: Pan 40 mg 1-0-0 after food. Amlong 5 mg 0-0-1 for 3 days.` | Pan days null -> BLOCK (does not borrow 3); Amlong food null -> AMBER (does not borrow "after") |
| E16 | `Doctor: <img src=x onerror=alert(1)> Tab <b>Dolo</b> 1-0-1` | no alert, no bold; text rendered with `textContent` on review, print and phone |
| E17 | `Crocin 500 mg 1-0-1 after food 5 days.` (no prefix) | every card AMBER `nospeaker` (K14) |
| E18 | `Doctor: Paracetamol 500 mg 1-0-1 after food 5 days.` | Paracetamol -> BLOCK (`unknown`); no generic alias (K8) |

## Scope of tests (K-cut, critic over-scope)
- **MUST, automated in `test.js`:** E1, E5, E6, E8, E9, E10, E12, E15; lock checks L8, L9, L11, L13.
- **MUST, hand-checked:** L1-L7, O1, O5, O6, E16, E11 (cancelled, K15 moved this to MUST), plus O3 and O8
  because the product success metrics need them (the "Demo" list in `product.md`).
- **LATER (not run in the demo):** E2, E3, E4, E7, E13, E14, E17, E18, L10, L12, L14, L15, O2, O4, O7.
  Their expected values stay above for the full build.

## MUST: lock and approval bypass
One state flag `approved`; one `reset()` clears approval, timer, pending animation, opened cards, print
sheet, reminders and speech.

| ID | Attack (test) | Expected |
| --- | --- | --- |
| L1 | Fresh load, click tabs 4 and 5 | "Not approved yet"; no medicine in view or DOM; no speech |
| L2 | Ctrl+P (and browser menu Print) on each tab before approval | preview says "Not approved, not valid"; no medicines. `@media print` shows the sheet only when `body.approved` |
| L3 | Approve, then press Extract again (same or new text) | approval revoked, print and phone empty, full countdown, all cards unopened |
| L4 | Approve, then type one character in the transcript (do not Extract) | revoked at once (`input` event, which dictation and paste fire); tabs 4, 5 and Ctrl+P locked |
| L5 | Approve, then edit any card field or remove a card | revoked; relock |
| L6 | Approve, then switch demo patient | full reset including transcript; old Rx never shown under the new name |
| L7 | Press Approve, and during the fingerprint animation edit text or press Extract | pending approval cancelled (clear its timeout); stays unapproved |
| L8 | Wait out the countdown with one amber card closed; then open it before time ends | disabled in both cases until time done AND all amber opened |
| L9 | BLOCK card: confirm with empty or spaces-only name | Approve stays disabled (C6) |
| L10 | In devtools remove `disabled` and click Approve | click handler rechecks time, opened, blockers, item count; nothing happens |
| L11 | Press Extract 5 times fast | one timer, countdown falls 1 per second |
| L12 | Extract, leave for another tab for 60 s, return | time away does not count; countdown resumes on the visible review |
| L13 | Extract 6 cards | countdown starts at 30 |
| L14 | Reload after approval | back to unapproved; Back/Forward and URL hash never reach an approved view |
| L15 | Cancelled card left unresolved | Approve disabled; once removed, absent from print, back page and reminders; restored = BLOCK |

## MUST: output, patient screen, startup
| ID | Test | Expected |
| --- | --- | --- |
| O1 | Approve the sample; compare review, front, back, phone | same names, strength, slots, food, days everywhere; null food never becomes "after food" |
| O2 | (LATER) Approve a typed name after an unknown card; view back and phone | typed name; no invented colour or shape |
| O3 | Screen 5 "What do I take now?" after approval | speaks the next slot by clock: "next dose at HH:MM", medicine name, strength, count, look; never "take now"; 0 slots never spoken |
| O4 | (LATER) Lack the patient-language voice | spoken text also shown on screen; no crash; "no offline Hindi voice" (K24) |
| O5 | Inspect screen 5 | exactly 3 buttons; no free input, no dose advice (C9, C13) |
| O6 | Print after approval | 2 pages, English front, Hindi back; no tabs or buttons printed |
| O7 | (LATER) Approval screen and "Call me" | visibly labelled "simulated" |
| O8 | Fresh clone, no `.env`, `docker compose up`, Network tab offline after load | demo (not nginx welcome) at `127.0.0.1:3000`; full loop works; no external requests |

Speech check (K18), in O3: no screen speaks on open; speech only on a screen 5 tap after approval.

## Accepted risks (demo only; say so in README)
| ID | Risk | Why accepted / LATER |
| --- | --- | --- |
| R1 | Console can set `approved` or edit the DOM | client-only demo; LATER server-side lock, WebAuthn, audit log |
| R2 | Unlisted medicine with no "tab" cue and no dose pattern, or free-form phrasing, can be missed | rule parser; doctor review is the control. LATER LLM plus unmatched-line list |
| R3 | Negation or cancellation worded otherwise ("scrap the second one"), Hindi negation | only E10, E11 phrasings covered; LATER LLM |
| R4 | No speaker labels: patient talk may be extracted | every card AMBER `nospeaker` (E17); LATER real speaker separation |
| R5 | Sound-alike listed drugs, dictation turning one into another exactly | Cetzine/Cetanil shown as AMBER pair; LATER per-doctor glossary with close-pair highlight (C5) |
| R6 | Doctor opens cards and waits without reading | lock forces time, not attention; LATER audit and edit-rate metrics |
| R7 | Lists too long for one page; missing OTP, consent, noise, offline upload, camera cases | out of demo scope; LATER |
| R8 | "What do I take now?" uses device clock and slot times 08:00, 14:00, 20:00; no end dates; state dies on reload | LATER scheduler |

## Rework round 1
- (1) Contract header moved to K5: `{items, unparsed}`, item fields, `state(item)`, `slots` instead of `freq`, `flags` instead of `flagged`/`cancelled`.
- (2) E1-E18 restated in the K8 brands (Crocin, Cetzine, Crocen, Azithral, Pan, Glycomet, Amlong, Augmentin, Dolo). E8 and E12 changed with them.
- (3) E2 `once a day` with no time -> BLOCK (K10). E3 `twice a day` -> AMBER (K11). E5 near-miss -> BLOCK (K7). E17 no-prefix case added (K14).
- (4) Sample text added: three live items (one OK, one AMBER confusable, one BLOCK near-miss) plus one cancelled.
- (5) MUST and LATER marked per the over-scope list; E11, O3 and O8 kept as MUST for the product success metrics (noted above).
- Also: L13 counts cancelled cards (K2); lock timer counts only while visible (K3); O3 and speech checks follow K18/K19; O4 and R-rows follow K24.
