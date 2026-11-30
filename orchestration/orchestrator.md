# Orchestrator: shared brief

Date: 30 Nov 2026. Deadline: 11:59 pm IST today. Every agent gets this brief.

## Problem
Patients in small Indian clinics leave with an English prescription they often cannot read.
VaaniRx drafts the prescription from the consultation, the doctor reviews and approves it,
and the patient hears it back in their own language. Spec: `../VaaniRx.md`.

## What is being built now
A **demo only** (spec Section 8): one static page, five screens, sample data, no backend,
no framework, no npm, no keys. `public/index.html`, `public/app.js`, `public/styles.css`,
plus `docker-compose.yml`, `.env.example`, `README.md`, `deck.md`, `deck.pdf`.
Target 400-600 lines of own code (hard minimum 300).
Out of scope: OTP/SMS, calls, camera, database, accounts, translation models, WebAuthn.
Sections 3-7 describe the full application and are not built today.

## Constraints (spec "Constraints" table)
C1 doctor is final authority. C2 timed review lock (min 20 s, scales with items) and every
flagged item opened. C3 biometric approval (demo: animation, labelled simulated).
C4 short review. C5 per-doctor glossary. C6 unknown medicine cannot be approved until the
doctor types or confirms it. C7 ask, do not guess. C8 English front, patient-language back.
C9 voice first, max 3 buttons per patient screen. C10 works without smartphone.
C11 regional language. C12 medicine check by camera/description. C13 never suggests
diagnosis, medicine or dose change. C14 linked by phone/patient ID.

## Critic conflict rules, in order
1. Patient safety beats speed. 2. Doctor time beats completeness. 3. Must start without keys.
4. Remaining disagreements: orchestrator decides, records in `DECISIONS.md`.
Fixer runs at most 3 rounds per issue.

## Rules for every agent
- Write only your own output file. Do not edit other files unless your task says so.
- Do not spawn further agents. Do not commit or push.
- Be concise: findings must be specific and testable. Separate **MUST (demo today)** from
  **LATER (full build)**. Keep the file under 120 lines.
