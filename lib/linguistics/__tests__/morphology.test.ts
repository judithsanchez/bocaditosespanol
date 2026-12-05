import { createHash } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { prepareSource } from '../../pipelines/song/source';
import {
	emptyParadigm,
	lemmaKey,
	lookupApertium,
	lookupUnimorph,
	parseApertium,
	parseUnimorphRow,
	toolResult,
	type LemmaReference,
} from '../adapters';
import { normalizeComponent } from '../grammar';
import { MorphologyService } from '../MorphologyService';

const source = (
	text: string,
	displayOnlySpans: Array<{
		start: number;
		end: number;
		reason: 'FOREIGN_LANGUAGE' | 'VOCALIZATION';
	}> = [],
) =>
	prepareSource({
		text,
		passages: [{ start: 0, end: text.length }],
		segmentationVersion: 'test-v1',
		displayOnlySpans,
	});
const noun = (form: string) =>
	parseApertium([form], [[`${form}/${form}<n><f><sg>`, form]]).get(form)!;

describe('non-AI morphology mapping', () => {
	it('distinguishes indefinite articles from other indefinite determiners', () => {
		expect(
			normalizeComponent('uno', ['det', 'ind', 'm', 'sg'], 'APERTIUM')!.grammar.partOfSpeech,
		).toBe('ARTICLE');
		expect(
			normalizeComponent('alguno', ['det', 'ind', 'm', 'sg'], 'APERTIUM')!.grammar,
		).toMatchObject({
			partOfSpeech: 'DETERMINER',
			determinerType: { state: 'KNOWN', value: 'INDEFINITE' },
		});
	});
	it('maps preadverbs and relative-pronoun POS without inventing extra meaning', () => {
		expect(normalizeComponent('muy', ['preadv'], 'APERTIUM')!.grammar.partOfSpeech).toBe('ADVERB');
		expect(
			normalizeComponent('quien', ['rel', 'nn', 'mf', 'sg'], 'APERTIUM')!.grammar,
		).toMatchObject({
			partOfSpeech: 'PRONOUN',
			pronounType: { state: 'KNOWN', value: 'RELATIVE' },
			gender: { state: 'UNKNOWN' },
		});
	});

	it('maps adjective lemma, gender and number without inventing participial origin', () => {
		const c = normalizeComponent('oscuro', ['adj', 'm', 'pl'], 'APERTIUM')!;
		expect(c.grammar).toMatchObject({
			partOfSpeech: 'ADJECTIVE',
			gender: { state: 'KNOWN', value: 'MASCULINE' },
			number: { state: 'KNOWN', value: 'PLURAL' },
			participialOrigin: { state: 'UNKNOWN' },
		});
	});
	it('preserves noun/verb ambiguity and source-native tags', () => {
		const result = parseApertium(
			['oro'],
			[['oro/oro<n><m><sg>/orar<vblex><pri><p1><sg>', 'oro']],
		).get('oro')!;
		expect(result.analyses.map((a) => a.components[0].lemma)).toEqual(['oro', 'orar']);
		expect(result.analyses[1].components[0].grammar).toMatchObject({
			partOfSpeech: 'VERB',
			person: { state: 'KNOWN', value: 'FIRST' },
			tense: { state: 'KNOWN', value: 'PRESENT' },
		});
	});
	it('retains verb and clitic components without flattening into a single lemma', () => {
		const result = parseApertium(
			['dámelo'],
			[['dámelo/dar<vblex><imp><p2><sg>+me<prn><enc><p1><mf><sg>+lo<prn><enc><p3><nt>', 'dámelo']],
		).get('dámelo')!;
		expect(result.analyses[0].components.map((c) => c.lemma)).toEqual(['dar', 'me', 'lo']);
		expect(result.analyses[0].components[0].grammar).toMatchObject({
			mood: { state: 'KNOWN', value: 'IMPERATIVE' },
			tense: { state: 'NOT_APPLICABLE' },
		});
	});
	it.each([
		['NFIN', 'INFINITIVE'],
		['V.CVB', 'GERUND'],
		['V.PTCP', 'PARTICIPLE'],
	])('maps nonfinite %s without finite person/tense', (tag, form) => {
		const result = normalizeComponent('hablar', ['V', tag, 'PST'], 'UNIMORPH')!;
		expect(result.grammar).toMatchObject({
			verbForm: { state: 'KNOWN', value: form },
			mood: { state: 'NOT_APPLICABLE' },
			tense: { state: 'NOT_APPLICABLE' },
			person: { state: 'NOT_APPLICABLE' },
		});
	});
	it('maps UniMorph preterite and imperfect separately', () => {
		for (const [aspect, tense] of [
			['PFV', 'PRETERITE'],
			['IPFV', 'IMPERFECT'],
		])
			expect(
				normalizeComponent('ir', ['V', 'IND', 'PST', aspect, '1', 'SG'], 'UNIMORPH')!.grammar,
			).toMatchObject({ tense: { state: 'KNOWN', value: tense } });
	});
	it('does not invent adverb semantics or discard unfamiliar tags', () => {
		const result = normalizeComponent('donde', ['adv', 'rel', 'unfamiliar'], 'APERTIUM')!;
		expect(result.grammar).toMatchObject({ adverbType: { state: 'UNKNOWN' } });
		expect(result.unmappedTags).toContain('rel');
		expect(result.unmappedTags).toContain('unfamiliar');
	});
	it('does not misattribute UniMorph clitic features to the verb', () => {
		expect(parseUnimorphRow('dar\tdámelo\tV;IMP;2;SG;PRO;1;DAT')!.analysis).toBeNull();
	});
	it('distinguishes unrecognized words from unsupported source tags', () => {
		const result = parseApertium(
			['xyzqz', 'x'],
			[
				['xyzqz/*xyzqz', 'xyzqz\n'],
				['x/x<newpos>', 'x'],
			],
		);
		expect(result.get('xyzqz')!.state).toBe('UNKNOWN');
		expect(result.get('x')!.state).toBe('UNSUPPORTED');
	});
	it.each([
		[[['sala/sala<n><f><sg>', 'sala-']]],
		[[['sala-/*sala-', 'different']]],
		[[['sala-/*sala-', 7]]],
		[[['sala-/*sala-', 'sala-', 'extra']]],
		[[{ analysis: 'sala-/*sala-', surface: 'sala-' }]],
		[[]],
	])('rejects stripped surfaces or broken coverage', (payload) => {
		expect(() => parseApertium(['sala-'], payload)).toThrow();
	});
	it('checks separators and sends only standalone forms to APy', async () => {
		let sent = '';
		const fetcher: typeof fetch = async (input) => {
			sent = String(input);
			return new Response(
				JSON.stringify([
					['casa/casa<n><f><sg>', 'casa\n'],
					['./.<sent>', '.\n'],
					['oro/oro<n><m><sg>', 'oro'],
				]),
			);
		};
		const result = await lookupApertium(['casa', 'oro'], fetcher);
		expect(new URL(sent).searchParams.get('q')).toBe('casa\n.\noro');
		expect(result.size).toBe(2);
		await expect(lookupApertium(['casa'], async () => new Response('{}'))).rejects.toThrow();
	});
	it('rejects empty-form dataset records without treating them as lexical entries', () => {
		expect(parseUnimorphRow('lemma\t \tV;NFIN')).toBeNull();
	});
	it.each(['lemma\tform', 'lemma\tform\tV\textra', '\tform\tV', 'lemma\tform\t ', 'lemma\t\tV'])(
		'rejects malformed UniMorph columns: %s',
		(line) => {
			expect(parseUnimorphRow(line)).toBeNull();
		},
	);

	it('rejects a missing or altered local dataset', async () => {
		const directory = await mkdtemp(join(tmpdir(), 'morph-test-'));
		try {
			await expect(lookupUnimorph([], ['casa'], join(directory, 'missing'))).rejects.toThrow();
			await writeFile(join(directory, 'sample.tsv'), 'casa\tcasa\tN;FEM;SG\n');
			await expect(lookupUnimorph([], ['casa'], join(directory, 'sample.tsv'))).rejects.toThrow(
				'DATASET_CHECKSUM_MISMATCH',
			);
		} finally {
			await rm(directory, { recursive: true });
		}
	});
});

