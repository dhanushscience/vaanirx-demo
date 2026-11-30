# VaaniRx demo

A clickable walkthrough of a voice-first consultation assistant for small clinics in India.

**This is a demo with sample data only. It is not for patient use.** No real patient data, no real OTP, no real biometric, no real call or SMS. Do not enter real patient information.

## Run it

```
docker compose up
```

Then open http://localhost:3000. The server listens on 127.0.0.1 only. No API keys or `.env` file are needed.

## What to click

Five screens, with steps across the top:

1. **Patient.** Pick the demo patient (sample name, phone, language). The OTP is shown as verified (simulated).
2. **Consultation.** Click the large box labelled "Click here, hold your Wispr Flow key and speak". Or click **Load sample** to fill it with the sample consultation. Then click **Extract**.
3. **Review.** Medicine cards show name, strength, dose, food timing and days. With the sample consultation:
   - Red **Azithral** card (heard "Azithrel"): check the name, then press **Confirm**.
   - Amber **Cetzine** card: press **Open** and check it. It has no Confirm button.
   - Cancelled **Pan** card: press **Confirm removal**.
   - Wait for the 20-second lock to end (it counts only while this screen is visible), then press **Approve**. A fingerprint animation plays (simulated; no real fingerprint is read).
4. **Printout.** Two pages: English prescription for the pharmacy, and a summary with timings in the patient's language. Click **Print** to use the browser's print dialog. Before approval the sheet says "Not approved".
5. **Patient phone.** A phone-shaped screen with three picture buttons (logo = दवा, clock = समय, phone = फ़ोन), with these accessible names: **अभी कौन सी दवा लूँ?** (What do I take now? Shows the next dose and reads it aloud if the browser has an offline Hindi voice), **मेरी याद दिलाने वाली बातें** (My reminders), and **मुझे फ़ोन करें** (Call me; simulated, no call is made).

## Where Wispr Flow fits

Wispr Flow is a dictation app that types what you say into the box that has focus. Click the consultation box, hold your Wispr Flow key, and speak. The transcript appears in the box. The demo does not connect to Wispr Flow. If you do not have it, type, paste, or use **Load sample**. The demo works without it.

Limits:
- Wispr Flow gives plain text with no speaker labels. In the demo, the sample uses "Doctor:" and "Patient:" prefixes.
- Wispr Flow, and some browser speech voices, may process audio off the device. Check their privacy settings before speaking real consultations.

## Tests

```
node test.js
```

Runs the extraction, lock and dose-reading checks on the sample data.

## Real app versus demo

| Step | Real application (full build) | This demo |
| --- | --- | --- |
| 1. Book | Patient books by voice; confirmation by voice and SMS | Not shown |
| 2. Identify patient | Patient says phone number; real OTP read aloud | Pick a demo patient; OTP shown as verified (simulated) |
| 3. Capture | Device records consultation; Indian-language recognition with timestamps and speaker separation | Wispr Flow types into a text box, or a sample is loaded |
| 4. Extract | LLM plus per-doctor glossary; confidence per item | About 10 demo medicines and simple pattern rules in the browser; "LLM: key not set" badge only |
| 5. Review and approve | Time lock; real fingerprint or Face ID (WebAuthn); audit log | Same lock and flags; approval is a simulated fingerprint animation |
| 6. Learn | Doctor's corrections saved to their glossary (full build) | Not built; nothing is stored |
| 7. Print and share | Two-sided sheet; pharmacy QR that expires | Two-sided print preview from templates; no QR |
| 8. Remind | Scheduled notifications, voice calls and SMS; missed-dose call | Phone-shaped screen listing reminders from the sample |
| 9. Ask | "What do I take now?" by app or phone; camera checks tablet strip | Button reads next dose aloud with browser voice; no camera check |
| 10. Data and safety | Consent recorded; encrypted storage; audio deleted after approval | Not built; sample data only |

## How the agent orchestration was run

The `orchestration/` folder holds the agent briefs and outputs: `orchestrator.md`, `product.md`, `medical-safety.md`, `ux.md`, `security.md`, `quality.md`, `architecture.md`, and `critic.md`, plus `DECISIONS.md` (the orchestrator's rulings) and `BUILD_SPEC.md` (the build spec). One orchestrator session ran the specialist agents in parallel, using Claude Sonnet and Haiku subagents. The critic scored the outputs and sent five failing outputs back for one round of rework. On re-scoring, two agents (architecture, quality) still scored below 4, so the orchestrator settled the open items in `DECISIONS.md`. The spec writer then wrote the build spec, and the build followed it. An independent safety review after the build found extraction bugs, which were fixed. This is a development method. It is not part of the product.

## Known limits

- Sample data only. Not clinically validated. Not for patient use.
- Extraction over-blocks on purpose: advice such as "avoid oily food" after a medicine can flag that card. Cancellations worded outside the rules can be missed.
- Extraction uses keyword and pattern rules. These can miss medicines or doses in free speech. The review screen is there to catch them.
- The lock and approval run in the browser, so they can be bypassed. The full build must enforce them on a server.
- No speaker separation in the demo; speaker labels come from the sample text.
- Next-dose reading ignores the end of a course.
- Hindi wording has not been checked by a native speaker.
- Printed and spoken text uses fixed templates, not translated medical advice.
- Reminders, calls, OTP, biometric sign-off, glossary learning, QR codes and cloud or data protection measures are not part of this demo.
