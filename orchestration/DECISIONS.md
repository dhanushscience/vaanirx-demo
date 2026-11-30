# Decisions

Orchestrator ruling on the critic's first pass (30 Nov 2026).

1. **K1 to K25 in `critic.md` are adopted as proposed, and are binding for the spec writer and
   implementation.** Why: they apply the conflict rules in order, and the deadline does not allow
   waiting for rework before the build starts. Where an agent file disagrees with a K decision,
   the K decision wins.
2. The critic's over-scope cuts are adopted. `.gitignore` is added to the file list.
3. Rework (fixer round 1) runs in parallel with the build.
4. Open, for the full build only: security's reading of DPDP Rule 8(3) log retention may conflict
   with "delete audio on approval". Needs legal advice before launch. Not a demo issue (no data kept).
5. After critic round 2 (architecture and quality still 3; open items O1-O5): `BUILD_SPEC.md`
   overrides any agent file that disagrees with it. The gate was not passed; the build went ahead
   under rule 4 because of the deadline. Behaviour is checked by `test.js` and a separate safety
   review of the code, not by those two documents.
