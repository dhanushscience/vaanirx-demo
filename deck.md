# VaaniRx pitch deck

## 1. VaaniRx: your words become the prescription

- Voice-first consultation assistant for Indian clinics
- Doctor speaks
- Checks and signs
- Patient hears
- Demo: sample data, not for patient use

## 2. Problem

- Who has it: patients of small independent clinics in India, especially elderly people, people with limited reading ability and regional-language speakers. They get an English prescription they often cannot read, so they identify tablets by colour and shape and forget timing and advice.
- Studies cite about 5.2 million medical errors a year in India (all kinds, mostly hospital research).

## 3. Solution

- How it solves it: the doctor speaks, VaaniRx drafts the prescription, the doctor checks and approves, and the patient gets a picture sheet and spoken reminders in their language.
- 1. In the demo, Speak: English, Kannada, Hindi dosing; read-aloud script, live preview (screenshot)
- 2. In the demo, Review: Evening slot, 20 s lock; unsure doses blocked, not guessed (screenshot)
- 3. In the demo, Print: Picture sheet in three languages, plus English pharmacy page (screenshot)
- 4. In the demo, Remind: Three-button phone; demo clock, spoken popup, Hear in English (screenshot)
- Full build: live transcription, LLM, biometrics, pharmacy QR, phone calls

## 4. Who it is for

- Paying user: doctors at small clinics seeing 20 to 60 patients a day. Free users: their patients and families.
- How many: India reports about 13.86 lakh (1.39 million) registered allopathic doctors (NMC figure given in Parliament, Aug 2025). That is the outer limit; the number in small clinics is not known to us.
- Illustration, our assumption: 10,000 clinics at 20 to 60 consultations a day is 2 to 6 lakh consultations a day.

## 5. Safety by design

- AI never decides. The doctor does.
- Draft
- Review lock: 20 s or more
- Flags opened, blocks fixed
- Signature (simulated)
- All three
- Print
- In the demo: browser lock, can be bypassed
- Full build: server lock, biometrics, doctor glossary learning

## 6. What it depends on

- Demo uses: Wispr Flow for dictation (typing also works), Meta MMS-TTS voices through sherpa-onnx in Docker (non-commercial licence), browser speech, nginx, Docker. No AI model reads the prescription; no paid service or API key is required.
- If Wispr Flow gets costly or stops: type, paste, or use browser or an Indian-language speech service.
- If the voices fail or cost more: browser voice, then on-screen text; a commercial product needs licensed voices.
- Full build: speech recognition, LLM, text to speech, telephony, biometrics, each behind an adapter. If costly: switch provider, use rules first or an open model. If it stops: browser speech, rule parser, device voices, SMS, logged PIN.

## 7. Launch plan

- Weeks 1 to 6: 10 clinics, one district, one language
- Weeks 6 to 12: Prove safety numbers
- Months 3 to 6: Doctor networks, medical associations, pharmacy distributors
- Reach patients: Clinic posters and health workers
- First users: doctors we or our families already know, set up in person.
- Pricing to test: free for patients; flat monthly fee or per-prescription charge for clinics, first month free.
- Growth: referrals through doctor networks.

## 8. How we built it

- Claude Sonnet and Haiku agents
- Orchestrator
- Product
- Medical safety
- UX
- Security
- Red team
- Architecture
- Critic
- failed 5 of 6
- Fixer
- Spec
- Build
- One rework; 2 still below bar, orchestrator ruled
- Safety reviews: bugs found and fixed
- Ran in parallel; outputs in repo
- Repo: github.com/dhanushscience/vaanirx-demo
