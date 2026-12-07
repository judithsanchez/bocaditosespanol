import { apertiumKnownTagSchema } from '../contracts/providers/apertium/tags';
import { unimorphKnownTagSchema } from '../contracts/providers/unimorph/tags';
import type { FormMorphology } from '../contracts/morphology/form-morphology';
import type { LemmaParadigm } from '../contracts/morphology/lemma-paradigm';
import type { ToolAnalysis } from '../contracts/morphology/tool-analysis';
import {
	morphologyTagIssueSchema,
	type MorphologyTagIssue,
} from '../contracts/morphology/tag-issue';

/** Deduplicated review queue, containing tag codes and counts only. */
export function summarizeMappingIssues(
	forms: FormMorphology[],
	paradigms: LemmaParadigm[],
): MorphologyTagIssue[] {
	const issues = new Map<string, MorphologyTagIssue>(),
		seen = new Set<string>();
	const visit = (
		tool: 'APERTIUM' | 'UNIMORPH',
		form: string,
		analyses: ToolAnalysis[],
		unmapped: string[],
	) => {
		const known = tool === 'APERTIUM' ? apertiumKnownTagSchema : unimorphKnownTagSchema;
		const add = (native: string, tags: string[], conflicts: string[]) => {
			const reading = JSON.stringify([tool, form, native]);
			if (seen.has(reading)) return;
			seen.add(reading);
			for (const tag of new Set(tags)) {
				const reason = !known.safeParse(tag).success
					? 'UNRECOGNIZED_TAG'
					: conflicts.includes(tag)
						? 'CONFLICTING_FEATURES'
						: 'UNMAPPED_FEATURE';
				const key = JSON.stringify([tool, tag, reason]);
				const issue = issues.get(key) || { tool, tag, reason, readings: 0 };
				issue.readings++;
				issues.set(key, issue);
			}
		};
		for (const a of analyses)
			add(
				a.native,
				a.components.flatMap((c) => c.unmappedTags),
				a.components.flatMap((c) => c.conflictingTags),
			);
		for (const native of unmapped)
			add(
				native,
				tool === 'APERTIUM'
					? Array.from(native.matchAll(/<([^<>]+)>/gu), (m) => m[1])
					: native.split('\t').slice(1).join('\t').split(';'),
				[],
			);
	};
	for (const f of forms)
		for (const s of f.sources) visit(s.tool, f.form, s.analyses, s.unmappedAnalyses);
	for (const p of paradigms)
		for (const f of p.forms) visit(p.tool, f.form, f.analyses, f.unmappedAnalyses);
	return [...issues.values()]
		.map((i) => morphologyTagIssueSchema.parse(i))
		.sort(
			(a, b) =>
				a.tool.localeCompare(b.tool) ||
				a.tag.localeCompare(b.tag) ||
				a.reason.localeCompare(b.reason),
		);
}
