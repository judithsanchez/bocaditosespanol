import { resolveWordLinks, wordLookupKey } from './word-links';
import { Prisma, type PrismaClient } from '../generated/prisma/client';
import { dictionaryBatchSchema } from '../contracts/persistence/batch';
import { dictionaryWriteSchema, type DictionaryWrite } from '../contracts/dictionary/write';
import { fingerprint, stableId } from './identity';
import type { TokenRunWord } from '../contracts/token-run/result';
import { lexicalKey } from '../contracts/shared/lexical-key';

export class DictionaryRepository {
	constructor(readonly client: PrismaClient) {}
	async save(input: unknown) {
		const batch = dictionaryBatchSchema.parse(input);
		return this.client.$transaction(
			async (tx) => {
				await tx.$executeRaw`SELECT pg_advisory_xact_lock(572911)`;
				await tx.sourceEvidence.createMany({
					data: batch.evidence.map((e) => ({ ...e, retrievedAt: new Date(e.retrievedAt) })),
					skipDuplicates: true,
				});
				await tx.dictionaryEntry.createMany({
					data: batch.entries.map((e) => ({ ...e.identity, lemmaKey: e.identity.lemma })),
					skipDuplicates: true,
				});
				// Programmatic evidence can establish an identity previously only proposed by AI.
				const acceptedIds = batch.entries
					.filter((e) => e.identity.state === 'ACCEPTED')
					.map((e) => e.identity.id);
				await tx.dictionaryEntry.updateMany({
					where: { id: { in: acceptedIds }, state: 'CANDIDATE' },
					data: { state: 'ACCEPTED' },
				});
				const forms = new Map(
					batch.entries
						.flatMap((e) => e.forms)
						.map((f) => [f.id, { ...f, spellingKey: f.spelling }]),
				);
				const chunks = <T>(xs: T[]) =>
					Array.from({ length: Math.ceil(xs.length / 500) }, (_, i) =>
						xs.slice(i * 500, i * 500 + 500),
					);
				for (const data of chunks([...forms.values()]))
					await tx.writtenForm.createMany({ data, skipDuplicates: true });
				const links = {
					_SenseEvidence: [] as string[][],
					_MorphologyEvidence: [] as string[][],
					_AnalysisEvidence: [] as string[][],
				};
				for (const entry of batch.entries) {
					const entryId = entry.identity.id;
					if (entry.morphology) {
						const { evidenceIds, ...r } = entry.morphology;
						await tx.morphologyRevision.upsert({
							where: { entryId },
							create: { ...r, importedAt: new Date(r.importedAt) },
							update: {},
						});
						links._MorphologyEvidence.push(...evidenceIds.map((e) => [r.id, e]));
					}
					const existing = await tx.sense.findMany({
						where: { entryId },
						select: { id: true, displayOrder: true },
					});
					const seen = new Set(existing.map((s) => s.id));
					let order = Math.max(-1, ...existing.map((s) => s.displayOrder)) + 1;
					for (const sense of entry.senses) {
						if (!seen.has(sense.id)) {
							const { englishTranslations, usage, comparisons, evidenceIds, ...data } = sense;
							await tx.sense.create({
								data: {
									...data,
									displayOrder: order++,
									lexicalProperties: data.lexicalProperties as Prisma.InputJsonValue,
									translations: {
										create: englishTranslations.map((text, displayOrder) => ({
											id: stableId(['translation', sense.id, text]),
											language: 'en',
											text,
											translationKey: text.normalize('NFC').toLowerCase(),
											displayOrder,
										})),
									},
								},
							});
							seen.add(sense.id);
						}
						links._SenseEvidence.push(...sense.evidenceIds.map((e) => [sense.id, e]));
					}
					for (const data of chunks(
						entry.analyses.map(({ evidenceIds, varietyIds, ...a }) => ({
							...a,
							grammar: a.grammar as Prisma.InputJsonValue,
							analysisKey: fingerprint([a.grammar, varietyIds]),
						})),
					))
						await tx.formAnalysis.createMany({ data, skipDuplicates: true });
					links._AnalysisEvidence.push(
						...entry.analyses.flatMap((a) => a.evidenceIds.map((e) => [a.id, e])),
					);
					if (entry.morphology)
						await tx.morphologyRevision.update({
							where: { entryId },
							data: { importedAnalysisCount: await tx.formAnalysis.count({ where: { entryId } }) },
						});
					for (const e of entry.enrichment)
						await tx.entryEnrichment.upsert({
							where: { entryId_stage: { entryId, stage: e.stage } },
							create: { entryId, stage: e.stage, state: e.state, completedAt: e.completedAt },
							update: {},
						});
				}
				// Table names are a fixed internal allowlist; every value is parameterized.
				for (const [table, rows] of Object.entries(links))
					for (const group of chunks(rows))
						await tx.$executeRaw(
							Prisma.sql`INSERT INTO ${Prisma.raw('"' + table + '"')} ("A","B") VALUES ${Prisma.join(group.map(([a, b]) => Prisma.sql`(${a}::uuid,${b}::uuid)`))} ON CONFLICT DO NOTHING`,
						);
				await tx.recoveryProposal.createMany({ data: batch.proposals, skipDuplicates: true });
				return {
					entries: batch.entries.length,
					analyses: batch.entries.reduce((n, e) => n + e.analyses.length, 0),
					proposals: batch.proposals.length,
				};
			},
			{ timeout: 180000, maxWait: 10000 },
		);
	}
	async lookup(spellings: string[]): Promise<Map<string, TokenRunWord>> {
		const keys = [...new Set(spellings.map(lexicalKey))];
		if (!keys.length) return new Map();
		const links = await resolveWordLinks(this.client, keys);
		const entryIds = [...new Set([...links.values()].flatMap((link) => link.entryIds))];
		const rows = await this.client.dictionaryEntry.findMany({
			where: {
				state: 'ACCEPTED',
				id: { in: entryIds },
				senses: {
					some: { state: 'ACCEPTED', deletedAt: null, translations: { some: { deletedAt: null } } },
				},
			},
			include: {
				senses: {
					where: {
						state: 'ACCEPTED',
						deletedAt: null,
						translations: { some: { deletedAt: null } },
					},
					orderBy: { displayOrder: 'asc' },
					include: {
						translations: { where: { deletedAt: null }, orderBy: { displayOrder: 'asc' } },
						evidence: true,
					},
				},
				analyses: { include: { form: true, evidence: true, varieties: true } },
				morphology: { include: { evidence: true } },
				enrichment: { include: { evidence: true } },
				variants: {
					where: { state: 'ACCEPTED', targetAnalysisId: { not: null } },
					include: { form: true, evidence: true, senses: true },
				},
			},
		});
		const entries: DictionaryWrite[] = rows.map((r) =>
			dictionaryWriteSchema.parse({
				identity: {
					id: r.id,
					language: r.language,
					lemma: r.lemma,
					partOfSpeech: r.partOfSpeech,
					homographIndex: r.homographIndex,
					state: r.state,
				},
				senses: r.senses.map((s) => ({
					id: s.id,
					entryId: r.id,
					displayOrder: s.displayOrder,
					state: s.state,
					meaningKind: s.meaningKind,
					lexicalProperties: s.lexicalProperties,
					englishTranslations: s.translations.map((t) => t.text),
					usage: [],
					comparisons: [],
					evidenceIds: s.evidence.map((e) => e.id),
				})),
				morphology: r.morphology
					? {
							id: r.morphology.id,
							entryId: r.id,
							coverage: r.morphology.coverage,
							importedAnalysisCount: r.analyses.length,
							schemaVersion: r.morphology.schemaVersion,
							importedAt: r.morphology.importedAt.toISOString(),
							evidenceIds: r.morphology.evidence.map((e) => e.id),
						}
					: null,
				forms: [
					...new Map(
						[...r.analyses.map((a) => a.form), ...r.variants.map((v) => v.form)].map((f) => [
							f.id,
							{ id: f.id, language: f.language, spelling: f.spelling },
						]),
					).values(),
				],
				analyses: r.analyses.map((a) => ({
					id: a.id,
					entryId: r.id,
					formId: a.formId,
					revisionId: a.revisionId,
					grammar: a.grammar,
					varietyIds: a.varieties.map((v) => v.id),
					evidenceIds: a.evidence.map((e) => e.id),
				})),
				variants: r.variants.map((v) => ({
					id: v.id,
					formId: v.formId,
					entryId: r.id,
					targetAnalysisId: v.targetAnalysisId,
					targetFormationId: null,
					kind: v.kind,
					state: v.state,
					senseIds: v.senses
						.filter((s) => r.senses.some((active) => active.id === s.senseId))
						.map((s) => s.senseId),
					evidenceIds: v.evidence.map((e) => e.id),
				})),
				formations: [],
				enrichment: r.enrichment.map((e) => ({
					stage: e.stage,
					state: e.state,
					completedAt: e.completedAt?.toISOString() ?? null,
					evidenceIds: e.evidence.map((e) => e.id),
				})),
			}),
		);
		const result = new Map<string, TokenRunWord>();
		for (const form of keys) {
			const link = links.get(wordLookupKey(form))!;
			const matches = entries.filter((entry) => link.directEntryIds.includes(entry.identity.id));
			const decompositions = link.decompositions
				.filter((d) => d.state === 'ACCEPTED')
				.map((d) =>
					d.components.map((c) => ({
						lemma: c.lemma,
						partOfSpeech: c.partOfSpeech,
						englishMeanings: [
							...new Set(
								entries
									.filter((e) => e.identity.id === c.entryId)
									.flatMap((e) => e.senses.flatMap((s) => s.englishTranslations)),
							),
						],
					})),
				)
				.filter((d) => d.every((c) => c.englishMeanings.length > 0));
			const meanings = [
				...new Set(matches.flatMap((e) => e.senses.flatMap((s) => s.englishTranslations))),
			];
			if (!meanings.length && !decompositions.length) continue;
			const identities = matches.map((e) => ({
				targetId: e.identity.id,
				lemma: e.identity.lemma,
				partOfSpeech: e.identity.partOfSpeech,
				kind: 'LEXICAL' as const,
				nameKind: null,
			}));
			result.set(form, {
				form,
				occurrenceIds: [],
				state: 'READY',
				meanings,
				standardForms: [...new Set([form, ...link.associations.map((a) => a.standardForm)])],
				identities,
				entries: matches.map((e, i) => ({
					target: identities[i],
					role: 'ALTERNATIVE',
					meanings: [...new Set(e.senses.flatMap((s) => s.englishTranslations))],
					origin: 'SOURCE',
				})),
				decompositions,
				reasons: [],
				origin: 'SOURCE',
			});
		}
		return result;
	}
	async counts() {
		const [entries, senses, forms, analyses, proposals] = await Promise.all([
			this.client.dictionaryEntry.count(),
			this.client.sense.count(),
			this.client.writtenForm.count(),
			this.client.formAnalysis.count(),
			this.client.recoveryProposal.count(),
		]);
		return { entries, senses, forms, analyses, proposals };
	}
}
