import { DictionaryDecompositionRepository } from '../../database/DictionaryDecompositionRepository';
import { applyOwnerCorrections } from './owner-corrections';
import { processTokens, type TokenRunPorts } from './coordinator';
import { DictionaryRepository } from '../../database/DictionaryRepository';
import { prepareSource } from '../song/source';
import { sourceInputSchema, type SourceInput } from '../../contracts/source/input';
import { tokenRunResultSchema } from '../../contracts/token-run/result';
import { lexicalKey } from '../../contracts/shared/lexical-key';

/** Accepted database facts precede all external work. Original contexts remain unchanged. */
export async function processTokensWithDictionary(
	root: string,
	input: SourceInput,
	ports: TokenRunPorts,
	db: DictionaryRepository,
) {
	const owner = await applyOwnerCorrections(sourceInputSchema.parse(input), db);
	input = owner.input;
	const source = prepareSource(sourceInputSchema.parse(input));
	const forms = [
		...new Set(
			source.occurrences.filter((o) => !o.displayOnlyReason).map((o) => lexicalKey(o.surface)),
		),
	];
	ports.progress('database', 'Looking up accepted dictionary records');
	const known = await db.lookup(forms);
	for (const [form, word] of owner.completed) known.set(form, word);
	const missing = forms.filter((f) => !known.has(f));
	const processed = missing.length
		? await processTokens(root, input, {
				...ports,
				skipForms: new Set(known.keys()),
				lookupKnown: (forms) => db.lookup(forms),
			})
		: null;
	const stored = processed ? await db.save(processed.persistence) : null;
	if (processed)
		await new DictionaryDecompositionRepository(db.client).save(
			processed.dictionaryDecompositions,
			'MORPHOLOGY',
		);
	const words = [...(processed?.result.words ?? []), ...known.values()].map((w) => ({
		...w,
		occurrenceIds: source.occurrences
			.filter((o) => !o.displayOnlyReason && lexicalKey(o.surface) === w.form)
			.map((o) => o.occurrenceId),
	}));
	words.sort((a, b) => forms.indexOf(a.form) - forms.indexOf(b.form));
	const count = (state: string) => words.filter((w) => w.state === state).length;
	const counts = {
		ready: count('READY'),
		names: count('NAME'),
		nonLexical: count('NON_LEXICAL'),
		review: count('REVIEW'),
		retry: count('RETRY'),
	};
	const errors = processed?.errors ?? [];
	const result = tokenRunResultSchema.parse({
		version: 'token-run-v1',
		state: counts.review || counts.retry || errors.length ? 'NEEDS_ATTENTION' : 'READY',
		words,
		counts,
		excludedOccurrences: source.occurrences.filter((o) => o.displayOnlyReason).length,
	});
	ports.progress('complete', `${known.size} dictionary hits; ${missing.length} forms processed`);
	return {
		result,
		source,
		identity: processed?.identity ?? [],
		review: processed?.review ?? [],
		errors,
		vocabulary: processed?.vocabulary ?? null,
		database: { hitForms: known.size, processedForms: missing.length, stored },
	};
}
