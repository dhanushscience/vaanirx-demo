# Fixer round 1: status of each critic rework request

Date: 30 Nov 2026. Input: `orchestration/critic.md` (rework requests), `orchestration/DECISIONS.md`.
Scope: owner files only. `critic.md`, `DECISIONS.md`, `BUILD_SPEC.md` and code were not touched.
Each owner file has a `## Rework round 1` list at its end. Those lists are the detailed record.

## Status by request

| # | Owner file | Request | Status | What changed / what did not |
| --- | --- | --- | --- | --- |
| P1 | product.md | Back page Hindi (K1) | Done | Kannada removed; Hindi back page everywhere in product.md |
| P2 | product.md | Cancelled handling to MUST (K15) | Done | MUST bullet and map row; removed from LATER |
| P3 | product.md | "What do I take now?" speaks next slot (K19) | Done | Next dose by clock, never "take now" |
| P4 | product.md | Near-miss is BLOCK (K7) | Done | MUST, flow row 3, map, success metric |
| M1 | medical-safety.md | Split H1-H16 into demo MUST and one unsupported regex; drop selfCheck and M1 | Done | H1-H16 are the demo MUST; unsupported forms are one paragraph, BLOCK. selfCheck removed (test.js only). M1 removed. The regex is described in words, not written as a pattern |
| M2 | medical-safety.md | Ten-brand list incl. Cetanil; distinct looks (K8, K9) | Done | Table of 10, Cetanil replaces Shelcal, distinct en/hi looks. Looks are illustrative |
| M3 | medical-safety.md | H13: draft edits keep timer and opened marks (K4) | Done | Full reset only on transcript input, re-Extract, patient switch, or change after approval |
| M4 | medical-safety.md | H15: replace end-date rule with session-only behaviour (K19) | Done | "next dose at HH:MM" by clock; no dates stored |
| U1 | ux.md | BLOCK and CANCELLED card states with type, confirm, remove, restore (K6, K16) | Done | Card-state table on screen 3; no Add |
| U2 | ux.md | Screen 1 doctor side (K17) | Done | Doctor picks patient, English, OTP "verified (simulated)" |
| U3 | ux.md | Remove speak-on-open (K18) | Done | Speech only on screen 5 taps after approval |
| U4 | ux.md | Sample reply: medicine, strength, count, look, food; "next dose"; null-food wording (K9, K12, K19) | Done | Hindi sample with English gloss; food phrase omitted when null |
| U5 | ux.md | Cut skip link, tablist, Escape, call screen | Done | Plain buttons; no Escape handling; call is a text line |
| A1 | architecture.md | Adopt K5 contract and K6 blockers | Done | Item shape, `extract -> {items, unparsed}`, derived `state(item)`, `blockers` per K6 |
| A2 | architecture.md | Timer per K3, edits per K4 | Done | Timer counts only while review visible; draft edit vs full reset |
| A3 | architecture.md | Drop reducer, dates, advice, Add, unparsed acknowledgement (K20) | Done | One state object; unparsed list shown, no acknowledge button |
| A4 | architecture.md | List per K8/K9 with `confusable` | Done by reference | Brand table lives in medical-safety.md; architecture names the 10 and `confusable` pair and points there |
| A5 | architecture.md | Rules per K10-K14 | Done | Once/twice a day, food not heard, strength, no-prefix, sample |
| A6 | architecture.md | CSP per security; confirm file:// or remove claim | Done, claim removed | Security's full CSP string is in the file. The file:// claim is removed, not confirmed (not verifiable here); README gives the Docker route only |
| Q1 | quality.md | Contract header to K5 | Done | `{items, unparsed}`, item fields, `state(item)`, `slots` and `flags` |
| Q2 | quality.md | Restate E1-E16 in K8 brands | Done | Brands replaced; E17 (no prefix) and E18 (generic name) added |
| Q3 | quality.md | once a day null (E2), twice a day amber (E3), near-miss BLOCK (E5), no-prefix amber | Done | Values set as requested; no-prefix case is E17 |
| Q4 | quality.md | Sample text: 3 live medicines incl. near-miss BLOCK and look-alike AMBER, plus 1 cancelled | Done | Sample text added; Dolo OK, Cetzine AMBER, Crocen BLOCK, Azithral CANCELLED |
| Q5 | quality.md | Mark minimal subset MUST, rest LATER | Done, with one deviation | Automated and hand-checked sets follow the critic. E11, O3, O8 kept as MUST for cancelled handling and product success metrics; this differs from the critic list and is stated in the file |
| S1 | security.md | None required; note `.gitignore` in file list | Not applicable | security.md not edited. `.gitignore` added to architecture.md file list (DECISIONS item 2) |

## Not done, and why
- None of the 24 numbered requests in the five owner files is left open (plus the S1 note).
- Deviations to note: Q5 (three extra MUST items, stated in quality.md); A6 (file:// claim removed, not verified).
- Not checked: any code (none exists), Hindi wording, looks and brand facts, and the legal claims in security.md.
- Line limits (checked after the last edit): product 119, medical-safety 107, ux 95, architecture 118, quality 107. Each owner file has one `## Rework round 1` heading.
