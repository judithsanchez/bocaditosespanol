# Translation model selection

Recorded 2026-12-05 using the [executed comparison](../tasks/translation-model-comparison.md) and owner review. Shared project learning; no new API run.

## Working decision

Prefer **Sonnet 5.5 (`claude-sonnet-5-5`)** for the contextual/literal sentence translation step. The owner judged its displayed translations excellent. This is the current model preference, not an implemented production orchestrator setting or an independently certified perfect translation.

Do not use **Haiku 5.5** for this full-song translation workflow for now: it withheld all 76 translations, citing copyright, despite returning schema-valid JSON. This establishes a failure to complete this request, not poor Spanish ability or unsuitability for every AI task. Revisit only if task scope/model behavior materially changes; do not rerun or try to defeat the refusal automatically.

**Opus 5.5** translated all sentences but showed no established quality benefit sufficient to justify its higher cost and latency in this comparison. Keep future targeted model selection separate from a default fallback policy; no automatic Opus retry is approved by this note.

## Observed evidence

Identical prompt, 76 prepared sentences from one song, native JSON-schema output, medium effort, parallel one-shot requests, no retries.

| Model | Completed translations | Full-request time | Estimated USD |
| --- | --- | --- | --- |
| Haiku 5.5 | 0 / 76 | 26.900 s | 0.0047285 |
| Sonnet 5.5 | 76 / 76 | 31.504 s | 0.070530 |
| Opus 5.5 | 76 / 76 | 52.908 s | 0.146160 |

Sonnet took about **40% less time** and cost about **52% less** than Opus in this run. Timing includes network and possible schema compilation. Costs are token-based estimates, not invoice reconciliation. One song and one request per model do not establish universal accuracy or performance rankings.

## Reusable lessons

- Schema-valid output is not necessarily a successful task: check whether requested translations were actually supplied.
- Separate refusal/unavailable output from linguistic review flags. Haiku used INCOMPLETE_TEXT for refusals; that is not evidence of defective lyrics.
- Preserve contextual and literal translations as distinct outputs; human review of nuance remains valuable even when the response is complete.
- Retain the prompt version, model, request settings and content-free numeric evidence. Do not persist the song or translations with this learning.

## Runtime selection — 2026-12-06

Owner confirmed: when both APP_ENV=dev and APP_MODE=admin, automatic song translation uses GPT-6.2 Astra low and saves admin history. Other combinations use the selected Sonnet API model without translation DB persistence. The earlier Sonnet preference applies to the API path, not the dev/admin subscription path. See [automatic translation task](../tasks/automatic-song-translation.md).
