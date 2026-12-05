#!/usr/bin/env node
// Offline structural checks: local documentation targets and contract dependencies.
const { existsSync, readFileSync, readdirSync } = require('node:fs');
const { resolve, join, dirname, relative, sep } = require('node:path');
const ts = require('typescript');
const root = resolve(__dirname, '..');
const contracts = join(root, 'lib/contracts');
const failures = [];

function files(directory) {
	return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
		const path = join(directory, entry.name);
		// Do not follow instruction/workspace symlinks outside this checkout.
		return entry.isDirectory() ? files(path) : entry.isFile() ? [path] : [];
	});
}

const markdown = [
	join(root, 'README.md'),
	...['.ai', 'docs', 'lib', 'tools', 'frontend'].flatMap((folder) =>
		files(join(root, folder)).filter((file) => file.endsWith('.md')),
	),
];
for (const file of markdown) {
	const text = readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '');
	for (const match of text.matchAll(/\]\(([^)]+)\)/g)) {
		const target = match[1]
			.replace(/\s+["'][\s\S]*["']$/, '')
			.replace(/^<|>$/g, '')
			.split('#')[0];
		if (!target || /^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
		if (!existsSync(resolve(dirname(file), target)))
			failures.push(`${relative(root, file)}: missing link ${target}`);
	}
}

const graph = new Map();
for (const file of files(contracts).filter((file) => file.endsWith('.ts'))) {
	const source = ts.createSourceFile(
		file,
		readFileSync(file, 'utf8'),
		ts.ScriptTarget.Latest,
		true,
	);
	const dependencies = [];
	for (const statement of source.statements) {
		if (
			(!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) ||
			!statement.moduleSpecifier
		)
			continue;
		const specifier = statement.moduleSpecifier.text;
		if (!specifier.startsWith('.')) continue;
		const base = resolve(dirname(file), specifier);
		const target = existsSync(base + '.ts') ? base + '.ts' : join(base, 'index.ts');
		if (!existsSync(target)) {
			failures.push(`${relative(root, file)}: missing dependency ${specifier}`);
			continue;
		}
		if (ts.isImportDeclaration(statement) && target.endsWith(sep + 'index.ts'))
			failures.push(
				`${relative(root, file)}: import the specific contract instead of ${specifier}`,
			);
		if (target.startsWith(contracts + sep)) dependencies.push(target);
	}
	graph.set(file, dependencies);
}
const visiting = new Set(),
	visited = new Set();
function visit(file) {
	if (visiting.has(file)) {
		failures.push(`Contract dependency cycle at ${relative(root, file)}`);
		return;
	}
	if (visited.has(file)) return;
	visiting.add(file);
	for (const dependency of graph.get(file) || []) visit(dependency);
	visiting.delete(file);
	visited.add(file);
}
for (const file of graph.keys()) visit(file);

if (failures.length) {
	console.error(failures.join('\n'));
	process.exitCode = 1;
} else {
	console.log(
		`Checked ${markdown.length} Markdown files and ${graph.size} contract modules: local file links and imports resolve; no contract cycles or internal barrel imports. Markdown anchors and external URLs are not checked.`,
	);
}
