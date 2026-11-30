# VaaniRx pitch deck

## 1. VaaniRx: your words become the prescription

- Voice-first consultation assistant for Indian clinics
- Doctor speaks
- Checks and signs
- Patient hears
- Demo: sample data, not for patient use

## 2. Problem

- Many patients cannot read drug names; they go by colour and shape
- They forget timing and advice
- They repeat history every visit
- 5.2 million
- medical errors a year in India (studies cite; all kinds)

## 3. Solution

- Speak. In the demo: Typed or Wispr Flow: EN, KN, HI. Full build: Live transcription
- Draft. In the demo: Simple rules. Full build: LLM extraction
- Review. In the demo: Review lock; approval simulated. Full build: Biometric sign-off
- Print. In the demo: Pictorial two-sided sheet. Full build: Pharmacy QR
- Remind. In the demo: Simulated clock, offline Docker voice. Full build: App and phone calls

## 4. Who it is for

- Doctor (Pays): 20 to 60 patients a day
- Elderly (Free): Told what to take, and when
- Limited reading (Free): Or regional language only
- Feature phone (Free): Phone line: full build

## 5. Safety by design

- AI never decides. The doctor does.
- Draft
- Minimum review time
- Flags opened, blocks fixed
- Signature (simulated)
- All three
- Print
- In the demo: browser lock, can be bypassed
- Full build: server lock, biometrics, doctor glossary learning

## 6. What it depends on

- Full build: Speech recognition, behind a swappable adapter; fallback: Browser speech
- Full build: LLM extraction, behind a swappable adapter; fallback: Rule parser
- Full build: Text to speech, behind a swappable adapter; fallback: Device voices
- Full build: Telephony, behind a swappable adapter; fallback: SMS and printout
- Full build: Biometrics, behind a swappable adapter; fallback: Logged PIN
- In the demo: no keys, simple rules, offline Docker voice
- Voice models: non-commercial licence

## 7. Launch plan

- Weeks 1 to 6
- 10 clinics, one district, one language
- Weeks 6 to 12
- Prove safety numbers
- Months 3 to 6
- Doctor networks, medical associations, pharmacy distributors
- Reach patients
- Clinic posters and health workers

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
