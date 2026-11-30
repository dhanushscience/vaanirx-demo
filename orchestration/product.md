# Product agent: demo scope, flow, viability

Date: 30 Nov 2026. Input: `orchestration/orchestrator.md`, `VaaniRx.md` (Sections 2, 4, 8, 9, 11, 12).

## Verdict

**Viable as a demo today; the business case is unproven.** The demo fits the ~90-minute build
window only if the scope below is held. The main product risk is doctor adoption, which a demo
cannot test. Pricing is a hypothesis to test with clinics, not a finding.

## Scope cut

### MUST (demo today, real behaviour)
- Five screens on one page, steps across the top, sample data only.
- Text box that accepts typing, paste or Wispr Flow dictation, plus **Load sample consultation**.
- Rule-based extraction: the 10 demo medicines in medical-safety.md; patterns for `1-0-1`,
  `twice a day`, `after food`, `before food`, `khane ke baad`, `N days`. A near-miss name is
  **BLOCK**, showing the heard word and the candidate (K7).
- Review: medicine cards. Amber for unsure, BLOCK for missing or unknown, cancelled struck out.
  20 s minimum lock (more for more items). Approve enables only when every amber card is opened,
  no BLOCK remains and cancelled items are resolved (K6).
- Cancelled medicine ("no, not that one"): struck out, absent from print, back page and reminders
  until the doctor restores it. Restored means BLOCK (K15).
- Printout: two sides, English front, one Hindi (Devanagari) back page from templates (K1), print CSS.
- Patient phone: three buttons. "What do I take now?" speaks the next dose by clock from approved
  items, as "next dose at ...", never "take now" (K19).
- Badge "LLM: key not set" so nobody thinks a model is running.

### MUST, labelled SIMULATED on screen
- OTP shown as verified (C14), doctor-side (K17). Biometric approval is an animation (C3).
  Call me is a stub: a text line says no call is made.

### LATER (full build; say so in the video and README)
- Real OTP/SMS, phone line and calls, camera strip check (C12), booking, camera.
- Glossary saving and learning (C5). Spec Section 8 says "Not stored".
- Dated schedules and end-date tracking. Demo state dies on reload, so no dates are kept.
- Second language, translation models, database, accounts, consent capture, data deletion.
- WebAuthn, audit log. Dose-change refusal by voice (C13) beyond the fixed "ask your doctor" line.

### Conflict resolved
- Video script (spec Section 12, 1:40 to 2:15) says the correction "is saved to his glossary".
  Per K22 the script says: "in the full build, this correction is saved." Deck slide 5 says the same.
- Back-page language is **Hindi** (K1); Kannada is not built. Spec `khane ke baad` pattern is kept.

## Five-screen user flow

| # | Screen | Who acts | Actions (patient screen max 3) | Done when |
| --- | --- | --- | --- | --- |
| 1 | Patient (doctor-side) | Doctor | Pick demo patient (English); OTP "verified (simulated)" | Patient name and phone set |
| 2 | Consultation | Doctor | Dictate or type into the box; Load sample; Extract | Draft medicine list produced |
| 3 | Review | Doctor | Per card: open amber, type or confirm BLOCK, remove, restore; Approve | Fingerprint animation, then Printout unlocks |
| 4 | Printout | Doctor, pharmacy, patient | Print; view front (English Rx) and back (Hindi summary) | Print preview shown |
| 5 | Patient phone | Patient | What do I take now? / My reminders / Call me (stub) | Next dose read aloud, reminders listed |

Rules: Printout and Patient screens show nothing until Approve has run (C1). Unsure items cannot be
approved without the amber card being opened (C2, C6). BLOCK items cannot be approved at all (K6).

## Scope to need map (pass condition)

