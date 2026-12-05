---
status: done
branch: master
updated: 2026-12-05
---

# Whole-song workflow audit

## Outcome and scope

Audit whole-song essential coverage and whether processing can run unattended. Read-only runtime inspection; no AI calls, acceptance, broad implementation or tests.

## Done when

- [x] Whole-song gaps counted separately from recovered-batch gaps.
- [x] Automation, reconciliation and persistence blockers documented with code evidence.

## Current checkpoint

Frozen followup contains 393 lexical identities; 34 lack source meanings and two have unaccepted AI proposals. Inspecting original whole-song report to distinguish form coverage from alternate identity coverage.

## Next step

Implement mapping/reference reconciliation and bounded retry coordination before any broad AI review, if authorized.

## Findings and verification

Completed [audit](../knowledge-base/workflow-audit.md). Live original report has 59 not-minimum-ready forms, including the separately recovered 18; 41 remain outside that batch under the current rule. Frozen combined review has 34 identity gaps, two with proposals. Inspected source and local runtime responses; no AI or tests run. Original inspection may retry expired provider failures through its normal cache policy. No claim that current running servers exactly match HEAD.

## Delivery

Documentation only, uncommitted. Unrelated concurrent design changes preserved.
