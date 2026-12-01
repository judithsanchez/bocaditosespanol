---
status: done
branch: codex/shared-ai-setup
updated: 2026-11-30
---

# Shared AI setup

## Outcome and scope

Give Codex and Claude one canonical source for instructions, skills, codebase knowledge, and resumable task records. Keep updates tied to meaningful milestones. Application changes, live hooks, deployment, and migration of historical memory notes are outside this setup.

## Done when

- [x] Canonical instructions and skills are exposed through relative discovery symlinks.
- [x] Knowledge pages describe architecture, current features, development, and the update policy with evidence boundaries.
- [x] Tasks have a board, stable records, reusable templates, and a shared checkpoint skill.
- [x] Links, skill metadata, task/board consistency, and the final diff are validated.
- [x] The complete change is published for review from the same setup branch.

## Current checkpoint

The canonical setup, milestone-based task workflow, and research library are implemented, validated, and published in [draft PR #15](https://github.com/judithsanchez/bocaditosespanol/pull/15). The user-requested retry through the same GitHub integration succeeded, clearing the earlier publication blocker. Application code is unchanged. No lifecycle hooks are installed.

## Next step

Review draft PR #15. Implementation and review publication are complete; merge and deployment require separate authorization.

## Attempts and findings

- 2026-11-30: Repository inspection found historical `memory-bank/` notes but no project AI entrypoints. Preserved those notes and linked them as historical sources.
- 2026-11-30: Initial instruction and skill symlinks resolved and the knowledge skill passed metadata validation. Codex subsequently listed `project-knowledge` in this chat's available skills; Claude loading has not been observed.
- 2026-11-30: Read source for song selection, activities, sentence modes, data services, and processing. Seeded knowledge with source-inspected claims rather than asserting working runtime behavior.
- 2026-11-30: Pushed the implementation branch successfully. Draft PR creation was denied by the connected GitHub integration; no alternate creation route was attempted.
- 2026-11-30: Added the requested research library, template, and task/skill routing. Research stores reusable sources and findings independently of task progress and implemented features. No YouTube investigation was requested or performed; the platform was a use-case example.

- 2026-11-30: Retried PR creation through the same integration at the user's request; draft PR #15 was created successfully.

## Verification

- 2026-11-30: Both skills passed the installed skill-creator metadata validator.
- 2026-11-30: All six relative symlinks resolved to the canonical targets; local links in all 13 canonical Markdown files resolved; task status matched the board.
- 2026-11-30: Whitespace and likely-secret pattern checks passed. Reviewed the records and skill routing for small edits, blocked work, resumption, and completion. This is instruction review, not a live behavioral test of both clients.
- Application tests, lint, and build were not rerun for this documentation and symlink change; historical failures remain in the project README.

- 2026-11-30: After adding research routing, both skills passed validation again and local links in all 15 canonical Markdown files resolved. Whitespace and likely-secret checks passed.

## Knowledge impact

Added the [research library](../research/README.md) and [research template](../templates/research.md), with task backlinks and milestone-based save/recheck guidance.

Added [architecture](../knowledge-base/architecture.md), [features](../knowledge-base/features.md), [development](../knowledge-base/development.md), and the [shared-memory decision](../knowledge-base/decisions/shared-project-memory.md). Updated the knowledge index. Temporary progress remains in this task.

## Delivery

Implementation commit: `80682d5`. Branch `codex/shared-ai-setup` is pushed to origin. [Draft PR #15](https://github.com/judithsanchez/bocaditosespanol/pull/15) is open against `master`, including research-library commit `5589dd6`. No merge or deployment performed.
