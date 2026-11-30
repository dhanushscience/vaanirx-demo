# VaaniRx — Build Document: Voice-First Consultation Assistant for Indian Clinics

Nov 30, 2026 · @DHANUSH SCIENCE

## Summary

VaaniRx listens to a consultation in a small Indian clinic and drafts a prescription the doctor must read before approving it with a fingerprint or Face ID. After approval, it prints the prescription and reminds the patient by voice, in their own language, about when to take each medicine.

The doctor holds the device, so a patient without a smartphone is still covered. A patient with a smartphone gets a voice-first app with two or three buttons. A patient with a basic feature phone gets a phone line.

**What the hackathon demo shows:** a clickable, front-end-only walkthrough of the full loop, using sample data and no API keys. Wispr Flow types the consultation into the page, simple rules pull out the medicines, and the doctor reviews and approves. The page then shows the printout and the patient's reminders. It is a demo for showing how the product works, not the product. Sections 3 to 7 describe the real application, and Section 8 lists which step is real and which is simulated.

**Deadline:** submission closes 30 Nov 2026, 11:59 pm IST. Section 8 lists what to build first, so that a working build exists early and later work only adds to it.

## Problem and who it is for

Patients leave a consultation with a printed English list of medicine names they often cannot read, and with no record of what the doctor said. So they identify tablets by colour and shape, forget whether a dose is before or after food, and start over when they see a new doctor.

**Why prescriptions went digital, and what is still missing.** Typed prescriptions fixed the handwriting problem for pharmacies. They did not fix the patient's side: the conversation itself, including dose timing, exercise and diet advice, is lost the moment the patient walks out.

**Who has the problem**

| User | What they need | Where they use VaaniRx |
| --- | --- | --- |
| Doctor at a small independent clinic (about 20 to 60 consultations a day) | A prescription written for them, which they only check and approve | Doctor app on a phone or tablet on the desk |
| Elderly patient, literate or not | To be told, in their language, what to take and when | Patient app (2 to 3 buttons) or phone call |
| Patient with limited reading ability or a regional language only | Voice in their own dialect, no English | Patient app or phone call |
| Patient with a feature phone, or unfamiliar with smartphones | No app at all | Phone line plus SMS |
| Pharmacy counter | A clear English prescription | Printed front page, or the patient's phone screen |

**The numbers, and how far each one can be trusted**

