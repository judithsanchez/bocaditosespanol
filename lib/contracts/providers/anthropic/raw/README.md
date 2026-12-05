# anthropic/raw contracts

Consume full API types through the pinned installed SDK. The inspected mock-spec revision is research evidence, not claimed to match SDK 1.16.0. Local raw Zod schemas validate only accounting fields and the consumed envelope; caller validates task output. No parallel client generation or full-spec vendoring.

[Upstream contract and provenance](../upstream.json) · [All providers](../../README.md)

| File | Schema / export | Type |
| --- | --- | --- |
| [cache-creation.ts](cache-creation.ts) | `anthropicCacheCreationSchema` | `AnthropicCacheCreation` |
| [content-block.ts](content-block.ts) | `anthropicContentBlockSchema` | `AnthropicContentBlock` |
| [message.ts](message.ts) | `anthropicMessageSchema` | `AnthropicMessage` |
| [server-tool-use.ts](server-tool-use.ts) | `anthropicServerToolUseSchema` | `AnthropicServerToolUse` |
| [usage.ts](usage.ts) | `anthropicUsageSchema` | `AnthropicUsage` |
