---
name: task-checkpoint
description: Create or resume a task for agreed substantial project work, and checkpoint meaningful failures, blockers, direction changes, pauses, or completion. Also use for explicit task or checkpoint requests. Skip brainstorming, routine questions, and small edits unless tracking is requested.
---

# Task checkpoints

Paths are relative to the repository root. Use `.ai/tasks/README.md` for the status model and `.ai/templates/task.md` for new tasks.

## Select or create a task

Read the board and choose the task matching the user's request and current branch. Read its checkpoint and attempts before repeating work. If several tasks match and the request does not disambiguate, ask which to resume; do not change another task's status. A branch can contain several tasks, so never rely on branch alone.

For agreed work with multiple steps, investigation, or a likely handoff, create a concise task automatically if no matching task exists. Use a descriptive, stable filename and link it from the board. Record the agreed outcome, observable acceptance criteria, relevant branch, scope exclusions, and the next step. Leave speculative ideas untracked unless the user asks for a backlog item. Tracking work never authorizes implementing unrequested scope.

## Decide whether a checkpoint is useful

Checkpoint when a meaningful attempt rules something out, the approach changes, work blocks or pauses, acceptance criteria are met, or the user asks to checkpoint. Do not write after every tool call, trivial failure, or unchanged validation. If another session already has enough accurate context to resume and nothing material changed, do nothing, including leaving dates unchanged.

Before editing, reread the task to preserve concurrent updates. Keep separate task files for separate work; never overwrite another session's checkpoint or use a global current-task file. Surface conflicting edits rather than resolving them by silently replacing content.

## Record the minimum useful delta

- Update the current checkpoint and one concrete next step, including blockers or a pending decision.
- Append short dated attempts only when they prevent repeated work: approach, observed result, conclusion, and useful file or commit references. Distinguish hypotheses from confirmed causes. Summarize repeated attempts together; do not copy raw logs or transcripts.
- Record checks actually run and their results. Keep historical baselines labeled. An unrun check is not a pass.
- Link useful external investigations from the task's Research section to `.ai/research/` notes and add backlinks. Keep sourced findings there so later tasks can reuse them; do not confuse a research conclusion with an implemented feature.
- Assess knowledge impact. When behavior, architecture, setup, or a lasting decision changes, update the relevant `.ai/knowledge-base/` page using its evidence conventions. Otherwise keep `None` with a brief reason in the task. Do not duplicate the whole task history in knowledge notes.
- Update `updated` only for substantive changes, using the user's local date. If status changed, update the board in the same change. Keep filenames stable.

Mark `done` only after acceptance criteria have supporting evidence. When blocked, record what unblocks progress; a pause alone can remain `in-progress`. Record commit, review, merge, and deployment facts separately only when known. A task can be done on a branch without being merged or deployed.

Review changed records for broken links, unsupported claims, and sensitive content. Leave a concise user-facing checkpoint summary when relevant. This workflow grants no permission to commit, push, publish, deploy, or access unrelated sources. No hooks are required; do not install them as part of using the skill.
