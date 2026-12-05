---
name: local-ai-preview
description: Run or inspect an explicitly requested local CLI translation preview, preserving shared contracts, transient results and existing comparisons.
---

# Local AI preview

1. Read `.ai/knowledge-base/local-ai-preview.md` and `tools/translation-comparison/README.md`. Distinguish implemented experiments from proposed admin controls.
2. Establish requested provider/model/effort and scope from the user's instructions. Inspect a running comparison first; do not restart it or incur new calls merely to display existing results.
3. Check installed CLI help/model availability and supported authentication status. Never read or print credential files, silently switch to API billing, or substitute another model. If login is needed, direct the user through the tool's normal sign-in flow.
4. Reuse the versioned translation prompt, input and output schemas. Keep source text/results in memory; use ephemeral CLI sessions. Do not give translation runs repository-editing tools, unrelated project context or automatic retry authority.
5. Run the documented command only when a new run is requested. The current Codex experiment requires a finished live port-4320 comparison. If that prerequisite is absent, explain that recreating it starts three API calls; do not launch them merely to satisfy the prerequisite without authorization.
6. Validate output shape, exact sentence IDs/order and completeness. Refusal/null output is not successful translation merely because its schema is valid.
7. Show the comparison with time, usage and known billing basis. Distinguish agent-harness overhead from model-only performance. Do not invent subscription dollar costs or debit them from the Claude API ledger.
8. Record only sanitized findings and numeric evidence. The accepted design permits admin-only lyrics/translation persistence, but the current comparison runner remains transient. Do not add a database writer implicitly when running a preview. Never publish admin results to users or dictionary storage; commit/push still require a request. Keep successful prior results intact.
