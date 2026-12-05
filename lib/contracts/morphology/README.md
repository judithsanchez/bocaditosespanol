# morphology

Apertium/UniMorph analyses, paradigms and conservative candidate imports

[All contracts](../README.md)

| File | Schema / helper | Type |
| --- | --- | --- |
| [candidate-evidence.ts](candidate-evidence.ts) | `evidenceSchema` | `Evidence` |
| [candidate-exclusions.ts](candidate-exclusions.ts) | `candidateExclusionsSchema` | `CandidateExclusions` |
| [candidate-source.ts](candidate-source.ts) | `candidateSourceSchema` | `CandidateSource` |
| [candidate-spelling.ts](candidate-spelling.ts) | `spelling` | `Spelling` |
| [candidate.ts](candidate.ts) | `morphologyCandidateSchema` | `MorphologyCandidate` |
| [candidates.ts](candidates.ts) | `morphologyCandidatesSchema` | `MorphologyCandidates` |
| [form-morphology-state.ts](form-morphology-state.ts) | `formMorphologyStateSchema` | `FormMorphologyState` |
| [form-morphology.ts](form-morphology.ts) | `formMorphologySchema` | `FormMorphology` |
| [lemma-key.ts](lemma-key.ts) | `lemmaKey` | — |
| [lemma-paradigm-state.ts](lemma-paradigm-state.ts) | `lemmaParadigmStateSchema` | `LemmaParadigmState` |
| [lemma-paradigm.ts](lemma-paradigm.ts) | `lemmaParadigmSchema` | `LemmaParadigm` |
| [lemma-reference.ts](lemma-reference.ts) | `lemmaReferenceSchema` | `LemmaReference` |
| [morph-component.ts](morph-component.ts) | `morphComponentSchema` | `MorphComponent` |
| [nonempty.ts](nonempty.ts) | `nonempty` | `Nonempty` |
| [paradigm-form.ts](paradigm-form.ts) | `paradigmFormSchema` | `ParadigmForm` |
| [provenance.ts](provenance.ts) | `morphologyReportProvenanceSchema` | `MorphologyReportProvenance` |
| [report.ts](report.ts) | `morphologyReportSchema` | `MorphologyReport` |
| [request.ts](request.ts) | `morphologyReportRequestsSchema` | `MorphologyReportRequests` |
| [strings.ts](strings.ts) | `strings` | `Strings` |
| [summary.ts](summary.ts) | `morphologyReportSummarySchema` | `MorphologyReportSummary` |
| [tool-analysis.ts](tool-analysis.ts) | `toolAnalysisSchema` | `ToolAnalysis` |
| [tool-result-state.ts](tool-result-state.ts) | `toolResultStateSchema` | `ToolResultState` |
| [tool-result-tool.ts](tool-result-tool.ts) | `toolResultToolSchema` | `ToolResultTool` |
| [tool-result.ts](tool-result.ts) | `toolResultSchema` | `ToolResult` |
| [unimorph-lookup.ts](unimorph-lookup.ts) | `unimorphLookupSchema` | `UnimorphLookup` |

`index.ts` re-exports this folder; implementation files import specific modules.

| [tag-issue.ts](tag-issue.ts) | `morphologyTagIssueSchema` | `MorphologyTagIssue` |
