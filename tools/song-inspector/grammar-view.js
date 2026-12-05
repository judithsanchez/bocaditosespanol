'use strict';
// Presentation of UniMorph evidence only; does not update accepted grammar or dictionary entries.
(function (root) {
	const labels = {
		V: 'Verbo',
		N: 'Sustantivo',
		ADJ: 'Adjetivo',
		PRO: 'Pronombre',
		IMP: 'Imperativo',
		IND: 'Indicativo',
		SBJV: 'Subjuntivo',
		COND: 'Condicional',
		PRS: 'Presente',
		PST: 'Pasado',
		FUT: 'Futuro',
		IPFV: 'Imperfectivo',
		PFV: 'Perfectivo',
		SG: 'Singular',
		PL: 'Plural',
		1: '1ª',
		2: '2ª',
		3: '3ª',
		INFM: 'Informal',
		FORM: 'Formal',
		ACC: 'Acusativo',
		DAT: 'Dativo',
		MASC: 'Masculino',
		FEM: 'Femenino',
		NEG: 'Negativo',
		POS: 'Afirmativo',
		NFIN: 'Infinitivo',
		'V.CVB': 'Gerundio',
		'V.PTCP': 'Participio',
		LGSPEC1: 'Variante -ra',
		LGSPEC2: 'Variante -se',
	};
	const display = (tags) => tags.map((t) => labels[t] || t).join(' / ') || 'No indicado';
	const pick = (tags, allowed) => display(tags.filter((t) => allowed.includes(t)));
	function describe(record) {
		const native = record.analysis?.native || record.native;
		const tags = native.split('\t').slice(1).join('\t').split(';');
		const boundaries = tags.flatMap((t, i) =>
			t === 'PRO' ? [i > 0 && ['ACC', 'DAT'].includes(tags[i - 1]) ? i - 1 : i] : [],
		);
		const base = tags.slice(0, boundaries[0] ?? tags.length);
		const pronouns = boundaries.map((start, i) => {
			const group = tags.slice(start, boundaries[i + 1] ?? tags.length);
			return {
				person: pick(group, ['1', '2', '3']),
				number: pick(group, ['SG', 'PL']),
				grammaticalCase: pick(group, ['ACC', 'DAT']),
				gender: pick(group, ['MASC', 'FEM']),
				tags: group,
			};
		});
		let section = 'Otros análisis';
		if (base.includes('NFIN')) section = 'Infinitivo';
		else if (base.includes('V.CVB')) section = 'Gerundio';
		else if (base.includes('V.PTCP')) section = 'Participio';
		else if (base.includes('IND')) section = 'Indicativo';
		else if (base.includes('SBJV')) section = 'Subjuntivo';
		else if (base.includes('COND')) section = 'Condicional';
		else if (base.includes('IMP')) section = 'Imperativo';
		else if (base.includes('V')) section = 'Forma verbal no especificada';
		else if (base.includes('N')) section = 'Sustantivo';
		else if (base.includes('ADJ')) section = 'Adjetivo';
		let tense = pick(base, ['PRS', 'PST', 'FUT']);
		if (base.includes('PST') && base.includes('IPFV')) tense = 'Pretérito imperfecto';
		if (base.includes('PST') && base.includes('PFV')) tense = 'Pretérito perfecto simple';
		if (base.includes('PST') && base.includes('LGSPEC1')) tense = 'Pretérito imperfecto · -ra';
		if (base.includes('PST') && base.includes('LGSPEC2')) tense = 'Pretérito imperfecto · -se';
		// Nonfinite/imperative source tense tags remain in source detail, not a finite tense heading.
		const subtitle = ['Indicativo', 'Subjuntivo'].includes(section)
			? tense
			: section === 'Imperativo'
				? pick(base, ['POS', 'NEG'])
				: '';
		const used = new Set([
			'V',
			'N',
			'ADJ',
			'NFIN',
			'V.CVB',
			'V.PTCP',
			'IND',
			'SBJV',
			'COND',
			'IMP',
			'PRS',
			'PST',
			'FUT',
			'IPFV',
			'PFV',
			'LGSPEC1',
			'LGSPEC2',
			'1',
			'2',
			'3',
			'SG',
			'PL',
			'MASC',
			'FEM',
			'INFM',
			'FORM',
			'POS',
			'NEG',
		]);
		return {
			...record,
			native,
			tags,
			section,
			subtitle,
			person: pick(base, ['1', '2', '3']),
			number: pick(base, ['SG', 'PL']),
			gender: pick(base, ['MASC', 'FEM']),
			register: pick(base, ['INFM', 'FORM']),
			pronouns,
			other: display(base.filter((t) => !used.has(t))),
		};
	}
	const sections = [
		'Infinitivo',
		'Gerundio',
		'Participio',
		'Indicativo',
		'Subjuntivo',
		'Condicional',
		'Imperativo',
		'Forma verbal no especificada',
		'Sustantivo',
		'Adjetivo',
		'Otros análisis',
	];
	function group(records) {
		const groups = new Map();
		for (const record of records) {
			const row = describe(record);
			const key = JSON.stringify([row.section, row.subtitle]);
			if (!groups.has(key))
				groups.set(key, { section: row.section, subtitle: row.subtitle, rows: [] });
			groups.get(key).rows.push(row);
		}
		return [...groups.values()]
			.sort(
				(a, b) =>
					sections.indexOf(a.section) - sections.indexOf(b.section) ||
					a.subtitle.localeCompare(b.subtitle, 'es'),
			)
			.map((g) => ({
				...g,
				rows: g.rows.sort(
					(a, b) =>
						a.person.localeCompare(b.person) ||
						a.number.localeCompare(b.number) ||
						a.form.localeCompare(b.form, 'es'),
				),
			}));
	}
	const subjects = [
		'yo',
		'tú / vos',
		'él / ella / usted',
		'nosotros/as',
		'vosotros/as',
		'ellos / ellas / ustedes',
	];
	function subjectIndex(row) {
		if (row.person === '1ª')
			return row.number === 'Singular' ? 0 : row.number === 'Plural' ? 3 : -1;
		if (row.person === '2ª')
			return row.number === 'Singular'
				? row.register === 'Formal'
					? 2
					: 1
				: row.number === 'Plural'
					? row.register === 'Formal'
						? 5
						: 4
					: -1;
		if (row.person === '3ª')
			return row.number === 'Singular' ? 2 : row.number === 'Plural' ? 5 : -1;
		return -1;
	}
	function matrix(records, { includeAttached = false } = {}) {
		const tables = [
			{
				title: 'Indicativo',
				columns: [
					'Presente',
					'Pretérito perfecto simple',
					'Pretérito imperfecto',
					'Condicional',
					'Futuro',
				],
			},
			{
				title: 'Subjuntivo',
				columns: ['Presente', 'Pretérito imperfecto · -ra', 'Pretérito imperfecto · -se', 'Futuro'],
			},
			{ title: 'Imperativo', columns: ['Afirmativo', 'Negativo', 'No indicado'] },
		].map((t) => ({
			...t,
			rows: subjects.map((subject) => ({ subject, cells: t.columns.map(() => []) })),
		}));
		const nonfinite = [],
			attached = [],
			other = [];
		for (const record of records) {
			const row = describe(record);
			if (row.pronouns.length && !includeAttached) {
				attached.push(row);
				continue;
			}
			if (['Infinitivo', 'Gerundio', 'Participio'].includes(row.section)) {
				nonfinite.push(row);
				continue;
			}
			const title = row.section === 'Condicional' ? 'Indicativo' : row.section;
			const table = tables.find((t) => t.title === title),
				subject = subjectIndex(row),
				tense = row.section === 'Condicional' ? 'Condicional' : row.subtitle;
			if (!table || subject < 0) {
				other.push(row);
				continue;
			}
			let column = table.columns.indexOf(tense);
			if (column < 0) {
				column = table.columns.length;
				table.columns.push(tense);
				for (const r of table.rows) r.cells.push([]);
			}
			table.rows[subject].cells[column].push(row);
		}
		return {
			tables: tables.filter((t) => t.rows.some((r) => r.cells.some((c) => c.length))),
			nonfinite,
			attached,
			other,
		};
	}
	const pronounKey = (row) => JSON.stringify(row.pronouns.map((p) => p.tags));
	const pronounLabel = (row) =>
		row.pronouns
			.map((p) =>
				[p.person, p.number, p.grammaticalCase, p.gender === 'No indicado' ? '' : p.gender]
					.filter(Boolean)
					.join(' · '),
			)
			.join(' + ');
	function attachedMatrices(records) {
		const rows = records.map(describe).filter((row) => row.pronouns.length);
		const model = matrix(rows, { includeAttached: true });
		const columns = ['Infinitivo', 'Gerundio', 'Participio', 'Forma verbal no especificada'];
		const forms = new Map();
		for (const row of [...model.nonfinite, ...model.other]) {
			const key = pronounKey(row);
			if (!forms.has(key))
				forms.set(key, { subject: pronounLabel(row), cells: columns.map(() => []) });
			// A source missing finite subject features cannot be assigned to a subject row.
			const category = [
				'Infinitivo',
				'Gerundio',
				'Participio',
				'Forma verbal no especificada',
			].includes(row.section)
				? row.section
				: `${row.section} · persona verbal no indicada`;
			let column = columns.indexOf(category);
			if (column < 0) {
				column = columns.length;
				columns.push(category);
				for (const r of forms.values()) r.cells.push([]);
			}
			forms.get(key).cells[column].push(row);
		}
		return {
			tables: model.tables,
			impersonal: { title: 'Formas sin persona verbal', columns, rows: [...forms.values()] },
		};
	}
	const api = { describe, group, matrix, attachedMatrices, pronounKey, pronounLabel };
	if (typeof module === 'object' && module.exports) module.exports = api;
	else root.grammarView = api;
})(typeof window === 'undefined' ? {} : window);