| Scope item | User need it serves | Constraint | Status |
| --- | --- | --- | --- |
| Patient pick, OTP shown verified | Right record, no mix-up (doctor picks) | C14, K17 | MUST, simulated |
| Text box, Load sample, dictation | Doctor does not type the visit; judges can run it without Wispr | C10 | MUST |
| Medicine extraction (10 items, patterns) | Doctor gets a draft, not a blank page | C7 | MUST |
| Near-miss BLOCK with heard word and candidate | Look-alike names are caught before print | C6, C7, K7 | MUST |
| Amber opened, BLOCK fixed, before Approve | Doctor must actually read flagged items | C2, C6, K6 | MUST |
| 20 s minimum lock, scales with items | Doctor cannot sign in a reflex tap | C2, C4 | MUST |
| Cancelled medicine struck out, restore | Stopped medicine is never printed | C6, K15 | MUST |
| Fingerprint animation (simulated) | Doctor signs; shows the approval step | C1, C3 | MUST, simulated |
| Short review (cards only) | Doctor time is kept short | C4 | MUST |
| English front, Hindi back | Pharmacy reads English; patient reads own language | C8, C11, K1 | MUST |
| Browser print with print CSS | Doctor gets a paper copy for the patient | C8 | MUST |
| Three-button patient screen | Patient without reading skill can operate it | C9 | MUST |
| "What do I take now?" spoken, next slot | Patient hears the next dose, never a wrong "now" | C9, K19 | MUST |
| Reminders list from approved items | Patient knows when each medicine is due | C9 | MUST |
| Call me (stub) | Patient without a smartphone can still reach the clinic | C10 | MUST, stub |
| "LLM: key not set" badge | Judges and clinic staff know no model runs | Keys rule (brief 3) | MUST |
| Glossary saving | Doctor's corrections improve next visit | C5 | LATER |
| Booking, phone line, camera | Feature-phone and remote patients | C10, C12 | LATER |
| Dose-change refusal by voice | Patient is not given advice the doctor did not approve | C13 | LATER (spec red-team case) |

Weakest links: the LLM badge (judge trust, not a patient need) and the Call me stub.

## Pricing idea (hypothesis, not tested)

- Patients: free, always. Doctors recommend what costs them nothing.
- Clinics pay: option A, flat monthly fee per doctor; option B, small charge per prescription.
  Offer a free first month and a referral month free (spec Section 11).
- Guess to test, not market data: a per-doctor monthly fee in the low thousands of rupees, or a
  few rupees per approved prescription. Validate with 5 to 10 clinic interviews before use.
- Hard rule from spec Section 10: price must be at least 3 times the cloud AI cost per
  consultation. The rule parser is the cost fallback. Cost data does not exist yet: measure it in
  pilot.

## Success metrics

### Demo (for today)
- `docker compose up` on a fresh clone serves the demo on port 3000 with no `.env`.
- Approve stays disabled until: 20 s elapsed AND every amber card opened AND zero BLOCK. Test each side.
- Sample consultation extracts exactly the expected list (quality.md sample), one scripted check.
- Video is 3 minutes or less and states each LATER item and each SIMULATED item.
- 300 or more lines of own code (orchestrator rule).

### Pilot (from spec Section 10, starting goals, not measured)
- Wrong item reaching print: 0 (every case reviewed).
- Extraction accuracy (items not edited / all items): 90% or more after 2 weeks.
- Doctor time per prescription: tracked from week 1.
- Clinics still using it at 30 days: 70% or more.

## Open items for the orchestrator
1. Done: back page is Hindi (K1). Recorded in DECISIONS.md by the orchestrator.
2. Done: glossary line changed per K22.
3. Confirm the PLFS English-reading figure or drop it from the deck (spec Section 11 note).

## Rework round 1
- (1) Back page Hindi, not Kannada (K1): Scope MUST, conflict note, flow row 4, open item 1.
- (2) Cancelled handling moved from LATER to MUST (K15): MUST bullet and map row.
- (3) "What do I take now?" speaks the next slot by clock, never "take now" (K19): MUST, map, flow row 5.
- (4) Near-miss is BLOCK, not amber (K7): MUST bullet, flow row 3, map row, success metric.
