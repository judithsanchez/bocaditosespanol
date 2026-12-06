import type { PrismaClient } from '../generated/prisma/client';
import {
	decompositionInputSchema,
	type DecompositionInput,
} from '../contracts/dictionary/decomposition';
import { savedTokenRunSchema } from '../contracts/token-run/review';
import { lexicalKey } from '../contracts/shared/lexical-key';
import { stableId } from './identity';
export class DictionaryDecompositionRepository {
	constructor(private readonly db: PrismaClient) {}
	async save(inputs: DecompositionInput[], origin: 'MORPHOLOGY' | 'SAVED_RUN') {
		const values = inputs.map((v) => decompositionInputSchema.parse(v));
		return this.db.$transaction(
			async (tx) => {
				await tx.$executeRaw`SELECT pg_advisory_xact_lock(572911)`;
				for (const value of values) {
					const formKey = lexicalKey(value.form).replace(/[‘’]/gu, "'");
					const parts = value.components.map((p) => ({ ...p, lemma: lexicalKey(p.lemma) }));
					const id = stableId(['dictionary-decomposition', formKey, parts]);
					const targets = await tx.dictionaryEntry.findMany({
						where: { state: 'ACCEPTED', lemmaKey: { in: parts.map((p) => p.lemma) } },
						select: { id: true, lemmaKey: true, partOfSpeech: true },
					});
					const components = parts.map((p, position) => {
						const matches = targets.filter(
							(e) => e.lemmaKey === p.lemma && e.partOfSpeech === p.partOfSpeech,
						);
						return { ...p, position, entryId: matches.length === 1 ? matches[0].id : null };
					});
					const state =
						value.direct && components.every((p) => p.entryId !== null) ? 'ACCEPTED' : 'CANDIDATE';
					// Preserve prior review decisions. Repeated observations never overwrite them.
					await tx.dictionaryDecomposition.upsert({
						where: { id },
						update: {},
						create: { id, formKey, state, origin, components: { create: components } },
					});
				}
				return values.length;
			},
			{ timeout: 60000 },
		);
	}
	async backfill() {
		let cursor: string | undefined;
		let runs = 0,
			groups = 0;
		for (;;) {
			const rows = await this.db.adminTokenRun.findMany({
				where: cursor ? { id: { gt: cursor } } : {},
				orderBy: { id: 'asc' },
				take: 25,
				select: { id: true, snapshot: true },
			});
			if (!rows.length) break;
			for (const row of rows) {
				const saved = savedTokenRunSchema.parse(row.snapshot);
				const inputs = saved.result.words.flatMap((w) =>
					w.decompositions
						.filter((d) => d.length >= 2)
						.map((d) => ({
							form: w.form,
							direct:
								w.origin === 'SOURCE' &&
								w.standardForms.length === 1 &&
								w.standardForms[0] === w.form,
							components: d.map(({ lemma, partOfSpeech }) => ({ lemma, partOfSpeech })),
						})),
				);
				groups += await this.save(inputs, 'SAVED_RUN');
				runs++;
			}
			cursor = rows[rows.length - 1].id;
		}
		return {
			runs,
			observations: groups,
			accepted: await this.db.dictionaryDecomposition.count({ where: { state: 'ACCEPTED' } }),
			candidates: await this.db.dictionaryDecomposition.count({ where: { state: 'CANDIDATE' } }),
		};
	}
}
