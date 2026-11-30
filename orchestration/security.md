# Security: is health data safe and lawful? (30 Nov 2026)

**Verdict: CONDITIONAL PASS.** Demo is acceptable if D1-D8 pass. Full build is a design, not a
compliance finding, and needs a lawyer's review of every [U] item.
Secrets: pattern scan of the tree found none, but `public/` was empty then. Re-run D6 after build.

## Sources and verification
- [P] read: PIB explainer (static.pib.gov.in, doc20251117695301.pdf): 18-month phasing, clear separate
  notice, tell affected people of a breach without delay, rights requests answered within 90 days,
  withdrawal, child/guardian consent (healthcare named as an exception), security-failure penalty up to 250 crore.
- [S] secondary summaries from web search only, gazette not read.
- [U] UNVERIFIED (memory or inference). The gazetted Act and Rules text was NOT read for this file.

## Legal position today
- Rules notified 13-14 Nov 2025 [P/spec]; most duties start 18 months later, about 13 May 2027 [S].
  Not yet in force today [U for each provision]; design to them now.
- Until then IT Act s.43A and the SPDI Rules 2011 treat medical records as sensitive data [U].
- Clinic = Data Fiduciary; VaaniRx and cloud speech/LLM/telephony vendors = Processors under contract [U].

## Data map (full build)
| Data | Purpose | Stored / goes to | Who reads | Delete |
|---|---|---|---|---|
| Name, phone, language | identify, remind | DB; SMS/call vendor | own clinic, patient | R3 |
| Audio (may catch bystanders) | transcribe | device, speech vendor | doctor | R1 |
| Transcript segments | support prescription | DB; LLM vendor | doctor, patient | R2 |
| Prescription, advice | care, print, remind | DB | doctor, patient; pharmacy: Rx only | R2 |
| Reminders, taken/missed | adherence | DB; push/call vendor | doctor, patient | R3 |
| Tablet strip photo | medicine check | device, vision vendor | patient | on answer |
| Doctor id, reg. no., WebAuthn public key | sign approval | DB | doctor, admin | account close + R4 |
| Glossary | recognition | DB (no patient data allowed) | that doctor | on request |
| Consent record, audit log | proof | DB, append-only | admin | R4 |
| ABHA ID (later) | linking | not collected until needed | - | - |

## Consent text (spoken in patient's language and shown; translations need native review)
> "[Clinic name] uses VaaniRx. If you agree, we will record this consultation and use your name,
> phone number, voice, what you and the doctor say, and your prescription, to: write your prescription
> for the doctor to check, print it, and explain it to you. Your voice and words are processed by
> [vendor names] in [countries]. The recording is deleted [R1 period]; your record is kept [R2 period].
> You may say no and still see the doctor, who will write the prescription the usual way. You can stop
> at any time by telling us or calling [number]. You can ask to see, correct or erase your data, or name
> someone to act for you. Questions or complaints: [contact], and the Data Protection Board of India.
> Do you agree to the recording?"
> Separate yes/no: "May we send reminders by call or SMS to [number]?"

- Save yes/no, notice version, language, time, who answered. Silence or unclear = no.
- Under 18: parent/guardian consents; healthcare exemption scope (Rules, Fourth Schedule) [U].
  Person with disability who cannot decide: verified lawful guardian [P].
- Withdrawal as easy as consent; stops recording and reminders. Ask again for any new purpose.

## Access rules (full build)
- Server-side check on every request: clinic_id scope; doctor sees own clinic only. No shared logins.
- Patient sees own records after OTP (single use, 5 min, 3 tries, rate limited). OTP alone on a shared
  family phone must not reveal another member's record: select patient, confirm second factor.
- Phone line: caller ID is not proof. Lock-screen reminders show no medicine or condition names.
- Pharmacy QR: random unguessable token, Rx only, expires 7 days, revocable, never patient ID in URL.
- Approval: WebAuthn verified server-side, bound to the prescription hash; later edit voids it; PIN logged.
- TLS everywhere; encryption at rest including backups; keys outside repo and DB; MFA for admin.
- Log reads, writes, exports, approvals; no transcript text or full phone numbers in logs.
- Transcript is untrusted input to the LLM too: schema-validate output; no tools; doctor approves.
- Hashed phone must be a keyed HMAC (plain hash of 10 digits is brute-forced).
- Breach: tell affected people without delay [P]; tell Board at once, detail within 72 h [S].
  CERT-In 6-hour incident report may also apply [U].

## Retention
| Id | Item | Proposed |
|---|---|---|
| R1 | Audio | delete on approval (spec); unapproved after 7 days [U choice] |
| R2 | Transcript, prescription | at least 3 years [U: medical-record rules], then erase unless law requires |
| R3 | Contact, reminders | until course ends or consent withdrawn, subject to R2 and R4 |
| R4 | Consent, audit, processing logs | at least 1 year [S: Rules 6 and 8(3)]; consent for life of record [U] |

- **Open conflict (to DECISIONS.md):** Rule 8(3) is summarised as keeping personal data, traffic data and
  logs at least 1 year [S]. This may forbid R1 and early erasure in R3. Legal answer needed before launch.
- Erasure covers processors and backups; vendors: no training on data, no retention beyond need.

## MUST (demo today)
- D1 XSS: transcript and anything extracted from it goes to the DOM via `textContent`/`createElement`
  only. No `innerHTML`, `insertAdjacentHTML`, `document.write`, `eval`.
  Test: paste `<img src=x onerror=alert(1)> Paracetamol 1-0-1`; no alert on any screen or print.
  `grep -nE "innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(" public/` returns nothing.
- D2 Sample data only: visible on every screen "Demo. Sample data. Do not enter real patient details.
  Approval is simulated." Same in README. Fake names and obviously fake phone numbers.
- D3 No external requests: no CDN, web fonts, analytics or remote images; no `fetch`/XHR/WebSocket.
  Add `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'none';
  object-src 'none'; base-uri 'none'; form-action 'none'">` (so no inline script, style or handlers).
  Test: Network tab shows localhost only.
- D4 No persistence: no localStorage, sessionStorage, IndexedDB or cookies; reload clears the transcript.
  Textarea has `autocomplete="off" spellcheck="false"` (enhanced spellcheck can send text off-device).
- D5 Off-device audio, say in README and next to the box: "Wispr Flow and browser speech services may
  process audio or text off this device. Use made-up speech only." [U: vendor behaviour not checked.]
  The page uses no speech recognition or microphone. For read-aloud prefer voices with
  `localService === true`; some browser voices are remote [U]. CSP does not block either service.
- D6 No secrets: `.gitignore` lists `.env`; `.env.example` holds placeholders only; app reads no keys.
  Before push: `git grep -nIiE "(api[_-]?key|secret|token|password)\s*[:=]|sk-[A-Za-z0-9_-]{16}|AKIA[0-9A-Z]{16}|PRIVATE KEY"`
  shows no real value; also check `git status` for stray files and the video for keys or real data.
- D7 Port: use `"127.0.0.1:3000:80"`, not the spec's `"3000:80"` (that exposes it to the whole LAN,
  over plain HTTP). Keep `./public:/usr/share/nginx/html:ro`; mount nothing else.
- D8 Claims: do not say "DPDP compliant", "encrypted" or "secure" about the demo in README, deck or video.

## LATER (full build)
- Everything in consent, access and retention above; verify all [S]/[U] against the gazette.
- Processor contracts, cross-border check, breach runbook, grievance contact, 90-day rights workflow,
  security test before real patients, assess Significant Data Fiduciary status [U].
