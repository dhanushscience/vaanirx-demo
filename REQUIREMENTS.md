# VaaniRx demo: product requirements

30 Nov 2026. Source: `VaaniRx.md`. This covers the hackathon demo: a static web page with sample data, plus an offline text-to-speech service in Docker. It is not for patient use.

## Problem

Many patients cannot read the English drug names on their prescription, so they go by colour and shape. They forget timing and advice, and they repeat their history at every visit. The demo shows how a doctor-approved record of the consultation could reach the patient in their own language.

## Users

| User | Need | In the demo |
| --- | --- | --- |
| Doctor at a small clinic (about 20 to 60 consultations a day); the paying customer | Check and approve a drafted prescription | Consultation and review screens |
| Elderly patient, limited reading ability, or regional-language speaker | Be told what to take and when | Patient sheet and patient phone screen |
| Patient with a feature phone | No app | Not built (phone line and SMS are full build) |
| Pharmacy counter | Clear English prescription | Front page of the printout |

## Status values

- **done in demo**: present in the code.
- **simulated**: shown on screen, with no real service or device behind it.
- **full build**: not in the demo.
- **verify**: added alongside this document (still changing when it was written) or not run in a real browser or Docker for it. Check before claiming it.

## Requirements

| ID | Requirement | Constraint | Status | How to verify |
| --- | --- | --- | --- | --- |
| R1 | Nothing prints or reaches the patient before doctor approval | C1 | done in demo (browser-only, can be bypassed; server enforcement is full build) | Before approval, Printout and Patient phone show "Not approved" |
| R2 | Approve stays locked for max(20, 5 x cards) seconds, until flagged cards are opened and blocked or cancelled cards are resolved | C2 | done in demo | `node test.js`; load a sample, Extract, watch the Approve button |
| R3 | Biometric sign-off, with logged PIN fallback | C3 | simulated (fingerprint animation); WebAuthn and PIN are full build | Press Approve |
| R4 | Short review: one card per medicine with the source sentence, not the whole transcript | C4 | done in demo | Review screen |
| R5 | Per-doctor glossary that learns from corrections | C5 | full build (the demo has a fixed medicine list and stores nothing) | Not testable |
| R6 | Unknown or near-miss medicine name is highlighted and cannot be approved until fixed or confirmed | C6 | done in demo | Load a sample: "Azithrel" card blocks approval; `node test.js` |
| R7 | Ask, do not guess: unclear dosing is flagged or blocked | C7 | done in demo for on-screen flags; spoken check questions in the speaker's language are full build | `node test.js`; type a dose with no time of day |
| R8 | Read natural English, Kannada and Hindi dosing speech with rules (typed, pasted, dictated or sample text) | C11 | done in demo (wording not checked by native speakers) | `node test.js`; load each sample |
| R9 | Live recording, speech recognition and doctor/patient separation | C4, C11 | full build (Wispr Flow types into a text box) | Not testable |
| R10 | LLM extraction | C7 | full build (badge reads "LLM: key not set") | Consultation screen |
| R11 | Two audiences on one printout: English prescription, patient-language sheet | C8 | done in demo (browser and PDF checked) | Approve, open Printout, switch sheet language, print preview |
| R12 | Patient phone with at most 3 buttons on the screen | C9 | done in demo | Patient phone screen (the demo clock and reminder popup are separate controls, verify) |
| R13 | Voice onboarding, voice OTP and language detection | C9, C11 | full build | Not testable |
| R14 | Simulated clock that pops up a medicine reminder | C9 | simulated (browser checked) | Patient phone: press a time button on the demo clock, wait a few seconds |
| R15 | Read-aloud script and live "Heard so far" preview | C4 | done in demo (browser checked; live Wispr Flow not tried) | Consultation screen: pick a script language, dictate or type |
| R16 | Offline English, Kannada and Hindi voice in Docker; browser offline voice as fallback | C9, C11 | done in demo (all three languages return audio; not listened to, offline network test not run) | `docker compose up`, disconnect the network after the build, press "What do I take now?" |
| R17 | Works without a smartphone: phone line and SMS | C10 | full build ("Call me" is simulated) | Press "Call me" |
| R18 | Tablets described by appearance in familiar words; regional dialects | C11 | done in demo for fixed English, Hindi and Kannada descriptions and tablet pictures, verify; dialects are full build | Printout and reminder |
| R19 | Medicine check by camera or by description | C12 | full build | Not testable |
| R20 | No diagnosis, medicine suggestion or dose change | C13 | done in demo (the demo only reads back what was said and approved) | Review code paths and patient screen |
| R21 | Link visit by phone number and spoken OTP, or patient ID (ABHA later) | C14 | simulated (pre-filled patient, OTP shown as verified) | Patient screen |
| R22 | Starts with one command, with no keys or `.env` | none | done in demo (fresh checkout checked; first build needs a network) | Fresh clone, `docker compose up`, open `http://localhost:3000` |
| R23 | Consent record, encrypted storage, audio deletion, DPDP compliance | none | full build | Not testable |

## Submission checklist

| Item | Status |
| --- | --- |
| Repo is public | done |
| `docker compose up` on a fresh clone shows the demo at `http://localhost:3000`, not the nginx welcome page | done (checked from a fresh checkout) |
| Works with no `.env` and no keys | done (checked from a fresh checkout) |
| 300+ lines of own code | done (`public/app.js` alone is over 1000 non-blank lines) |
| YouTube video, public or unlisted, 3 minutes or less | video rendered (2:29, video-out/); YouTube upload pending |
| Pitch deck PDF, key points as text | done (`deck.pdf`, 8 pages; editable `deck.pptx`) |
| Optional live link from `public/` on a static host | pending (static hosting has no offline voice service; verify the browser-voice fallback) |
| Submit repo link, video link and `deck.pdf` before 11:59 pm IST, 30 Nov 2026 | pending |

## Known risks

- The voice models are licensed CC-BY-NC 4.0 (`tts/Dockerfile`): non-commercial use only. The paid product needs differently licensed voices.
- Kannada and Hindi wording has not been checked by native speakers.
- Rule-based extraction can miss medicines or doses in free speech. The review screen is the check.

## Out of scope for the demo

Real OTP, SMS and phone calls; booking; patient history; recording and cloud speech recognition; LLM extraction and translation; per-doctor glossary learning; real biometrics, PIN and audit log; server, database and accounts; pharmacy QR code; camera medicine check; scheduled notifications and missed-dose calls; cloud provider adapters and fallbacks; consent, encryption and DPDP compliance; clinical validation.