const noForms = async (refs: LemmaReference[], forms: string[]) => ({
	scans: 1,
	paradigms: new Map(refs.map((ref) => [lemmaKey(ref), emptyParadigm(ref)])),
	fallback: new Map(forms.map((f) => [f, toolResult('UNIMORPH', 'UNKNOWN')])),
});
const analyze = async (forms: string[]) => new Map(forms.map((f) => [f, noun(f)]));

describe('lemma expansion and reverse lookup', () => {
	const sample =
		'casa\tcasas\tN;FEM;PL\ncasa\tcasa\tN;FEM;SG\ncasa\tcaso\tV;IND;PRS;1;SG\nver\tvemos\tV;IND;PRS;1;PL\nver\tven\tV;IND;PRS;3;PL\nver\tvisto\tV;V.PTCP;PST\nver\tverlo\tV;NFIN;PRO;3;SG\nver\tven\tV;IND;PRS;3;PL\nempty\t \tN;SG\n';
	const fixture = async (run: (path: string, hash: string) => Promise<void>) => {
		const dir = await mkdtemp(join(tmpdir(), 'paradigm-test-'));
		try {
			const path = join(dir, 'synthetic.tsv');
			await writeFile(path, sample);
			await run(path, createHash('sha256').update(sample).digest('hex'));
		} finally {
			await rm(dir, { recursive: true });
		}
	};
	it('collects every matching form/configuration by lemma AND POS, preserves unsupported native evidence and explicit gaps', async () =>
		fixture(async (path, hash) => {
			const refs: LemmaReference[] = [
				{ lemma: 'ver', partOfSpeech: 'VERB' },
				{ lemma: 'casa', partOfSpeech: 'NOUN' },
				{ lemma: 'venir', partOfSpeech: 'VERB' },
				{ lemma: 'de', partOfSpeech: 'PREPOSITION' },
			];
			const result = await lookupUnimorph(refs, [], path, hash);
			expect(result.scans).toBe(1);
			expect(result.fallback.size).toBe(0);
			const ver = result.paradigms.get(lemmaKey(refs[0]))!;
			expect(ver.forms.map((f) => f.form)).toEqual(['vemos', 'ven', 'verlo', 'visto']);
			expect(ver.forms.find((f) => f.form === 'ven')!.analyses).toHaveLength(1);
			expect(ver.forms.find((f) => f.form === 'verlo')!.unmappedAnalyses).toHaveLength(1);
			expect(ver.ignoredDatasetRows).toBe(1);
			expect(result.paradigms.get(lemmaKey(refs[1]))!.forms.map((f) => f.form)).toEqual([
				'casa',
				'casas',
			]);
			expect(result.paradigms.get(lemmaKey(refs[2]))!.state).toBe('MISSING');
			expect(result.paradigms.get(lemmaKey(refs[3]))!.state).toBe('UNSUPPORTED_POS');
		}));
	it('expands fallback lemmas including configurations earlier in the source file', async () =>
		fixture(async (path, hash) => {
			const result = await lookupUnimorph([], ['ven', 'inventado'], path, hash);
			expect(result.scans).toBe(2);
			expect(result.fallback.get('ven')!.state).toBe('ANALYZED');
			expect(result.fallback.get('inventado')!.state).toBe('UNKNOWN');
			expect(
				result.paradigms
					.get(lemmaKey({ lemma: 'ver', partOfSpeech: 'VERB' }))!
					.forms.map((f) => f.form),
			).toContain('vemos');
		}));
});

