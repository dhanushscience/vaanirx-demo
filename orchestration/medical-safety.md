# Medical safety: can this harm a patient?

Yes, if the rule-based extractor guesses, drops or mis-binds text and the doctor approves it.
Status: `public/` is empty at time of writing. Controls below are **requirements; none is verified**.

## Card states

- **OK**: all fields heard clearly.
- **AMBER**: unsure but complete. Doctor must open it (counts toward the lock).
- **BLOCK**: missing, conflicting, unknown, near-miss or unsupported. Opening is not enough: doctor
  must type/pick the value, confirm it, or remove the card. Approve stays disabled while any BLOCK remains.
- **CANCELLED**: struck out, never printed or reminded unless the doctor taps Restore (restored = BLOCK).
- Every amber/block card shows the reason and the exact source line. Fields are editable.

## Demo medicine list (K8, K9)

Ten brands, in memory only. Strength is the list value. Looks are illustrative only, not checked
against real packs. Each look is distinct in English and Hindi. No generic aliases: "Paracetamol"
is unknown (BLOCK), never silently swapped for a brand.

| Brand | Strength | Look (en) | Look (hi) | Confusable |
| --- | --- | --- | --- | --- |
| Dolo | 650 mg | white, long, scored | सफ़ेद, लंबी, बीच में लकीर | - |
| Crocin | 500 mg | medium white, round | मध्यम सफ़ेद, गोल | - |
| Azithral | 500 mg | white, oval | सफ़ेद, अंडाकार | - |
| Pan | 40 mg | yellow, oval | पीली, अंडाकार | - |
| Cetzine | 10 mg | small white, round | छोटी सफ़ेद, गोल | Cetanil |
| Cetanil | 10 mg | small pink, round | छोटी गुलाबी, गोल | Cetzine |
| Glycomet | 500 mg | large white, round | बड़ी सफ़ेद, गोल | - |
| Amlong | 5 mg | small white, flat | छोटी सफ़ेद, चपटी | - |
| Telma | 40 mg | green, round | हरी, गोल | - |
| Augmentin | 625 mg | large brown, oblong | बड़ी भूरी, लंबी | - |

Cetanil replaces Shelcal (K8). Cetzine and Cetanil are the demo pair: always AMBER, both names shown.

## Hazards and controls, demo MUST (H1-H16, all run in test.js)

| ID | Hazard | Sev | Control in the build | Test: input -> expected |
| --- | --- | --- | --- | --- |
| H1 | Cancelled or negated medicine printed | High | Cues `stop, cancel, don't, do not, not, no need, avoid, allergic, band karo, mat lo, nahi` in the medicine's sentence, or "no, not that one" right after it -> CANCELLED. Doubt goes to cancelled/amber, never OK. Doctor taps "Confirm removal" or Restore | `Doctor: Dolo 650 1-0-1 5 days. No, not that one.` -> Dolo struck out, absent from print and phone |
| H2 | Near-miss name silently corrected | High | Only an exact name is OK. Edit distance 1-2 -> BLOCK, shows heard word and candidate; doctor picks or types. Strip punctuation/case only | `Crocen 500 1-0-1 5 days` -> BLOCK "heard Crocen, did you mean Crocin 500 mg?" |
| H3 | Look-alike / sound-alike pair or variant suffix (`-H`, `-AM`, `-M`, `Plus`, `D`) | High | Listed `confusable` pair -> always AMBER, both names shown, even on exact match. Unlisted suffix after a known name -> BLOCK, never dropped | `Cetzine 0-0-1 3 days` -> AMBER with Cetzine and Cetanil shown; `Telma H` -> BLOCK |
| H4 | Unknown medicine silently dropped or approved (C6) | High | `tab/tablet/cap/syrup/inj X`, or a dose pattern with no listed medicine in the sentence -> unknown BLOCK card. Zero medicines -> cannot approve. Review lists any doctor line with numbers that fed no card | `Tab Zorvex 1-0-1 5 days` -> BLOCK card "Zorvex" |
| H5 | Wrong strength or unit (250 vs 500, mg vs ml) | High | Spoken strength is kept as heard; differs from list -> BLOCK. Not spoken -> list value, AMBER "from clinic list". Strength shown large | `Dolo 500` with list 650 -> BLOCK showing 500 and 650 |
| H6 | Missing dose, frequency or duration filled by default | High | No defaults: field shows "Not stated" -> BLOCK. Follow-up phrases (`come after 5 days`, `review in`) are not durations | `Dolo 650 after food. Come back after 5 days.` -> dose and duration Not stated, BLOCK |
| H7 | Numbers misread or conflicting (1-0-1 vs 1-1-1, repeats) | High | Accept `1-0-1`, spaced and number words. Two different frequency/duration/strength values for one medicine, or a correction ("sorry", "instead", "make it") -> BLOCK. Unsupported forms: see the regex below | `1-0-1 ... sorry, 1-1-1` -> BLOCK |
| H8 | Dose bound to the wrong medicine | High | A medicine's text runs from its name to the next medicine name or sentence end. No borrowing across that boundary. Decimals do not end sentences | `Dolo 650 and Cetzine 0-0-1 3 days` -> Dolo has no frequency (BLOCK) |
| H9 | Patient's words become the prescription | High | `Patient:` lines (and unprefixed lines that continue them) never create or change an item. No speaker prefixes at all (Wispr) -> every card AMBER "speaker unknown" (K14) | `Patient: I take Crocin 1-1-1.` -> no card; a Patient line cannot change Doctor's 1-0-1 |
| H10 | Schedule, print, translation or speech disagrees with the spoken timing | High | One slot mapping, one source object for card, both print pages and speech. 1-0-0 morning; 0-1-0 afternoon; 0-0-1 night; 1-0-1 morning+night; 1-1-1 all three. `twice a day` = [1,0,1], AMBER (K11). `once a day` with no time -> BLOCK; `morning` 1-0-0, `at night` 0-0-1 (K10). Digit = tablet count (2-0-2 says "two") | `1-0-1` -> exactly 2 reminders (morning, night), सुबह and रात on back, no दोपहर |
| H11 | Wrong or invented food timing | High | `before food/khane se pehle`, `after food/khane ke baad`. None heard -> "Not stated" (AMBER), omitted on print and speech (K12). Both -> BLOCK. Negated ("not after food") -> BLOCK | `Dolo 650 1-0-1 5 days` -> no "after food" anywhere |
| H12 | SOS / "if fever" medicine turned into a fixed schedule | High | `SOS, if needed, when required, if fever/pain` -> BLOCK, as-needed not supported; doctor sets schedule or removes. No reminder is auto-made | `Dolo 650 if fever` -> BLOCK, no reminder |
| H13 | Unapproved or stale content reaches print/patient (C1, C2) | High | Print and phone are empty until approval; browser print before approval shows "NOT APPROVED" only. Full reset (approval, print, phone, timer, opened marks) on: any transcript keystroke, re-Extract, patient switch, or any change after approval. A draft card edit keeps the timer and other cards' opened marks; the edited card must be confirmed again (K4) | Approve, type one character -> print and phone blank, lock restarts. Edit one draft card -> timer keeps running, other cards keep their opened marks |
| H14 | Patient takes wrong tablet from colour description | High | Speak and print name + strength + count + look; the 10 looks are distinct (K9); show "check the name on the strip" | "What do I take now?" speech contains the medicine name and strength, not only "white tablet" |
| H15 | Assistant advises or repeats beyond the approved record (C13) | High | Phone reads only approved, live items; no dose-change input. Next slot is computed by clock from approved items and named as "next dose at HH:MM"; no date is computed or stored, state dies on reload (K19). Never "take now". "Call me" labelled simulated | Open at night with only a morning medicine -> "next dose at 08:00", never "take now" |
| H16 | Doctor approves without reading | High | Lock `max(20, 5 x items)` seconds, counted only while review is visible and page not hidden (K3); AND all amber opened AND zero BLOCK AND cancelled resolved | At 20 s with one unopened amber -> disabled |

