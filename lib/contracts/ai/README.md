# ai

Content-free Claude request, usage and ledger contracts

[All contracts](../README.md)

| File | Schema / helper | Type |
| --- | --- | --- |
| [balance-event.ts](balance-event.ts) | `balanceEventSchema` | `BalanceEvent` |
| [event-base.ts](event-base.ts) | `eventBase` | — |
| [finished-event.ts](finished-event.ts) | `finishedEventSchema` | `FinishedEvent` |
| [geography.ts](geography.ts) | `geographySchema` | `Geography` |
| [integer.ts](integer.ts) | `integer` | `Integer` |
| [model-id.ts](model-id.ts) | `modelId` | `ModelId` |
| [operation.ts](operation.ts) | `operation` | `Operation` |
| [outcome.ts](outcome.ts) | `outcomeSchema` | `Outcome` |
| [request-meta.ts](request-meta.ts) | `requestMetaSchema` | `RequestMeta` |
| [reuse-event.ts](reuse-event.ts) | `reuseEventSchema` | `ReuseEvent` |
| [speed.ts](speed.ts) | `speedSchema` | `Speed` |
| [started-event.ts](started-event.ts) | `startedEventSchema` | `StartedEvent` |
| [tier.ts](tier.ts) | `tierSchema` | `Tier` |
| [timestamp.ts](timestamp.ts) | `timestamp` | `Timestamp` |
| [usage-event.ts](usage-event.ts) | `usageEventSchema` | `UsageEvent` |
| [usage.ts](usage.ts) | `usageSchema` | `TokenUsage` |
| [validation-event.ts](validation-event.ts) | `validationEventSchema` | `ValidationEvent` |

`index.ts` re-exports this folder; implementation files import specific modules.