describe('morphology processing step', () => {
	it('runs Apertium first, expands each lemma/POS once, and reuses across different observed forms', async () => {
		const order: string[] = [],
			localCalls: LemmaReference[][] = [];
		const service = new MorphologyService({
			apertium: async (forms) => {
				order.push('apertium');
				return new Map(
					forms.map((f) => [f, parseApertium([f], [[`${f}/casa<n><f><sg>`, f]]).get(f)!]),
				);
			},
			unimorph: async (refs, forms) => {
				order.push('unimorph');
				localCalls.push(refs);
				expect(forms).toEqual([]);
				return noForms(refs, forms);
			},
		});
		const first = await service.analyze(source('Casa casas.'));
		expect(order).toEqual(['apertium', 'unimorph']);
		expect(localCalls[0]).toEqual([{ lemma: 'casa', partOfSpeech: 'NOUN' }]);
		expect(first.paradigms).toHaveLength(1);
		expect(first.forms[0].sources).toHaveLength(1);
		const second = await service.analyze(source('Casita.'));
		expect(second.requests).toMatchObject({
			apertiumBatches: 1,
			unimorphScans: 0,
			reusedLemmas: 1,
		});
		expect(localCalls).toHaveLength(1);
		service.clear();
		await service.analyze(source('Casa.'));
		expect(localCalls).toHaveLength(2);
	});
	it('expands every ambiguous reading and keeps forms separate from occurrences', async () => {
		const service = new MorphologyService({
			apertium: async () =>
				parseApertium(['ven'], [['ven/ver<vblex><pri><p3><pl>/venir<vblex><imp><p2><sg>', 'ven']]),
			unimorph: noForms,
		});
		const report = await service.analyze(source('Ven.'));
		expect(report.paradigms.map((p) => p.lemma)).toEqual(['ver', 'venir']);
		expect(report.forms).toHaveLength(1);
		expect(report.forms[0].candidateCount).toBe(2);
		expect(report.forms[0].lemmaKeys).toHaveLength(2);
	});
	it('deduplicates and sorts eligible forms, excludes annotations and marked forms, reuses results', async () => {
		const calls: string[][] = [];
		const service = new MorphologyService({
			apertium: async (forms) => {
				calls.push(forms);
				return analyze(forms);
			},
			unimorph: noForms,
		});
		const report = await service.analyze(
			source("One casa Casa sala- pa' oro.", [{ start: 0, end: 3, reason: 'FOREIGN_LANGUAGE' }]),
		);
		expect(calls).toEqual([['casa', 'oro']]);
		expect(report.summary).toMatchObject({ ANALYZED: 2, DISPLAY_ONLY: 1, REVIEW_MARKED_FORM: 2 });
		expect(report.forms.find((r) => r.form === 'casa')!.occurrenceIds).toHaveLength(2);
		expect((await service.analyze(source('Oro casa.'))).requests).toEqual({
			apertiumBatches: 0,
			unimorphScans: 0,
			reusedForms: 2,
			reusedLemmas: 2,
			fallbackForms: 0,
		});
	});
	it('uses reverse lookup after a failed or unknown analyzer and expands the rescued lemma', async () => {
		const service = new MorphologyService({
			apertium: async () => {
				throw new Error('private upstream payload');
			},
			unimorph: async (refs, forms) => {
				expect(refs).toEqual([]);
				expect(forms).toEqual(['casa']);
				const ref: LemmaReference = { lemma: 'casa', partOfSpeech: 'NOUN' };
				return {
					scans: 2,
					fallback: new Map([['casa', { ...noun('casa'), tool: 'UNIMORPH' as const }]]),
					paradigms: new Map([[lemmaKey(ref), emptyParadigm(ref)]]),
				};
			},
		});
		const report = await service.analyze(source('Casa.'));
		expect(report.forms[0].state).toBe('ANALYZED');
		expect(report.forms[0].sources[0].state).toBe('FAILED');
		expect(report.paradigms).toHaveLength(1);
		expect(JSON.stringify(report)).not.toContain('private upstream');
	});
	it('keeps Apertium readings when paradigm lookup fails and caches the explicit gap', async () => {
		const service = new MorphologyService({
			apertium: analyze,
			unimorph: async () => {
				throw new Error('private');
			},
		});
		const report = await service.analyze(source('Casa.'));
		expect(report.forms[0].state).toBe('ANALYZED');
		expect(report.paradigms[0].state).toBe('FAILED');
		expect((await service.analyze(source('Casa.'))).requests.unimorphScans).toBe(0);
	});
	it('reports tool failure when neither tool supplies a reading', async () => {
		const fail = async () => {
			throw new Error('failed');
		};
		const service = new MorphologyService({ apertium: fail, unimorph: fail });
		expect((await service.analyze(source('Casa.'))).forms[0].state).toBe('FAILED');
	});
	it('rejects incomplete fallback coverage rather than losing unresolved forms', async () => {
		const service = new MorphologyService({
			apertium: async () => new Map([['casa', toolResult('APERTIUM', 'UNKNOWN')]]),
			unimorph: async () => ({ scans: 1, paradigms: new Map(), fallback: new Map() }),
		});
		expect((await service.analyze(source('Casa.'))).forms[0].state).toBe('FAILED');
	});
});

