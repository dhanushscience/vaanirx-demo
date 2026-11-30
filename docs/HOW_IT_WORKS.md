# How VaaniRx works

**Your words become the prescription. You only check and sign.**

This describes the demo in this repository. It uses sample data only and is not for patient use.
Run it with `docker compose up`, then open http://localhost:3000.

## 1. Speak

The doctor talks the way they normally do, in English, Kannada, Hindi or a mix. Wispr Flow types it
into the consultation box. A read-aloud script is shown above the box, so anyone can try it, and
"Heard so far" previews the medicines as the text arrives.

> Dolo 650 mg after breakfast and after dinner for five days.

<img src="img/consultation.png" alt="Consultation screen with the read-aloud script" width="320">

Sample consultations can be viewed line by line in all three languages. Free speech is not machine
translated: only recognised medicine instructions are rebuilt in the chosen language.

## 2. Check

Rules in the browser turn the speech into medicine cards with morning, afternoon, evening and night.
The rule is **block rather than guess**.

| Card | Meaning | Doctor's action |
| --- | --- | --- |
| Green | Read cleanly | Nothing required |
| Amber | Look-alike name or something to check | Open it |
| Red | Name not exact, or an instruction the rules cannot read | Correct and confirm |
| Grey, struck through | Cancelled by the doctor | Confirm removal or restore |

<img src="img/review.png" alt="Review screen with blocked, amber, cancelled and clean cards" width="320">

## 3. Approve

Approve stays locked for at least 20 seconds and until every flagged card is dealt with. Any later
change removes the approval. The fingerprint step is **simulated**.

## 4. Print

Page 1 is an English prescription for the pharmacy. Page 2 is a picture sheet for the patient, in
Kannada, Hindi or English: tablet shape, sun and moon times, food and number of days.

<img src="img/patient-sheet.png" alt="Picture medicine sheet in Kannada" width="420">

## 5. Hear and remember

The patient phone has three picture buttons: medicine, time and phone (the call is simulated).
A demo clock lets you jump to a medicine time; a reminder opens and speaks, with an English option.
Docker includes offline voices for the three languages.

<img src="img/phone.png" alt="Patient phone with three picture buttons" width="260">
<img src="img/popup.png" alt="Medicine reminder popup in Kannada" width="260">

## Under the hood

| Part | What it is |
| --- | --- |
| `public/` | The whole demo: plain HTML, CSS and JavaScript, no framework |
| `public/app.js` | Medicine list, extraction rules, review lock, printout, reminders, speech |
| `tts/` | Local text-to-speech service (voices are licensed for non-commercial use only) |
| `nginx.conf` | Serves the page and forwards `/tts` to the voice service |
| `test.js` | `node test.js` checks extraction, blocking, lock and reminder logic |
| `orchestration/` | Briefs, findings, critic scores and decisions from the agent run |

## Not in the demo

Real OTP and SMS, phone calls, real fingerprint or Face ID, camera tablet check, accounts, database,
glossary learning, pharmacy QR code and server-side enforcement of the review lock. See
[REQUIREMENTS.md](../REQUIREMENTS.md).

## Known limits

Extraction relies on word lists. It blocks many harmless phrases, and an unusually worded change or
cancellation can still be missed. Kannada and Hindi wording and pronunciation have not been checked
by a native speaker.
