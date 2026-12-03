# Task board

Task files are the source of truth for work status. This board is a small navigation view; update its row only when a task is added, its title changes, or its status changes. Do not create a second progress log here.

| Task | Status | Purpose |
| --- | --- | --- |
| [Align backend design contracts](backend-contract-alignment.md) | done | Bring Prisma, validation, activity contracts and diagrams into line with D39–D44 |
| [Clarify backend product rules](backend-product-rules.md) | done | Minimum word readiness, isolated failures and catalogue-to-excerpt preparation |
| [Reconcile product review answers](product-answer-reconciliation.md) | done | Apply confirmed product choices and retain deliberately deferred UI decisions |
| [Core product documentation review](core-product-documentation-review.md) | done | Find product contradictions and concise clarification questions before the refactor |
| [Database atlas worked examples](database-atlas-examples.md) | done | Pair technical charts with concrete records and narrated scenarios |
| [Database design atlas and final review](database-design-atlas.md) | done | Formal database/interaction diagrams and remaining-decision audit |
| [Database model design workshop](database-model-design.md) | done | Diagrams and agreed semantics for Prisma, AI/Zod outputs and frontend contracts |
| [Tool-first classification and enrichment](classification-first-enrichment.md) | backlog | Replace separate AI grammar generation with programmatic analysis and contextual AI for coverage gaps |
| [Free Spanish grammar tools](grammar-tool-investigation.md) | done | Seven candidate investigations, bounded probes and canonicalization/storage recommendations |
| [Orchestrator batching and session reuse](orchestrator-efficiency.md) | done | Offline refactor of batching, orchestration, lookup, and memory reuse; prompts and AI calls unchanged |
| [Remove frontend and API frameworks](remove-frontend.md) | done | Retain processing core, types, data, and tests |
| [Shared AI setup](shared-ai-setup.md) | done | Shared instructions, knowledge, and milestone-based task records |
| [Pause public hosting](pause-public-hosting.md) | done | Inspect Vercel failure and prepare an approved offline development period |

## Working rules

Create a task for agreed substantial work or when explicitly requested. Use the [task template](../templates/task.md). Questions, brainstorming, small edits, and repeated unchanged checks normally need no task or checkpoint. Use stable descriptive filenames; do not move files as their status changes.

| Status | Meaning |
| --- | --- |
| backlog | Captured idea or request; not scheduled or authorized for implementation merely by being listed |
| ready | Scope is agreed and the work can start |
| in-progress | Work started, including a pause with an actionable next step |
| blocked | Progress requires a specific input or dependency; record the condition |
| done | Acceptance criteria met with evidence; does not imply merge or deployment |
| cancelled | Work was intentionally stopped; retain why and useful findings |

Typical flow is backlog → ready → in-progress → done, with blocked work returning to in-progress when unblocked. Reopen a done task only if the same acceptance criteria were not actually met; create a linked follow-up for new scope.

Keep current checkpoint and next step concise. Put meaningful attempts and results in the task, durable facts in the [knowledge base](../knowledge-base/README.md), and code history in Git. Record only summaries of checks; never store secrets, raw command logs, private data, or transcripts. Completed records remain searchable here; archive only when volume justifies it and preserve links.

Select the task by request and branch; do not use a shared global current-task pointer. Multiple sessions must preserve each other's edits. If ownership or the intended task is ambiguous, clarify before modifying it.

For investigations, link to a note in the [research library](../research/README.md) from the task's Research section and link back from the note. Reuse the same research across tasks. Keep the task's next action here and detailed sources and findings in the research note.
