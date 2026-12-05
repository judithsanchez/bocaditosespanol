# anthropic contracts

Consume full API types through the pinned installed SDK. The inspected mock-spec revision is research evidence, not claimed to match SDK 1.16.0. Local raw Zod schemas validate only accounting fields and the consumed envelope; caller validates task output. No parallel client generation or full-spec vendoring.

[Upstream contract and provenance](upstream.json) · [All providers](../README.md)

- [raw/](raw/README.md)

| File | Schema / export | Type |
| --- | --- | --- |
| [sdk-types.ts](sdk-types.ts) | Official SDK re-exports | `Message`, `MessageCreateParamsNonStreaming`, `ContentBlock`, `Usage` |
