---
name: project-knowledge
description: Find or maintain shared project knowledge when explaining recorded context, documenting a decision, or promoting a durable finding from a task checkpoint. Do not use for ordinary edits that leave documented behavior unchanged.
---

# Shared project knowledge

All paths below are relative to the repository root, regardless of the skill's discovery path.

1. Read `.ai/knowledge-base/README.md` and select only sources relevant to the request. Use `README.md` for the project's dated validation baseline; treat `memory-bank/` as historical context.
2. Check recorded claims against the relevant source files or available task evidence. Separate observed behavior from proposals and assumptions. Do not rerun external services or access unrelated private sources merely to enrich a note.
3. For a context question, answer from the evidence and cite the relevant files. For a documentation request, update an existing note or add a focused Markdown note under `.ai/knowledge-base/`; include source links, verification date, and limitations. Update the index when adding a note.
4. Keep behavioral rules in `.ai/AGENTS.md` and repeatable procedures in `.ai/skills/`. Edit these canonical paths directly and preserve discovery symlinks.
5. Check links and review the diff for unsupported claims, duplicate facts, and sensitive content. Summarize what changed and what remains unverified. This workflow does not authorize commits, pushes, deployments, or external disclosures.

Keep progress, failed attempts, blockers, and next steps in the relevant `.ai/tasks/` record. At a task checkpoint, update knowledge only when the work establishes or changes a durable fact. Link to the canonical note instead of copying it into several places. Use `.ai/templates/decision.md` only for choices whose rationale matters beyond the current task. No material knowledge change means no knowledge-file write or date bump.
