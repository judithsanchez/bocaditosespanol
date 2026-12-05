---
name: project-knowledge
description: Find or maintain shared project knowledge and saved research when explaining context, documenting a decision, investigating a task question, saving sourced findings, or promoting a durable finding from a task checkpoint. Skip ordinary edits that leave recorded knowledge unchanged.
---

# Shared project knowledge

All paths below are relative to the repository root, regardless of the skill's discovery path.

1. Read `.ai/knowledge-base/README.md` and select only sources relevant to the request. Use `README.md` for the project's dated validation baseline; retired application documents are available only through Git history and are not current implementation evidence.
2. Check recorded claims against the relevant source files or available task evidence. Separate observed behavior from proposals and assumptions. Do not rerun external services or access unrelated private sources merely to enrich a note.
3. For a context question, answer from the evidence and cite the relevant files. For a documentation request, update an existing note or add a focused Markdown note under `.ai/knowledge-base/`; include source links, verification date, and limitations. Update the index when adding a note.
4. Keep behavioral rules in `.ai/AGENTS.md` and repeatable procedures in `.ai/skills/`. Edit these canonical paths directly and preserve discovery symlinks.
5. Check links and review the diff for unsupported claims, duplicate facts, and sensitive content. Summarize what changed and what remains unverified. This workflow does not authorize commits, pushes, deployments, or external disclosures.

Keep progress, failed attempts, blockers, and next steps in the relevant `.ai/tasks/` record. At a task checkpoint, update knowledge only when the work establishes or changes a durable fact. Link to the canonical note instead of copying it into several places. Use `.ai/templates/decision.md` only for choices whose rationale matters beyond the current task. No material knowledge change means no knowledge-file write or date bump.

## Research records

For investigations or requests to save external findings, read `.ai/research/README.md` first. Reuse a matching note or use `.ai/templates/research.md` for a focused new question. Research only the requested scope; a request to organize the library does not itself request a platform investigation.

Check primary sources for changeable or uncertain claims. Record source links, dates actually checked, applicable versions, and unresolved questions. Distinguish sourced facts, experiments actually performed, and inference. If source access fails, mark the claim unverified instead of inventing evidence.

Save useful findings or a resumption checkpoint, not every search result. Update the research index and add two-way links with related tasks when present. Standalone saved research needs no artificial task. Recheck time-sensitive claims when a later task relies on them; do not refresh notes on a timer or bump dates for wording edits. An accepted recommendation can become a decision, while implementation claims need code or runtime evidence. Keep research available even after its originating task is done.
