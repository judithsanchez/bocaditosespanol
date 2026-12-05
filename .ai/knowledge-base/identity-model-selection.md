# Identity recovery: model and execution selection

Owner decision recorded 2026-12-05 after reviewing the [round-1 comparison](../tasks/contextual-identity-comparison.md).

## Accepted preference

**Sonnet 5.5 is the preferred model for round-1 identity recovery.** The owner selected it as the winner, especially for retaining both the name-related and ordinary lexical possibilities of a shortened form. This is the owner's assessment of this comparison, not a universal accuracy claim. Do not discard the ordinary lexical candidate just because an occurrence uses the spelling as a name.

This token identity step is **admin-only song preprocessing**. Learners never trigger it; they consume already processed material. This does not change the separate user-triggered translation API path.

Prefer an installed, authenticated **local AI tool offering Sonnet 5.5**. If unavailable, use another configured local AI tool/model capable of the required structured output and semantic validation. Codex is a demonstrated fallback route. Record the actual tool/model/effort for every run; do not label a fallback as Sonnet. The preference does not require a particular fallback model ordering or an automatic paid API fallback. Direct API remains available for explicit comparisons/admin use.

Local means a headless CLI on the admin computer, normally sending inputs to its cloud provider and consuming its subscription allowance. It is not offline inference.

## Identity versus dictionary meaning

- A contextual name reading and an ordinary lexical entry with the same spelling are separate identities.
- Non-AI followup looks up proposed standard forms and lemmas even when a candidate is a proper name.
- For example, the lexical entry for navaja can supply a knife/razor meaning without making that the translation of a character's name.
- Preserve source-backed lexical alternatives and their POS independently. Neither a name classification nor a shared spelling proves that two meanings should merge.
- Lookup can return meanings when the provider has coverage; it does not guarantee completeness or accept a proposed spelling relationship automatically.

## Evidence and implementation boundary

All models returned 18 forms and 47 occurrence decisions with valid structure/references. Sonnet API: 35.147s / estimated USD 0.081292; Opus API: 68.316s / USD 0.191384; Codex gpt-6.1-sol low: 89.630s / subscription dollar cost unavailable.

The winning Sonnet result was obtained through the direct API. Sonnet through a local CLI has **not** been verified as equivalent or successfully executed here. The Codex headless round-1 comparison is verified. Automatic local-tool selection, admin access enforcement, durable preprocessing and accepted dictionary reconciliation remain unimplemented.

The existing followup planner deduplicates candidate standard forms/lemmas for ordinary lookup. The review projection still needs to preserve independent name and lexical identities consistently when provider evidence and AI name candidates overlap; this decision must not be mistaken for completed acceptance logic.
