# UX agent output: VaaniRx demo

Date: 30 Nov 2026. Owner: UX agent. Inputs: `orchestration/orchestrator.md`, `VaaniRx.md` (Sections 3, 8 and Constraints C1 to C14).

## Answer to the question

Yes, with one condition. The three patient tasks (hear what to take now, hear reminders, ask for a
call) are on screen 5 only: one tap, then spoken output. Speech starts only after a tap, never on
screen open (K18). The condition: the demo has no voice input (Wispr Flow types into a box; no speech
API), so the patient tiles are tap-only. Real voice input is a full-build item (gap 1).

## Scope and rules applied

- Demo only. Patient-facing text is Hindi, Devanagari, on screen 5 (back page too, K1).
- Screen 5 has exactly 3 actions (C9). Screen 1 is doctor-side (K17), 2 actions. Screens 2 to 4 are
  doctor screens: per-card controls on review; no Add card (K16).
- Constraints: C8 English front, Hindi back; C9 max 3 patient buttons; C2, C4 review; C1, C6 approval; C13 no dose advice.
- Speech: `speechSynthesis`, local voice only (K24), `hi-IN` for Hindi lines, `en-IN` for English, after approval, on tap only.

## Screens

### 1. Patient (doctor-side, K17)
- Purpose: the doctor picks the demo patient and confirms identity.
- **Actions (2):** patient tile (name, phone as digits); "Confirm" (goes to screen 2).
- English text: "Patient: Sunita Devi (demo). OTP verified (simulated). Confirm." No speech.

### 2. Consultation (doctor)
- **Actions (3):** large text box (Wispr Flow or typing; label "Click here, hold your Wispr Flow key and speak."); "Load sample consultation" (quality.md sample); "Extract" (disabled until the box has text). No speech.

### 3. Review (doctor)
Each card has one state, shown with a word and an icon, never colour alone (C6):

| State | Shown as | Per-card controls |
| --- | --- | --- |
| OK | name, strength, count, food, days | Edit fields |
| AMBER | "Unsure. Open to check" + amber icon | "Open" (source line; required once); Edit |
| BLOCK | reason, heard word, candidate (near-miss, unknown, conflict) | Type or pick the value, "Confirm"; "Remove" |
| CANCELLED | struck out, "Cancelled: no, not that one" | "Confirm removal" or "Restore" (restored becomes BLOCK) |

- Food not heard: "Food: not stated" (amber). Left off the print and the phone (K12).
- **Lines not used:** doctor lines with numbers that fed no card, listed under the cards (K20). No acknowledge button.
- **Review actions:** "Back to consultation"; "Approve" (locked).
- Approve is disabled with its reason as text: "2 to fix, 1 to open, 8 s". The countdown runs only while this screen is visible (K3) and is announced once, when Approve unlocks.
- On approve: fingerprint animation labelled "Simulated biometric approval (demo)"; `prefers-reduced-motion` gives a static fingerprint and the same text.

### 4. Printout (doctor-side)
- Front: English prescription for the pharmacy. Back: Hindi summary from templates.
- Before approval: "Not approved yet"; Print disabled.
- **Actions (3):** "Print" (print CSS); "Show patient phone" (screen 5); "Start over".

### 5. Patient phone (patient-facing)
- Phone-shaped frame, three large tiles (44 px minimum, about 96 px tall). Nothing else.
- Body text 20 px or larger, tile labels 22 px or larger, Devanagari line-height 1.6 or more.
- **Actions (3):**
  1. **"अभी कौन सी दवा लूँ?"** (What medicine now?). Speaks the next dose by clock from approved items: medicine name, strength, count, look, and food only when stated. Sample: "अगली खुराक रात 8 बजे: Dolo 650 mg, एक सफ़ेद लंबी गोली, खाने के बाद।" (Next dose at 8 pm: Dolo 650 mg, one white long tablet, after food.) Null food: phrase left out. Always ends "strip का नाम देखें।" (Check the name on the strip.) Never "take now".
  2. **"मेरी याद दिलाने वाली बातें"** (My reminders). Speaks each approved reminder as one line.
  3. **"मुझे फ़ोन करें"** (Call me). Speaks "फ़ोन आएगा।" (A call will come.) and shows "Simulated: no call is made." No call screen.
- No free input, no dose advice (C13). If no dose is left: "अब कोई खुराक नहीं है।" (No dose left.)

## Keyboard and contrast

- Tab order follows reading order; no keyboard trap. Enter and Space activate real `<button>` tiles.
- Visible 3 px focus ring, 2 px offset, at least 3:1. Disabled Approve has `aria-describedby` pointing at its lock text.
- One `aria-live="polite"` region for status. No per-second announcements.
- Body text 4.5:1; large text and UI boundaries 3:1. Targets 44 px minimum. Doctor body text 16 px; print at least 10 pt, black on white.
- Check every colour pair with a contrast tool; record the pass in `PROGRESS.md`.

## Pass condition and test

Each patient task is done on screen 5 by audio and one tap, with no reading:

| Task | Steps | Pass when |
| --- | --- | --- |
| What to take now | Tap "अभी कौन सी दवा लूँ?" | Spoken answer names medicine, strength, count, look and next dose time |
| Hear reminders | Tap "मेरी याद दिलाने वाली बातें" | Each reminder spoken as one line |
| Ask for a call | Tap "मुझे फ़ोन करें" | "फ़ोन आएगा" heard; "Simulated: no call is made" shown |
| No free input | Inspect screen 5 | Exactly 3 tiles; no text input; no dose advice |

Method: a person who cannot read Devanagari, with the text hidden, completes each task by audio and one tap. Record in `PROGRESS.md`.

## Gaps and risks (for the orchestrator)

1. **No voice input in the demo.** Real voice input is a full-build feature (spec Section 3). Say so in the video.
2. **Hindi wording must be checked by a native speaker** before the video. The lines above are drafts.
3. **Voices vary.** Local voice only (K24). If none for hi-IN: large Hindi text and "no offline Hindi voice" on screen.
4. **Doctor screens are English, by design.** Sample patient names, tablet looks and phones are fictional.

Not checked: the actual page, the contrast values in code, and Devanagari rendering in the chosen font.

## Rework round 1
- (1) Card states BLOCK and CANCELLED added with type, confirm, remove and restore controls; per-card controls on review, no Add (K6, K16).
- (2) Screen 1 is doctor-side, English, doctor picks the patient, OTP "verified (simulated)" (K17).
- (3) Speech on open removed; speech only on screen 5 taps after approval (K18).
- (4) Sample reply rewritten: medicine, strength, count, look, food (omitted when null), "next dose at" by clock, never "take now" (K9, K12, K19).
- (5) Cut skip link, tablist arrow keys, Escape handling and the simulated call screen.
