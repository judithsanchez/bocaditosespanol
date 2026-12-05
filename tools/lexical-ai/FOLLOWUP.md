> Historical experiment. The independent [one-run tool](../token-run/README.md) supersedes this harness. Existing in-memory views may still show the earlier v2 broad-review proposal; broad review is no longer an active workflow.

# Recovered-word followup

Run `node tools/lexical-ai/followup-server.cjs`, then open http://127.0.0.1:4324/.

Requires the song inspector on 4318 and completed in-memory Sonnet identity comparison on 4323. Startup performs ordinary provider lookups only. Results and source text stay in memory; ignored build files contain compiled code only. Restart loses results and repeats preparation.

Views: Before / after, AI additions, Broader review preview. The last view exposes the exact prompt and batches without executing them. Proper names and other standalone readings are labeled separately. Provider failures remain visible and are not automatically sent to AI as lexical gaps.

Explicit local POST endpoints `/run-targeted` and `/run-broad` require Origin `http://127.0.0.1:4324` and `X-Lexical-Followup: 1`. Each permits one run per server lifetime. Both use the configured headless Codex fallback with native JSON Schema and semantic validation. The preferred local Claude route was unavailable in this session. A final ordinary provider pass runs only for additional lookup targets returned by completed reviews; it never recursively invokes AI.

No accepted-dictionary writes. AI proposals still require reconciliation/acceptance. Broad payload excludes sentences, conjugation tables and proper-name identities; learner/commonness estimates are not corpus measurements. Current preparation does not include earlier AI proposals as accepted senses. Production admin authorization, durable accepted-review reuse and provider retry reliability remain separate work.

Verified 2026-12-05: targeted check completed; broad review prepared only. Preserve the running server while inspecting results.
