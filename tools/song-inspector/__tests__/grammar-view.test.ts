const { describe: describeConfiguration, group } = require('../grammar-view.js');
const record = (form: string, tags: string) => ({ form, native: `ver\t${tags}` });

describe('conjugation table organization', () => {
	it('separates verb and attached pronoun person/number without losing either case alternative', () => {
		for (const grammaticalCase of ['DAT', 'ACC']) {
			const row = describeConfiguration(
				record('volvednos', `V;IMP;INFM;2;PL;${grammaticalCase};PRO;1;PL`),
			);
			expect(row).toMatchObject({
				section: 'Imperativo',
				person: '2ª',
				number: 'Plural',
				register: 'Informal',
			});
			expect(row.pronouns[0]).toMatchObject({
				person: '1ª',
				number: 'Plural',
				grammaticalCase: grammaticalCase === 'DAT' ? 'Dativo' : 'Acusativo',
			});
			expect(row.tags).toHaveLength(9);
		}
	});
	it('groups nonfinite forms, mood and tense while retaining every source record', () => {
		const rows = [
			record('ver', 'V;NFIN'),
			record('viendo', 'V;V.CVB;PRS'),
			record('vistas', 'V;V.PTCP;PST;FEM;PL'),
			record('vemos', 'V;IND;PRS;1;PL'),
			record('viéramos', 'V;SBJV;PST;LGSPEC1;1;PL'),
			record('viésemos', 'V;SBJV;PST;LGSPEC2;1;PL'),
		];
		const result = group(rows);
		expect(result.map((g: { section: string }) => g.section)).toEqual([
			'Infinitivo',
			'Gerundio',
			'Participio',
			'Indicativo',
			'Subjuntivo',
			'Subjuntivo',
		]);
		expect(result.flatMap((g: { rows: unknown[] }) => g.rows)).toHaveLength(rows.length);
		expect(result[2].rows[0]).toMatchObject({ gender: 'Femenino', number: 'Plural' });
		expect(result[4].subtitle).toContain('-ra');
		expect(result[5].subtitle).toContain('-se');
	});
	it('does not invent an infinitive or verb person from a pronoun-only source analysis', () => {
		const row = describeConfiguration(record('verme', 'V;DAT;PRO;1;SG'));
		expect(row).toMatchObject({
			section: 'Forma verbal no especificada',
			person: 'No indicado',
			number: 'No indicado',
		});
		expect(row.pronouns[0]).toMatchObject({ person: '1ª', number: 'Singular' });
	});
	it('keeps original unknown tags and handles already normalized records identically', () => {
		const native = 'ver\tV;IND;PRS;3;PL;UNFAMILIAR';
		expect(describeConfiguration({ form: 'ven', analysis: { native } })).toMatchObject({
			section: 'Indicativo',
			subtitle: 'Presente',
			other: 'UNFAMILIAR',
			native,
		});
	});
});

describe('pronoun by tense matrices', () => {
	const { matrix } = require('../grammar-view.js');
	it('places present/preterite/conditional forms in the same pronoun row and retains formal variants', () => {
		const result = matrix([
			record('veo', 'V;IND;PRS;1;SG'),
			record('vi', 'V;IND;PST;PFV;1;SG'),
			record('vería', 'V;COND;1;SG'),
			record('ve', 'V;IND;PRS;3;SG'),
			record('ve', 'V;IND;PRS;2;SG;FORM'),
		]);
		const table = result.tables[0];
		expect(table.title).toBe('Indicativo');
		expect(table.rows[0].cells[0][0].form).toBe('veo');
		expect(table.rows[0].cells[1][0].form).toBe('vi');
		expect(table.rows[0].cells[3][0].form).toBe('vería');
		expect(table.rows[2].cells[0]).toHaveLength(2);
		expect(table.rows[5].cells[0]).toEqual([]);
	});
	it('keeps attached pronouns out of the bare conjugation grid and accounts for every source record', () => {
		const rows = [
			record('ver', 'V;NFIN'),
			record('viendo', 'V;V.CVB;PRS'),
			record('viéndome', 'V;V.CVB;PRS;DAT;PRO;1;SG'),
			record('verme', 'V;DAT;PRO;1;SG'),
			record('inventada', 'V'),
		];
		const result = matrix(rows);
		expect(result.nonfinite).toHaveLength(2);
		expect(result.attached).toHaveLength(2);
		expect(result.other).toHaveLength(1);
		expect(result.tables).toEqual([]);
	});
	it('routes formal plural commands to ustedes rather than vosotros', () => {
		const result = matrix([
			record('vean', 'V;POS;IMP;2;PL;FORM'),
			record('ved', 'V;POS;IMP;2;PL;INFM'),
		]);
		expect(result.tables[0].rows[5].cells[0][0].form).toBe('vean');
		expect(result.tables[0].rows[4].cells[0][0].form).toBe('ved');
	});
});

describe('attached pronoun conjugation matrices', () => {
	const { attachedMatrices, pronounKey, describe: describeRow } = require('../grammar-view.js');
	it('uses the verb subject for finite rows and retains every pronoun/case reading', () => {
		const rows = [
			record('volvednos', 'V;IMP;INFM;2;PL;DAT;PRO;1;PL'),
			record('volvednos', 'V;IMP;INFM;2;PL;ACC;PRO;1;PL'),
			record('véannos', 'V;IMP;FORM;2;PL;DAT;PRO;1;PL'),
		];
		const grid = attachedMatrices(rows).tables[0];
		expect(grid.rows[4].cells[2]).toHaveLength(2);
		expect(grid.rows[5].cells[2][0].form).toBe('véannos');
		expect(grid.rows[3].cells[2]).toEqual([]);
		expect(pronounKey(describeRow(rows[0]))).not.toBe(pronounKey(describeRow(rows[1])));
	});
	it('puts nonfinite and unspecified forms in pronoun-feature rows without inventing a verb subject', () => {
		const rows = [
			record('vernos', 'V;NFIN;DAT;PRO;1;PL'),
			record('viéndonos', 'V;V.CVB;PRS;DAT;PRO;1;PL'),
			record('vernos', 'V;DAT;PRO;1;PL'),
		];
		const result = attachedMatrices(rows);
		expect(result.tables).toEqual([]);
		expect(result.impersonal.rows).toHaveLength(1);
		expect(result.impersonal.rows[0].subject).toBe('1ª · Plural · Dativo');
		expect(result.impersonal.rows[0].cells.map((c: unknown[]) => c.length)).toEqual([1, 1, 0, 1]);
	});
	it('preserves missing-person finite evidence outside the six subject rows', () => {
		const result = attachedMatrices([record('forma', 'V;IMP;DAT;PRO;1;SG')]);
		expect(result.tables).toEqual([]);
		expect(result.impersonal.columns).toContain('Imperativo · persona verbal no indicada');
		expect(result.impersonal.rows[0].cells[4][0].form).toBe('forma');
	});
});
