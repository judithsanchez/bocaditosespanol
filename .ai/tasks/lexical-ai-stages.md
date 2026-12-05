---
status: done
branch: master
updated: 2026-12-05
---

# Prepare two-stage lexical AI enrichment

## Outcome and scope

Prepare contracts, prompts, bounded orchestration and inspectable inputs for a few tokens. Translation remains separate. No tests, commits, pushes or accepted dictionary writes requested.

## Done when

- [x] Strict schemas and inferred types cover identity and lexical review.
- [x] Native structured-output requests and semantic validators are wired.
- [x] Bounded non-AI followups and completed-identity reuse are explicit.
- [x] Default preview shows actual non-AI evidence for three tokens without AI calls.
- [x] Final typecheck, format and browser verification.

## Current checkpoint

Preview on port 4322: avelino and desafina'o selected for recovery; tumbao selected as a noun for review with its existing self-only gloss. No AI has run. Live output quality and persistence are unverified.

## Next step

Owner can inspect payloads before requesting a live experiment. Production acceptance/persistence remains a separate integration.

## Attempts and findings

2026-12-05: real non-AI preparation confirms distinct recovery/review routing. Native labels were separated from register labels; recovered original spellings are retained as proposed variants.

## Verification

TypeScript passed; native request builders produced json_schema formats for both outputs. Formatting passed after correcting one Markdown table. Browser displayed both prompts and actual provider-derived inputs. No tests or AI calls run.

## Research

Reuses existing source-provider contracts and native structured-output integration; no new provider research needed.

## Knowledge impact

[Lexical AI workflow](../knowledge-base/lexical-ai-workflow.md) scopes the earlier context requirement to occurrence interpretation.

## Delivery

Uncommitted on master. Scaffold only; no production persistence or inspector integration claimed.
