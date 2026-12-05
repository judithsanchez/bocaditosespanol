---
status: accepted
date: 2026-11-30
---

# Shared project memory with milestone checkpoints

## Context

Codex and Claude need the same project context, and work is tracked in repository Markdown rather than an external ticket system. Updates should preserve useful continuity without producing paperwork every turn. See the [setup task](../../tasks/shared-ai-setup.md).

## Decision

Keep canonical instructions, skills, knowledge, tasks, and templates under `.ai/`. Expose instructions and individual skills through relative symlinks at each tool's discovery paths. Knowledge describes evidenced implementation and durable decisions; task records hold agreed outcomes, progress, attempts, blockers, verification, and next steps.

Create a task automatically for agreed substantial work; small edits and brainstorming do not require one. Checkpoint meaningful findings, blockers, direction changes, pauses, completion, or explicit checkpoint requests. Update only changed information. Dates should not change without a substantive update.

Task files own status. The board links to them and mirrors status for navigation. Stable filenames preserve references, and separate task records support concurrent work without a global current-task file. Acceptance criteria define done; merge and deployment need separate evidence.

## Alternatives and tradeoffs

- A single growing memory log mixes current facts with obsolete attempts and becomes expensive to read. Separate durable knowledge from task history.
- Updating after every edit creates churn and repeats facts. Milestones retain the information needed to resume.
- Moving files between status directories complicates stable links. Use status metadata and a lightweight board instead.
- Generating a custom tracker or installing hooks now adds maintenance before missed checkpoints have been observed. Start with instructions and the shared checkpoint skill.

## Hook strategy and limitations

No hooks are installed in this version. Instructions and skills depend on agent behavior and do not guarantee persistence during an abrupt interruption.

If missed checkpoints justify automation later, keep shared scripts under `.ai/hooks/` and thin configurations in each tool's directory. Session-start handling should read relevant task context. A completion check should assess whether meaningful work changed since its last checkpoint, remain silent otherwise, and request a bounded agent assessment rather than automatically rewriting knowledge. Exclude its own bookkeeping and documentation-only checkpoint changes from repeated triggers. Keep transient deduplication state local and untracked, scoped to the worktree and session; do not retain transcripts.

Verify each client's installed hook support and trust requirements before enabling anything. Session end alone is not a reliable semantic checkpoint. This strategy is a proposal for future implementation, not an active background service.

## Evidence

Agreed on 2026-11-30. Sources and existing repository documentation were inspected; the setup task records filesystem and skill validation. The old `memory-bank/` was retained initially, then removed on 2026-12-04 once current product/implementation knowledge lived under `.ai/`; Git history retains it. Client behavior and application runtime checks are separate from Markdown and symlink validation.