// Boundary tests use synthetic lexical data; no song/provider payloads are saved.
import { readFileSync } from 'node:fs';
import { dictionaryWriteSchema } from '../../contracts/dictionary/write';
import { partOfSpeechSchema } from '../../contracts/grammar/part-of-speech';
import { lemmaParadigmSchema } from '../../contracts/morphology/lemma-paradigm';
import { morphologyReportSchema } from '../../contracts/morphology/report';
import { toolResultSchema } from '../../contracts/morphology/tool-result';
import { DictionaryIndex } from '../../pipelines/song/DictionaryIndex';
import { SongOrchestrator } from '../../pipelines/song/SongOrchestrator';
import { morphologyCandidateSchema, projectMorphologyCandidates } from '../candidates';

describe('validated morphology boundaries', () => {
	it('rejects injected payload fields, contradictory states and foreign paradigm analyses', () => {
		expect(toolResultSchema.safeParse({ ...noun('casa'), lyrics: 'not allowed' }).success).toBe(
			false,
		);
		expect(toolResultSchema.safeParse({ ...noun('casa'), state: 'UNKNOWN' }).success).toBe(false);
		const ref: LemmaReference = { lemma: 'casa', partOfSpeech: 'NOUN' };
		expect(
			lemmaParadigmSchema.safeParse({
				...emptyParadigm(ref),
				state: 'AVAILABLE',
				forms: [{ form: 'casas', analyses: noun('oro').analyses, unmappedAnalyses: [] }],
			}).success,
		).toBe(false);
	});
	it('turns malformed adapter data into a safe failure, without caching the payload', async () => {
		const service = new MorphologyService({
			apertium: async (forms) =>
				new Map(forms.map((f) => [f, { ...noun(f), privatePayload: 'sensitive' }])),
			unimorph: noForms,
		});
		const report = await service.analyze(source('Casa.'));
		expect(report.forms[0].sources[0].state).toBe('FAILED');
		expect(JSON.stringify(report)).not.toContain('sensitive');
		expect((await service.analyze(source('Casa.'))).requests.apertiumBatches).toBe(0);
	});
	it('rejects unrequested fallback forms and paradigms rather than importing unrelated data', async () => {
		const service = new MorphologyService({
			apertium: analyze,
			unimorph: async (refs, forms) => {
				const result = await noForms(refs, forms),
					other: LemmaReference = { lemma: 'oro', partOfSpeech: 'NOUN' };
				result.paradigms.set(lemmaKey(other), emptyParadigm(other));
				return result;
			},
		});
		const report = await service.analyze(source('Casa.'));
		expect(report.paradigms).toHaveLength(1);
		expect(report.paradigms[0].state).toBe('FAILED');
	});
	it('checks report counts, references and occurrence uniqueness', async () => {
		const report = await new MorphologyService({ apertium: analyze, unimorph: noForms }).analyze(
			source('Casa oro.'),
		);
		expect(
			morphologyReportSchema.safeParse({ ...report, summary: { ...report.summary, ANALYZED: 99 } })
				.success,
		).toBe(false);
		expect(morphologyReportSchema.safeParse({ ...report, paradigms: [] }).success).toBe(false);
		report.forms[1].occurrenceIds = report.forms[0].occurrenceIds;
		report.forms[1].eligibleOccurrenceIds = report.forms[0].eligibleOccurrenceIds;
		expect(morphologyReportSchema.safeParse(report).success).toBe(false);
	});
	it('projects only lexical candidates, excluding raw evidence, unmapped features, compounds and internal labels', async () => {
		const service = new MorphologyService({
			apertium: async () =>
				parseApertium(
					['casa'],
					[
						[
							'casa/casa<n><f><sg>/casa<n><f><sg><unrecognized>/casa<n><f><sg>+lo<prn><nt>/_prefix_re_casa<n><f><sg>/casa<unknown>',
							'casa',
						],
					],
				),
			unimorph: noForms,
		});
		const report = await service.analyze(source('Casa.'));
		const result = projectMorphologyCandidates(report);
		expect(result.excluded).toEqual({
			unmappedReadings: 1,
			multiComponentReadings: 1,
			unmappedFeatures: 1,
			nonLexicalLabels: 1,
		});
		expect(result.candidates).toHaveLength(1);
		expect(Object.keys(result.candidates[0]).sort()).toEqual(
			['state', 'language', 'lemma', 'spelling', 'grammar', 'evidence'].sort(),
		);
		expect(result.candidates[0]).toMatchObject({
			state: 'CANDIDATE',
			lemma: 'casa',
			spelling: 'casa',
			evidence: [{ kind: 'PROGRAMMATIC', sourceName: 'APERTIUM' }],
		});
		for (const forbidden of [
			'nativeTags',
			'unmappedTags',
			'native',
			'occurrenceIds',
			'surfaces',
			'songId',
			'sentences',
		])
			expect(JSON.stringify(result)).not.toContain(`"${forbidden}"`);
		expect(dictionaryWriteSchema.safeParse(result.candidates[0]).success).toBe(false);
		expect(
			morphologyCandidateSchema.safeParse({ ...result.candidates[0], state: 'ACCEPTED' }).success,
		).toBe(false);
	});
	it('keeps retrieval timestamps when cached results are reused', async () => {
		const service = new MorphologyService({ apertium: analyze, unimorph: noForms });
		const first = projectMorphologyCandidates(await service.analyze(source('Casa.')));
		const second = projectMorphologyCandidates(await service.analyze(source('Casa.')));
		expect(second.candidates[0].evidence).toEqual(first.candidates[0].evidence);
	});
	it('orchestrates preparation and analysis without publishing candidates as dictionary minima', async () => {
		const coordinator = new SongOrchestrator(new DictionaryIndex([], 'test-v1'), 'test-v1');
		const service = new MorphologyService({ apertium: analyze, unimorph: noForms });
		const input = {
			text: 'Casa.',
			passages: [{ start: 0, end: 5 }],
			segmentationVersion: 'test-v1',
		};
		const output = await coordinator.prepareLexicon(input, service);
		expect(output.report.forms[0].state).toBe('ANALYZED');
		expect(output.lexicalCandidates.candidates).toHaveLength(1);
		const second = await coordinator.prepareLexicon(input, service);
		expect(second.report.requests.apertiumBatches).toBe(0);
		const plan = coordinator.planCatalogue(
			{
				requestId: '00000000-0000-4000-8000-000000000001',
				songId: '00000000-0000-4000-8000-000000000002',
			},
			output.source,
		);
		expect(plan.work.dictionary).toEqual([]);
	});
	it('rejects reports for another source and results arriving after clear/cancellation', async () => {
		const coordinator = new SongOrchestrator(new DictionaryIndex([], 'test-v1'), 'test-v1');
		const service = new MorphologyService({ apertium: analyze, unimorph: noForms });
		const input = {
			text: 'Casa.',
			passages: [{ start: 0, end: 5 }],
			segmentationVersion: 'test-v1',
		};
		const foreign = await service.analyze(source('Oro.'));
		await expect(
			coordinator.prepareLexicon(input, { analyze: async () => foreign }),
		).rejects.toThrow('INVALID_ANALYSIS');
		await expect(
			coordinator.prepareLexicon(input, {
				analyze: async (prepared) => {
					const result = await service.analyze(prepared);
					coordinator.clear();
					return result;
				},
			}),
		).rejects.toThrow('CANCELLED');
		const controller = new AbortController();
		controller.abort();
		await expect(
			coordinator.prepareLexicon(input, service, { signal: controller.signal }),
		).rejects.toThrow('CANCELLED');
	});
	it('does not expose analyzer exceptions through the coordinator', async () => {
		const coordinator = new SongOrchestrator(new DictionaryIndex([], 'test-v1'), 'test-v1');
		await expect(
			coordinator.prepareLexicon(
				{ text: 'Casa.', passages: [{ start: 0, end: 5 }], segmentationVersion: 'test-v1' },
				{
					analyze: async () => {
						throw new Error('private provider response');
					},
				},
			),
		).rejects.toThrow('INVALID_ANALYSIS');
	});
	it('keeps Prisma POS values aligned and limits grammar storage to canonical JSON', () => {
		const prisma = readFileSync(
			join(__dirname, '../../../docs/design/song-model/schema.prisma'),
			'utf8',
		);
		const values = prisma
			.match(/enum PartOfSpeech \{([^}]+)\}/)![1]
			.trim()
			.split(/\s+/);
		expect(values).toEqual(partOfSpeechSchema.options);
		const analysis = prisma.match(/model FormAnalysis \{([^}]+)\}/)![1];
		expect(analysis).toMatch(/grammar\s+Json/);
		expect(analysis).not.toMatch(/nativeTags|occurrenceIds|lyrics/);
	});
});
