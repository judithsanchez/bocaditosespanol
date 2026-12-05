---
status: complete
last_checked: 2026-12-02
---

# Direct Claude calls and accounting

Question: how can this backend make bounded AI requests and compare costs without retaining source content?

The [official TypeScript SDK](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/typescript) supports direct Messages requests, response usage and explicit retry configuration. We chose direct calls because the host already owns the workflow; this is an architectural choice, not proof that an agent would perform worse.

The [pricing reference](https://platform.claude.com/docs/en/about-claude/pricing), checked 2026-12-02, distinguishes input/output tokens, cache writes by TTL, cache reads, inference geography and additional service charges. Local estimates need a dated rate card and must preserve uncertainty for unsupported combinations. Actual savings require representative valid outputs, not token counts alone.

The [billing guide](https://support.claude.com/en/articles/8977456-how-do-i-pay-for-my-claude-api-usage) makes Console billing the account-level reference; connection interruptions do not establish that a request was free. [Organization usage/cost APIs](https://platform.claude.com/docs/en/manage-claude/usage-cost-api) are separate from ordinary response usage. No organization/admin integration is configured here. A user-reported credit snapshot plus local observed charges cannot account for unrelated usage or purchases.

Installation found `standardwebhooks` 1.4.1 pulling vulnerable `@stablelib/ed25519`; [GHSA-x3ff-w252-2g7j](https://github.com/advisories/GHSA-x3ff-w252-2g7j) identifies the affected versions. Pinning 1.3.0 within the SDK's allowed range removes that dependency path. Local audit then returned to nine existing vulnerabilities. No webhook operation was tested.

Revisit rates and dependency overrides on model/SDK upgrades or before a live trial. Auth, real response metadata, billing reconciliation and output quality remain untested. Implemented scope: [usage guide](../../lib/ai/README.md). Related task: [Claude SDK and local usage](../tasks/claude-usage-tracking.md).
