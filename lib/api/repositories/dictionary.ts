import { resolveWordLinks, wordLookupKey } from '../../database/word-links';
import type { Prisma, PrismaClient } from '../../generated/prisma/client';
import type { DictionaryQuery } from '../../contracts/api/dictionary-query';
import type { PageQuery } from '../../contracts/api/pagination';
import { lexicalKey } from '../../contracts/shared/lexical-key';
import { after, keyset, page } from '../pagination';
import { notFound } from '../errors';
const evidence = (xs: Array<{ retrievedAt: Date } & Record<string, unknown>>) =>
	xs.map((x) => ({ ...x, retrievedAt: x.retrievedAt.toISOString() }));
const ids = (xs: Array<{ id: string }>) => xs.map((x) => x.id);
const identitySelect = {
	id: true,
	language: true,
	lemma: true,
	partOfSpeech: true,
	homographIndex: true,
	state: true,
} satisfies Prisma.DictionaryEntrySelect;
export class DictionaryReads {
	constructor(
		private readonly db: PrismaClient,
		private readonly admin: boolean,
	) {}
	private get accepted() {
		return this.admin ? {} : { state: 'ACCEPTED' as const };
	}
	async require(id: string) {
		return (
			(await this.db.dictionaryEntry.findFirst({
				where: { id, ...this.accepted },
				select: identitySelect,
			})) ?? notFound()
		);
	}
	async list(
		q: DictionaryQuery & { state?: 'CANDIDATE' | 'ACCEPTED' | 'REJECTED' },
		form?: string,
	) {
		const links = form
			? (await resolveWordLinks(this.db, [form], this.admin, this.admin)).get(wordLookupKey(form))
			: undefined;
		const rows = await this.db.dictionaryEntry.findMany({
			where: {
				...after(q),
				...this.accepted,
				...(this.admin && q.state ? { state: q.state } : {}),
				...(q.q ? { lemmaKey: { contains: lexicalKey(q.q) } } : {}),
				...(q.partOfSpeech ? { partOfSpeech: q.partOfSpeech } : {}),
				...(links ? { AND: [{ id: { in: links.entryIds } }] } : {}),
			},
			select: identitySelect,
			...keyset(q),
		});
		return page(
			rows.map(({ language, ...r }) => r),
			q,
		);
	}
	async decompositions(form: string) {
		return (
			(await resolveWordLinks(this.db, [form], this.admin, this.admin)).get(wordLookupKey(form))
				?.decompositions ?? []
		);
	}
	async detail(id: string) {
		const identity = await this.require(id);
		const r = await this.db.dictionaryEntry.findUniqueOrThrow({
			where: { id },
			include: {
				morphology: { include: { evidence: true } },
				enrichment: { include: { evidence: true }, orderBy: { stage: 'asc' } },
				_count: {
					select: {
						senses: { where: this.accepted },
						analyses: true,
						variants: { where: this.accepted },
						formations: { where: this.accepted },
						outgoingRelations: {
							where: {
								...this.accepted,
								...(!this.admin ? { target: { state: 'ACCEPTED' } } : {}),
							},
						},
						incomingRelations: {
							where: {
								...this.accepted,
								...(!this.admin ? { source: { state: 'ACCEPTED' } } : {}),
							},
						},
					},
				},
			},
		});
		return {
			identity,
			createdAt: r.createdAt.toISOString(),
			updatedAt: r.updatedAt.toISOString(),
			morphology: r.morphology
				? {
						id: r.morphology.id,
						entryId: id,
						coverage: r.morphology.coverage,
						importedAnalysisCount: r.morphology.importedAnalysisCount,
						schemaVersion: r.morphology.schemaVersion,
						importedAt: r.morphology.importedAt.toISOString(),
						evidenceIds: ids(r.morphology.evidence),
					}
				: null,
			enrichment: r.enrichment.map((e) => ({
				stage: e.stage,
				state: e.state,
				completedAt: e.completedAt?.toISOString() ?? null,
				evidenceIds: ids(e.evidence),
			})),
			counts: r._count,
		};
	}
	async senses(id: string, q: PageQuery) {
		await this.require(id);
		const rows = await this.db.sense.findMany({
			where: {
				entryId: id,
				...after(q),
				...this.accepted,
				deletedAt: null,
				translations: { some: { deletedAt: null } },
			},
			...keyset(q),
			include: {
				translations: { where: { deletedAt: null }, orderBy: { displayOrder: 'asc' } },
				usage: { include: { regions: true, evidence: true }, orderBy: { id: 'asc' } },
				comparisons: { include: { evidence: true }, orderBy: { id: 'asc' } },
				evidence: true,
			},
		});
		return page(
			rows.map((s) => ({
				id: s.id,
				entryId: id,
				displayOrder: s.displayOrder,
				state: s.state,
				meaningKind: s.meaningKind,
				lexicalProperties: s.lexicalProperties,
				englishTranslations: s.translations.map((t) => t.text),
				usage: s.usage.map((u) => ({
					id: u.id,
					geographicScope: u.geographicScope,
					registers: u.registers,
					slang: u.slang,
					regionIds: ids(u.regions),
					evidenceIds: ids(u.evidence),
				})),
				comparisons: s.comparisons.map((c) => ({
					id: c.id,
					englishWord: c.englishWord,
					cognate: c.cognate,
					falseFriend: c.falseFriend,
					evidenceIds: ids(c.evidence),
				})),
				evidenceIds: ids(s.evidence),
				evidence: evidence(s.evidence),
			})),
			q,
		);
	}
	async analyses(id: string, q: PageQuery & { form?: string }) {
		await this.require(id);
		const rows = await this.db.formAnalysis.findMany({
			where: {
				entryId: id,
				...after(q),
				...(q.form ? { form: { spellingKey: lexicalKey(q.form) } } : {}),
			},
			...keyset(q),
			include: { form: true, varieties: true, evidence: true },
		});
		return page(
			rows.map((r) => ({
				id: r.id,
				entryId: id,
				formId: r.formId,
				revisionId: r.revisionId,
				grammar: r.grammar,
				varietyIds: ids(r.varieties),
				evidenceIds: ids(r.evidence),
				spelling: r.form.spelling,
				varieties: r.varieties,
				evidence: evidence(r.evidence),
			})),
			q,
		);
	}
	async variants(id: string, q: PageQuery) {
		await this.require(id);
		const rows = await this.db.spellingVariant.findMany({
			where: {
				entryId: id,
				...after(q),
				...this.accepted,
				...(!this.admin
					? { OR: [{ target: { isNot: null } }, { targetFormation: { state: 'ACCEPTED' } }] }
					: {}),
			},
			...keyset(q),
			include: {
				form: true,
				senses: { where: !this.admin ? { sense: { state: 'ACCEPTED' } } : {} },
				evidence: true,
			},
		});
		const result = page(rows, q);
		return {
			...result,
			items: result.items.map((r) => ({
				variant: {
					id: r.id,
					entryId: id,
					formId: r.formId,
					targetAnalysisId: r.targetAnalysisId,
					targetFormationId: r.targetFormationId,
					kind: r.kind,
					state: r.state,
					senseIds: r.senses.map((s) => s.senseId),
					evidenceIds: ids(r.evidence),
				},
				spelling: r.form.spelling,
				evidence: evidence(r.evidence),
			})),
		};
	}
	async formations(id: string, q: PageQuery) {
		await this.require(id);
		const rows = await this.db.formationAnalysis.findMany({
			where: { entryId: id, ...after(q), ...this.accepted },
			...keyset(q),
			include: {
				form: true,
				senses: { where: !this.admin ? { sense: { state: 'ACCEPTED' } } : {} },
				evidence: true,
			},
		});
		return page(
			rows.map((r) => ({
				id: r.id,
				entryId: id,
				formId: r.formId,
				kind: r.kind,
				state: r.state,
				grammar: r.grammar,
				senseIds: r.senses.map((s) => s.senseId),
				evidenceIds: ids(r.evidence),
				spelling: r.form.spelling,
				evidence: evidence(r.evidence),
			})),
			q,
		);
	}
	async relations(id: string, q: PageQuery) {
		await this.require(id);
		const rows = await this.db.entryRelation.findMany({
			where: {
				AND: [
					{ OR: [{ sourceEntryId: id }, { targetEntryId: id }] },
					after(q),
					this.accepted,
					...(!this.admin
						? [{ source: { state: 'ACCEPTED' as const }, target: { state: 'ACCEPTED' as const } }]
						: []),
				],
			},
			...keyset(q),
			include: { evidence: true },
		});
		return page(
			rows.map((r) => ({
				id: r.id,
				relation: {
					sourceEntryId: r.sourceEntryId,
					targetEntryId: r.targetEntryId,
					kind: r.kind,
					state: r.state,
					evidenceIds: ids(r.evidence),
				},
				evidence: evidence(r.evidence),
			})),
			q,
		);
	}
	async regions(q: PageQuery) {
		return page(await this.db.region.findMany({ ...keyset(q), where: after(q) }), q);
	}
	async evidence(id: string, q: PageQuery) {
		await this.require(id);
		const rows = await this.db.sourceEvidence.findMany({
			where: {
				...after(q),
				OR: [
					{ senses: { some: { entryId: id, ...this.accepted } } },
					{ morphology: { some: { entryId: id } } },
					{ analyses: { some: { entryId: id } } },
					{ enrichment: { some: { entryId: id } } },
					{ variants: { some: { entryId: id, ...this.accepted } } },
					{ formations: { some: { entryId: id, ...this.accepted } } },
					{ usage: { some: { sense: { entryId: id, ...this.accepted } } } },
					{ comparisons: { some: { sense: { entryId: id, ...this.accepted } } } },
					{
						relations: {
							some: {
								AND: [
									this.accepted,
									{ OR: [{ sourceEntryId: id }, { targetEntryId: id }] },
									...(!this.admin
										? [
												{
													source: { state: 'ACCEPTED' as const },
													target: { state: 'ACCEPTED' as const },
												},
											]
										: []),
								],
							},
						},
					},
				],
			},
			...keyset(q),
		});
		return page(
			evidence(rows).map((r, i) => ({ ...r, id: rows[i].id })),
			q,
		);
	}
}