### One regex for unsupported forms (BLOCK, `slots: null`)
Fractions and "half", 4-part (`1-1-1-1`), `0-0-0`, weekly, alternate day, "every N hours", SOS, "if
needed", "when required", "if fever/pain". One pattern, no partial parsing, never truncated to a
match. Each gives a BLOCK "unsupported, doctor sets or removes".

### Other MUST-adjacent (kept from the first pass)
| ID | Hazard | Sev | Control | Test |
| --- | --- | --- | --- | --- |
| M2 | Number words / "days" variants (`paanch din`, weeks) missed | Med | Unparsed duration is "Not stated" (H6 catches it); weeks are unsupported (BLOCK) | `one week` -> BLOCK |
| M3 | No Hindi voice, or free advice mistranslated | Med | Text always visible; if no voice, say so on screen. Back page uses templates only; untemplated advice stays English, marked | Disable voice -> visible message |

## Review screen order and doctor time

BLOCK cards first, then AMBER, cancelled, OK. Button text states why it is disabled
("2 to fix, 1 to open, 8 s"). The sample consultation (quality.md) gives 4 items: one OK, one
AMBER (Cetzine, confusable), one BLOCK (near-miss Crocen), one cancelled (Azithral). Shows every control.

## Smallest build route

- One pure `extract(text)` returning `{items, unparsed}`; one `schedule(item)` used by card, print,
  phone and speech.
- `test.js` runs the H1-H16 inputs with `node:assert`. No in-app self-check or banner.
- Whitelist parsing: any leftover frequency-like or number text in a medicine's span -> AMBER at least.

## LATER (full build)

- Pharmacist-reviewed LASA list and phonetic matching; real speaker separation; per-language negation.
- Regional templates checked by a native-speaking clinician; allergy record shown (display only).
- Fractions, liquids, weekly, tapering and as-needed schedules (the regex stays BLOCK until then);
  audit log of every doctor edit.

## Residual risk (accepted for the demo, say so in README)

Keyword rules cannot understand free speech: an unusual cancellation, a medicine named without
"tab" or a dose, or an unlisted cue word can still be missed. Mitigation is only doctor review with
source lines visible. Sample data only; not for patient use.

## Verdict

PASS on design: every High hazard (H1-H16) has a control and a test. **Build pass is open** until each
test above is run against `public/`.

## Rework round 1
- (1) Split: H1-H16 are the demo MUST; unsupported forms (fractions, 4-part, weekly, alternate day, SOS
  and others) are one BLOCK regex. Removed `selfCheck()` (now `test.js` only) and M1.
- (2) Ten-brand list with Cetanil (replaces Shelcal, `confusable` with Cetzine) and distinct en/hi looks: new table (K8, K9).
- (3) H13 changed: draft card edits keep timer and other cards' opened marks; full reset only on
  transcript keystroke, re-Extract, patient switch or change after approval (K4).
- (4) H15 end-date rule replaced by session-only "next dose at HH:MM" by clock, no dates stored (K19).
- Also aligned to decisions: near-miss BLOCK (K7), once/twice a day rules (K10, K11), food not heard
  amber (K12), no-prefix amber (K14), lock timer counts only while visible (K3).