- Medical errors: studies widely cite an estimate of [5.2 million medical errors a year in India](https://pmc.ncbi.nlm.nih.gov/articles/PMC7584841). This figure covers all medical errors, not only medication errors, and comes from hospital research.
- Medication errors in hospitals: a 2026 systematic review found [a typical error rate of 34.11%](https://www.business-standard.com/health/one-in-three-patients-risk-medication-errors-india-hospitals-study-126032300766_1.html) across Indian hospital settings.
- Literacy: PLFS 2025 puts literacy (age 7 and above) at 81.1% overall, 77.4% in rural areas and 70.3% among rural women. Being literate in a regional language does not mean being able to read an English drug name.
- English reading: PLFS reports literacy but, as far as checked, no English-reading figure. Before the deck uses "only 15% to 20% can read English", find the exact PLFS table; otherwise say "most literate Indians read in their own language, not English".

**A correction to the impact maths.** The brainstorm takes 10% of 5.2 million as "0.51 million people saved". In the deck, say "up to about 0.5 million error-linked injuries a year in reach" instead. The base is all medical errors, and many happen inside hospitals, which this product does not touch.

## The real application: three surfaces, one loop

The doctor's device is the centre: it works even when the patient has no phone, and every other surface reads from the record it creates.

| Surface | Who | Main jobs |
| --- | --- | --- |
| Doctor app (phone, tablet or desk device) | Doctor | Identify patient by spoken phone number + OTP, record and transcribe, show a short draft, time-locked review, biometric approval, print, patient history by voice |
| Patient app (Android-first, 2 to 3 buttons) | Patient or family member | Voice onboarding in their language, reminders, "what do I take now?", camera check of a tablet strip, booking |
| Phone line (IVR or voice agent) | Patient with a feature phone | Booking, "what do I take now?", reminders as calls, describing a tablet by colour and shape when there is no camera |

**The loop**

1. **Book.** The patient says, in their language, that they want to see the doctor. The agent confirms the slot by voice and SMS.
2. **Identify.** At the clinic, the patient says their phone number. An OTP is sent and the patient reads it aloud; the app links the visit to that patient ID. The doctor sees a short summary of past visits.
3. **Capture.** The consultation is recorded and transcribed with timestamps, with doctor and patient lines kept apart. Code-mixed speech (for example Kannada and English together) is expected.
4. **Extract.** The system pulls out each medicine (name, strength, dose, frequency, timing against food, duration), plus tests, exercise, diet and follow-up date. Anything below the confidence threshold is flagged.
5. **Review and approve.** The doctor sees the draft prescription and the few transcript lines that support each item. The approve button stays locked for a minimum review time, then the doctor signs with fingerprint or Face ID.
6. **Print and share.** The front of the sheet is the prescription in English, for the pharmacy. The back is the plain-language summary of the conversation in the patient's language. The same record is available by patient ID or on the patient's phone.
7. **Remind and answer.** Reminders go out as app notifications, voice calls or SMS. The patient can ask "which tablet now?" at any time. If a reminder is not acknowledged, the phone line calls.
8. **Learn.** When the doctor corrects a medicine name, it goes into that doctor's own glossary, so the next consultation gets it right.

**Scope boundary.** VaaniRx records and explains the doctor's decisions. It never suggests a diagnosis or a medicine, and it never changes a dose by itself.

## Constraints that every build must keep

These come straight from the brainstorm. Every agent in Section 5 checks its work against this list, and the critic fails any output that breaks one.

| # | Constraint | How it shows up in the product |
| --- | --- | --- |
| C1 | The doctor is the final authority; AI output is never trusted 100% | Nothing prints or reaches the patient until the doctor approves it |
| C2 | Forced review before sign-off | Approve button locked for a minimum time (prototype: 20 seconds, scaled by number of items; brainstorm suggested about 30) and until every flagged item is opened |
| C3 | Biometric confirmation | Fingerprint or Face ID through the device's own biometric prompt (WebAuthn); PIN only as a logged fallback |
| C4 | Doctor review must be short | Draft shows only the prescription and the transcript lines behind each item, not the whole transcript |
| C5 | Per-doctor medicine glossary | Recognition is biased to the few hundred to few thousand medicines this doctor uses; corrections are saved to it |
| C6 | Unknown new medicine | Shown as unconfirmed, highlighted, and cannot be approved until the doctor types or confirms it |
| C7 | Ask, do not guess | Low-confidence words get a check question ("Did you say this?") in the speaker's language |
| C8 | Two audiences on one sheet | Front: English prescription for the pharmacy. Back: conversation summary in the patient's language |
| C9 | Voice first, minimal UI | Patient app has at most 3 buttons per screen; onboarding, OTP and language detection all by voice |
| C10 | Works without a smartphone | Doctor holds the device; phone line and SMS for feature phones |
| C11 | Regional language and dialect | Language detected from the first sentences; replies in the same language; shapes described with familiar objects ("like a small dosa"), not "oval" |
| C12 | Medicine check by camera or by description | App: camera reads the strip and matches it to this patient's prescription only. Phone: asks for the letters on the strip, then colour and shape |
| C13 | Not a doctor replacement | No diagnosis, no medicine suggestions, no dose changes |
| C14 | Linked by phone number or patient ID | OTP spoken aloud by the patient; ABHA ID (India's health account ID) as a later option |

## Agent orchestration

One orchestrator (the "engineering lead") runs six specialist agents in parallel, sends their outputs to a critic, loops failures back through a fixer, and only then lets a writer produce the build spec that the implementation agent follows. This is the method for building VaaniRx; it is a development workflow, not part of the product patients use.

&#91;embedded content: agent orchestration · 6 parallel agents, critic gate, rework loop\]

Work that fails the critic loops back through the fixer to the agent that owns it; only passed work becomes the build spec.

**Agents and what each must return**

| Agent | Question it answers | Output (written to `/orchestration/<agent>.md`) | Passes when |
| --- | --- | --- | --- |
| Orchestrator | What is the problem, and who does what? | Shared brief: problem, constraints C1 to C14, scope, deadline | Every agent got the same brief |
| Product | What is in scope, what is the flow, is it viable? | Scope cut, user flows, pricing idea, success metrics | Every scope item maps to a user need |
| Medical safety | Can this harm a patient? | Hazard list with severity and the control for each | Every high-severity hazard has a control in the build |
| UX | Can a non-reader finish each task? | Screens with at most 3 actions, voice scripts per language, onboarding flow | Each patient task done by voice alone |
| Security | Is health data safe and lawful? | Data map, consent text, access rules, retention | Matches DPDP Act and Rules; no secrets in code |
| Quality and red team | How does it fail? | Failure and attack cases, each with an expected behaviour and a test | Each case has a test or an accepted risk |
| Software architecture | How is it built? | Components, data model, interfaces, provider fallbacks | Runs with no keys; every provider can be swapped |
| Critic (review, validation, conflict resolution) | Are outputs correct, consistent and within constraints? | Score per agent (0 to 5 on correctness, safety, feasibility, constraint fit) plus a conflict list | All scores 4 or more and no open conflicts |
| Fixer | How is each flagged issue resolved? | A rework request back to the owning agent | The owning agent's revised output passes the critic |
| Spec writer | What exactly gets built? | `BUILD_SPEC.md`: ordered tasks with acceptance tests | Every task traces to a scope item and a constraint |
| Implementation | Build it, and record progress | Code plus `PROGRESS.md` (task, status, test result) | Tests pass; Docker starts the app |

**Conflict rules the critic applies, in order**

1. Patient safety wins over speed and convenience.
2. Doctor time wins over completeness: the review screen stays short.
3. The prototype must start without keys, so no design may require a paid service to boot.
4. When agents still disagree, the orchestrator decides and records why in `DECISIONS.md`.

**Loop limit.** The fixer runs at most 3 rounds per issue. After that the issue goes to the orchestrator as an open decision, so the loop cannot run forever.

**How to run it.** Any agent framework works. The simplest is one Claude Code session as the orchestrator that starts subagents with the briefs above, writes each result to the `/orchestration` folder, and keeps those files in the repo. Judges can then see the method, not just hear about it.

## First-round findings from each agent

This is the first pass of the orchestration, done for this document. The biggest risks are a wrong medicine reaching the print, and a doctor who approves without really reading. Both have controls below.

**Product**

- Prototype scope: patient identification, capture (live or simulated), extraction, time-locked review, approval, two-sided print, patient reminder view. Booking and the phone line are shown as demo screens only.
- Paying customer is the clinic, not the patient. Patient features stay free so that doctors can recommend them without hesitation.
- Positioning line: "Your words become the prescription. You only check and sign."

**Medical safety**

- Look-alike, sound-alike drug names (for example two brands one letter apart) are the top hazard. Control: glossary match plus a mandatory highlight whenever two glossary entries are close in sound.
- Numbers are the second hazard: "1-0-1" versus "1-1-1", 250 mg versus 500 mg. Control: dose and frequency are shown large, and changed values are re-read aloud on request.
- The patient side only repeats approved content. The voice assistant must answer "ask your doctor" to anything outside the approved record, such as "can I take two?".
- Reminders stop on the end date; nothing is extended without a new approval.

**UX**

- Patient home screen: one big microphone button, one "what do I take now?" button, one "call me" button.
- Every screen speaks itself on open, in the chosen language. Text is a backup, not the main channel.
- Doctor review fits one phone screen: medicine cards with a confidence colour, each tappable to hear or see the supporting transcript line.

**Security**

- Health data is personal data under India's [DPDP Act 2023 and the DPDP Rules notified on 13 to 14 November 2025](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf), which phase in over 18 months. Consent must name each data field and its purpose.
- Consent is spoken and recorded at the start of each consultation; recording does not start without it.
- Audio is deleted after the doctor approves (keep the transcript and record only). Data encrypted at rest; each clinic sees only its own patients.
- OTP is single-use and expires in 5 minutes. The pharmacy view shows the prescription only, never the conversation.

**Quality and red team**

| Case | Expected behaviour |
| --- | --- |
| Loud waiting room, overlapping speech | Lower confidence, more items flagged; never silently drop a medicine |
| Doctor says a medicine, then cancels it ("no, not that one") | Cancelled item shown struck out for the doctor to confirm removal |
| New medicine not in the glossary | Flagged unconfirmed; cannot be approved without doctor input |
| Patient reads the wrong OTP, or someone else's | Visit not linked; retry limit of 3 |
| Someone else taps approve while the doctor is away | Biometric fails; nothing prints |
| Patient asks the voice assistant for a dose change | Refuses and says to call the doctor |
| Camera shown a tablet not on this prescription | Says "this is not one of your medicines" |
| Network drops mid-consultation | Recording continues locally and uploads later |

**Software architecture**

- Every outside service sits behind an adapter with a built-in offline version, so the app starts with no keys (details in Section 7).
- The per-doctor glossary is the key asset. It is applied in two places: as hint words for speech recognition, and as fuzzy matching after transcription.

**Conflicts the critic resolved**

| Conflict | Decision |
| --- | --- |
| UX wants the fastest sign-off; safety wants a long lock | Lock scales with item count (minimum 20 s) and also needs each flagged item opened. A short prescription is fast; a risky one is not. |
| Product wants pharmacies to fetch by patient ID; security says that leaks data | Pharmacy sees only the prescription, through a QR code on the printout that expires after 7 days |
| Architecture wants cloud speech models; the rule says no keys | Browser speech recognition plus a scripted demo when no key is set; cloud models when keys are added |

## Real application architecture (full build, after the hackathon)

The full application is one Node.js service that serves the web app and the API, with SQLite for storage. Each AI step goes through an adapter that uses a cloud provider when a key is set and a built-in offline version when it is not.

&#91;embedded content: prototype architecture · 4 clients, 1 service, optional cloud\]

All four clients talk to one service; the review lock sits between extraction and printing, and cloud AI is reached only through the adapters.

**Pipeline for one consultation**

1. Audio comes from the browser microphone. Recognition is done by the browser's speech engine, with language set from the patient profile (for example `kn-IN`, `hi-IN`, `te-IN`, `en-IN`).
2. Each segment is saved with a timestamp and a speaker label. The doctor taps a toggle or the system alternates turns; real voice separation is a cloud-mode feature.
3. The extractor turns the transcript into a structured prescription: medicine, strength, dose, frequency, food timing, duration, plus advice, tests and follow-up.
4. Glossary matching corrects medicine names against this doctor's list using sound-alike and spelling distance, and gives each item a confidence score.
5. The review service enforces the time lock and the "open every flagged item" rule, then accepts a WebAuthn biometric signature.
6. The renderer makes a two-page printable sheet (English front, patient-language back) and a QR code for the pharmacy.
7. The scheduler creates reminders from frequency and duration; the patient view reads them aloud.

**Adapters and offline fallbacks**

| Step | With a key (cloud) | Without a key (default, always works) |
| --- | --- | --- |
| Speech to text | Indian-language speech service (for example Sarvam AI or the government's Bhashini platform), or Whisper | Browser Web Speech API, plus a "play sample consultation" button with a scripted transcript |
| Extraction | An LLM (Claude, Gemini or OpenAI) returning JSON that must pass a schema check | Rule-based parser: medicine glossary, number words, frequency patterns (1-0-1, "twice a day", "after food", "oota aada mele") |
| Translation for the back page | LLM or Indian translation service | Pre-written templates per language for each instruction type |
| Text to speech | Indian-language TTS service | Browser speechSynthesis |
| Medicine photo check | Vision model or on-device OCR | Manual pick from this patient's medicine list, shown with colour and shape words |
| Phone line | Exotel or Twilio voice | Simulated phone screen in the app |
| Biometric | WebAuthn platform authenticator | Same, with a 4-digit PIN fallback that is logged |

If a cloud key is present but the call fails or times out, the adapter falls back to the offline version and marks every item as low confidence. A provider outage therefore slows the doctor down but never blocks a consultation.

**Data model (SQLite)**

| Table | Key fields |
| --- | --- |
| `doctors` | id, name, clinic, registration no., language, webauthn credential |
| `glossary` | doctor\_id, brand name, generic name, strength, aliases, times used |
| `patients` | id, phone (hashed lookup), name, language, consent date |
| `consultations` | id, doctor\_id, patient\_id, started\_at, status (recording, draft, approved), approved\_at, lock\_seconds\_spent |
| `segments` | consultation\_id, t\_start, speaker, text, language, confidence |
| `rx_items` | consultation\_id, medicine, strength, dose, frequency, food timing, duration, confidence, flagged, doctor\_edited |
| `advice` | consultation\_id, kind (exercise, diet, test, follow-up), text |
| `reminders` | patient\_id, rx\_item\_id, time, status (due, taken, missed) |
| `audit_log` | who, action, consultation\_id, time |

## Demo build plan (what to build tonight)

Build a clickable demo, not an application: one static web page that shows the whole loop with sample data. There is no backend, no database, no speech pipeline and no login. Wispr Flow does the listening; the page only turns its text into a prescription the doctor can check, then shows the printout and the patient's reminders.

**Real application versus the demo.** Sections 3 to 7 describe how the real VaaniRx will work. The demo only shows the same steps on screen so viewers understand the flow. Say this clearly in the video and the README.

| Step | How the real application works | What the demo does instead |
| --- | --- | --- |
| 1. Book | Patient books by voice in their language, in the app or by phone call; confirmation by voice and SMS | Not shown, or one static screen |
| 2. Identify patient | Patient says their phone number; a real OTP is sent and read aloud; visit linked to patient ID; doctor sees past-visit summary | Pick a pre-filled demo patient; OTP shown as verified |
| 3. Capture | Device records the whole consultation; Indian-language speech recognition with timestamps and doctor/patient separation | Wispr Flow types the speech into a text box, or a sample is loaded |
| 4. Extract | LLM plus per-doctor glossary pulls out medicines, doses, timing, duration, advice, tests; confidence per item; check questions for unclear words | About 10 demo medicines and simple rules in the browser |
| 5. Review and approve | Time lock, every flagged item must be opened, real fingerprint or Face ID (WebAuthn), audit log | Same lock and flags; approval is a fingerprint animation |
| 6. Learn | Doctor's corrections saved to their glossary for next time | Not stored |
| 7. Print and share | Two-sided sheet, pharmacy QR that expires, record saved by patient ID | Two-sided print preview from templates |
| 8. Remind | Scheduled app notifications, voice calls and SMS in the patient's language; missed dose triggers a call | Phone-shaped screen listing reminders |
| 9. Ask | "What do I take now?" by app or phone; camera checks a tablet strip against this patient's prescription | Button reads the next dose aloud with the browser voice |
| 10. Data and safety | Consent recorded, encrypted storage, audio deleted after approval, DPDP compliance | No real data; everything is sample data |

**How Wispr Flow fits in.** Wispr Flow is a dictation app that types whatever you say into the text box that has focus. So the page needs only one large text box labelled "Click here, hold your Wispr Flow key and speak". You click the box, press the Wispr Flow key, talk through the consultation, and the transcript appears. Nothing has to connect to Wispr Flow, and nothing is rebuilt.

Three honest limits to plan around:

- Judges will not have Wispr Flow installed, so the same box must also accept typing, pasting, and a **Load sample consultation** button. The demo works without it.
- Wispr Flow gives plain text with no speaker labels. In the demo, the doctor speaks the instructions, or the sample text uses "Doctor:" and "Patient:" prefixes.
- Check before recording that Wispr Flow handles your chosen language mix. Hindi or Kannada mixed with English medicine names is the safest choice for the video.

**The five demo screens (one page, steps across the top)**

1. **Patient.** Pick a pre-filled demo patient (name, phone, language). The OTP is shown as already verified.
2. **Consultation.** The Wispr Flow text box plus the Load sample button. An **Extract** button sits underneath.
3. **Doctor review.** Medicine cards (name, dose, when, before or after food, how many days), with any unsure item highlighted in amber. A 20-second countdown locks the Approve button, which stays locked until each amber card is opened. Approve plays a fingerprint animation.
4. **Printout.** Front page: English prescription for the pharmacy. Back page: a short summary and the timings in the patient's language, from pre-written templates. A Print button uses the browser's print.
5. **Patient phone.** A phone-shaped frame with three big buttons: **What do I take now?**, **My reminders**, **Call me**. The first one reads the next dose aloud with the browser's own voice, for example: "Take one white tablet after lunch." The reminders are made from the approved prescription.

**What does the "extraction" (keep it small)**

- A list of about 10 demo medicines in a JavaScript array: name, strength and tablet description (colour and shape in plain words, such as "small white round, like a button").
- Simple pattern matching for dose and timing: "1-0-1", "twice a day", "after food" or "khane ke baad", "5 days". Each match gets a confidence; a medicine name that only nearly matches the list is marked unsure.
- An optional LLM is shown as a **"LLM: key not set"** badge only. Do not wire it in tonight.
- Rules can miss things in free speech. The sample consultation is written so the rules catch everything, and the doctor review screen covers the rest live.

**Files (about 400 to 600 lines of your own code)**

```
vaanirx-demo/
  docker-compose.yml
  .env.example        # placeholder only; the demo reads no variables
  README.md           # one command, what to click, where Wispr Flow fits
  public/
    index.html        # the five screens
    app.js            # medicine list, extraction rules, lock timer, reminders, speech
    styles.css        # includes print styles for the two-page sheet
  orchestration/      # agent briefs and outputs (Section 5)
```

```yaml
# docker-compose.yml: serves the static page, no build step, no keys
services:
  web:
    image: nginx:alpine
    ports:
      - "3000:80"
    volumes:
      - ./public:/usr/share/nginx/html:ro
```

**Build order (about 90 minutes)**

- [ ] 10 min: folders, compose file, a placeholder `index.html`; run `docker compose up`, open port 3000, push to a public GitHub repo
- [ ] 15 min: screens 1 and 2, with the text box and the sample consultation
- [ ] 25 min: medicine list, extraction rules, review cards, lock timer and approve animation
- [ ] 15 min: printout page with print styles
- [ ] 15 min: patient phone screen with spoken answers
- [ ] 10 min: README, copy the agent files into `orchestration/`, test from a fresh clone, push

**Leave out:** real OTP and SMS, phone calls, camera recognition, database, accounts, translation models, and support for more than one patient language. Mention each one in the video as "in the full build".

**Submission checklist**

- [ ] Repo is public
- [ ] `docker compose up` on a fresh clone shows the demo at `http://localhost:3000`, not the nginx welcome page
- [ ] Works with no `.env` and no keys
- [ ] 300+ lines of your own code
- [ ] YouTube video, public or unlisted, 3 minutes or less
- [ ] Pitch deck PDF, key points as text
- [ ] Optional live link: the `public/` folder works as is on any static host (GitHub Pages, Netlify)

**Prompt for the coding agent (low token use)**

Export this doc as Markdown, save it as VaaniRx.md in the empty project folder, then paste this prompt into Claude Code or any coding agent. It keeps the build to a few files written once, with no exploring, no frameworks and no rewrites. The agent finishes the code, the deck and the submission files; you record the video and upload it.

```
Build a DEMO only (not a real app) of VaaniRx. The attached VaaniRx.md is the spec.
Token rules:
- No framework, no npm, no backend. Plain HTML/CSS/JS, 3 files in public/.
- Write each file once, completely. Do not explore, do not refactor, do not
  explain code back to me. Reply with only file paths + one line each.
- Sample data and rules only. No speech API (Wispr Flow types into a textarea).
- Target 400-600 lines total. Stop when the checklist below passes.

Screens (one page, step tabs): 1 Patient (pick demo patient, OTP shown verified)
2 Consultation (big textarea "Click, hold Wispr Flow key, speak" + Load sample
  + Extract) 3 Review (medicine cards, amber = unsure, 20s lock, open each amber
  card, Approve = fingerprint animation) 4 Printout (front: English Rx; back:
  Hindi or Kannada summary from templates; print CSS) 5 Patient phone (3 big
  buttons; "What do I take now?" speaks via speechSynthesis).
Extraction: array of 10 medicines (name, strength, colour/shape words);
  regex for 1-0-1, twice a day, after/before food, khane ke baad, N days;
  near-miss name = unsure. Show "LLM: key not set" badge.
Also write: docker-compose.yml (nginx:alpine, 3000:80, mount ./public),
  .env.example (placeholder), README.md (one command, demo steps, note that
  real app vs demo is in the doc), deck.md (the 8 slides under "Pitch deck text").
Then: convert deck.md to deck.pdf (pandoc or md-to-pdf), git init, commit.
Checklist: docker compose up -> localhost:3000 shows the demo; no .env needed.
```

**What only you can do (about 25 minutes)**

- [ ] Create a public GitHub repo and push
- [ ] Record the 3-minute video with the script in Section 12 (screen recording plus voice; Wispr Flow live in step 2)
- [ ] Upload to YouTube as unlisted, then submit the repo link, the video link and `deck.pdf` before 11:59 pm

## Success metrics

The metric that matters most is medicine safety: how often a wrong item reaches the printout. Speed and accuracy come second. The targets below are starting goals for a pilot, not measured results.

| Metric | How it is measured | Pilot target |
| --- | --- | --- |
| Wrong item reaching print | Doctor or pharmacist reports an error after approval | 0; every case reviewed |
| Word error rate per language | Sample of transcripts checked against human transcription, per language | Tracked per language from week 1 |
| Medicine extraction accuracy | Items the doctor did not need to edit ÷ all items | 90% or more after 2 weeks of glossary learning |
| Doctor time per prescription | From "stop recording" to approval | Under 60 seconds |
| Successful print rate | Approved consultations that printed or were shared | 98% or more |
| Reminder acknowledgement | Reminders marked "taken" ÷ reminders sent | Tracked; target set after month 1 |
| Patient recall | Patient can say what each medicine is for and when to take it, asked at follow-up | Higher than a non-VaaniRx comparison group |
| Doctor retention | Clinics still using it after 30 days | 70% or more |

## Dependencies and fallbacks

No single provider can stop a consultation: each one has an offline fallback, and the per-doctor glossary plus the doctor's approval keep safety intact whichever model is used. This section answers the deck's question "what happens if they get costly or stop working".

| Depends on | Used for | If it gets costly | If it stops working |
| --- | --- | --- | --- |
| Indian-language speech recognition (cloud) | Accurate code-mixed transcripts | Switch provider through the adapter; move to an open model such as Whisper on a clinic or regional server | Browser speech plus more flagged items; the doctor edits more |
| LLM for extraction | Turning transcripts into structured prescriptions | Use a smaller model for easy cases and the rule parser first; call the LLM only on low-confidence segments | Rule-based parser plus glossary; doctor review catches the rest |
| Text to speech | Speaking reminders and answers | Pre-record common phrases per language and cache them | Device voices on the phone |
| Telephony (Exotel, Twilio or similar) | Calls and SMS for feature phones | Batch reminder calls; switch to SMS-first | SMS only; doctor's printout still works |
| Device biometrics (WebAuthn) | Approval | Free; built into phones | Logged PIN fallback |
| Hosting and storage | Records and sync | Per-clinic local mode with nightly sync | Doctor app keeps working offline and syncs later |

**Cost guardrail.** Cloud AI cost is counted per consultation, and the price to clinics must stay at least 3 times that cost. If it does not, the adapter moves more work to the rule parser and cached speech.

## Launch plan

Distribution goes through doctors: one clinic brings in hundreds of patients, and patients trust a tool their doctor hands them. Word of mouth is a result of that, not the plan.

1. **First 10 clinics (weeks 1 to 6).** Start with doctors you or your family already know, in one district and one language (for example Kannada). Set up the device in person, seed each glossary from the doctor's last 50 prescriptions, and sit in on the first day.
2. **Prove the safety story (weeks 6 to 12).** Track edits, errors caught at review, and patient recall. One page of real numbers is the sales material for the next clinics.
3. **Expand through doctor networks (months 3 to 6).** Local Indian Medical Association branches, CME events, and pharmacy distributors who already visit clinics. Offer a referral month free.
4. **Reach patients where they already listen.** Short voice and video messages in the local language, posters in the clinic waiting area with the phone number, and health workers (ASHA workers) showing the phone line in villages, in the style of public health campaigns.
5. **Pricing to test.** Free for patients. Clinics: a flat monthly fee or a small per-prescription charge, with a free first month.

**Biggest risk, stated honestly: adoption by doctors.** Doctors fear blame for a wrong medicine. The answer is built into the product: nothing prints without their own reviewed, biometric approval, so the AI never decides. The second risk is speech accuracy in noisy rooms and dialects; the per-doctor glossary and the confidence questions are the answer there.

## Pitch deck text and demo video script

Judges read the words in the deck, so each slide below is written as the text to put on it. Eight slides is enough.

**Deck (PDF)**

1. **VaaniRx: your words become the prescription.** A voice-first consultation assistant for small clinics in India. The doctor speaks, checks and signs. The patient hears it back in their own language.
2. **Problem.** Most patients cannot read the English drug names on their prescription, so they go by colour and shape. They forget timing and advice, and they repeat their history at every visit. Studies cite about 5.2 million medical errors a year in India.
3. **Solution.** Live transcription of the consultation, extraction of each medicine with dose and timing, a time-locked doctor review with biometric sign-off, and a two-sided printout: English prescription for the pharmacy, plain-language summary for the patient. Reminders and answers by voice, by app or by phone call.
4. **Who it is for.** Doctors at small clinics seeing 20 to 60 patients a day, who pay. Their patients, especially elderly people, people with limited reading ability, regional-language speakers and feature-phone users, who use it free.
5. **Safety by design.** The AI never decides. Nothing prints until the doctor has spent the minimum review time, opened every flagged item, and signed with fingerprint or Face ID. Each doctor's own medicine glossary improves recognition with every correction.
6. **What it depends on.** Speech recognition, an LLM for extraction, text to speech, telephony and device biometrics. Every one has an offline fallback; the prototype runs with no keys at all. If a provider gets costly, we switch through an adapter or move work to rules and an open model.
7. **Launch plan.** 10 clinics in one district and one language, set up in person. Prove the safety numbers. Grow through doctor networks, medical associations and pharmacy distributors. Reach patients through clinic posters and health workers.
8. **How we built it.** An orchestrator agent ran product, medical safety, UX, security, red team and architecture agents in parallel. A critic scored their outputs and sent failures back for rework before the build spec was written. All agent outputs are in the repo.

**Demo video (3 minutes)**

| Time | On screen | Say |
| --- | --- | --- |
| 0:00 to 0:20 | A printed prescription, then a grandmother holding two strips | "She can read neither. She knows her tablets by colour." |
| 0:20 to 0:40 | Terminal: `docker compose up`; browser opens on port 3000 | "One command, no API keys." |
| 0:40 to 1:05 | Demo patient picked; caption: "In the real app the patient says their number and an OTP" | "The visit is linked by voice." |
| 1:05 to 1:40 | Click the box, hold the Wispr Flow key and speak; the transcript appears | "Doctor and patient talk as usual." |
| 1:40 to 2:15 | Medicine cards, one flagged; countdown lock; doctor opens the flag, fixes the name, approves | "The doctor must read before signing. The correction is saved to his glossary." |
| 2:15 to 2:35 | Two-sided print preview | "English for the pharmacy. Her language on the back." |
| 2:35 to 2:55 | Patient screen, three buttons; tap "what do I take now?"; it speaks | "She just asks." |
| 2:55 to 3:00 | Logo and one line | "VaaniRx: the doctor's words, remembered." |

**Open questions before you submit**

- Name confirmed: VaaniRx.
- The exact PLFS 2025 table for the 15% to 20% English-reading figure; the literacy rates above are confirmed.
