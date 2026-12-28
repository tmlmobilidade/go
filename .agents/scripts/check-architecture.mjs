import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { posix as path } from 'node:path';
import ts from 'typescript';

const legacy = new Set(['types', 'interfaces', 'mongo', 'controllers', 'writers'].map(name => '@tmlmobilidade/' + name));
const dependencyFields = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'];

// Parse TS/JS so strings in comments, SQL and fixtures stay out of the dependency graph.
function visitImports(file, code, check) {
	const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest);
	function visit(node) {
		let specifier;
		if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) specifier = node.moduleSpecifier;
		if (ts.isExternalModuleReference(node)) specifier = node.expression;
		if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) specifier = node.argument.literal;
		if (ts.isCallExpression(node)) {
			const isRequire = ts.isIdentifier(node.expression) && node.expression.text === 'require';
			if (isRequire || node.expression.kind === ts.SyntaxKind.ImportKeyword) specifier = node.arguments[0];
		}
		if (specifier && ts.isStringLiteralLike(specifier)) {
			check(specifier.text, source.getLineAndCharacterOfPosition(specifier.getStart(source)).line + 1);
		}
		ts.forEachChild(node, visit);
	}
	visit(source);
}

function packageName(specifier) {
	return specifier.split('/').slice(0, specifier.startsWith('@') ? 2 : 1).join('/');
}

function owner(file, byDir) {
	for (let dir = file; dir !== '.' && dir !== '/'; dir = path.dirname(dir)) {
		if (byDir.has(dir)) return byDir.get(dir);
	}
}

function boundary(from, to, name) {
	const ui = from.dir.startsWith('packages/ui/') || from.dir === 'packages/legacy/ui';
	if (legacy.has(name)) return 'legacy-dependency';
	if (name.startsWith('@mantine/') && !ui) return 'direct-mantine';
	if (name === 'fastify' && from.dir !== 'packages/clients/fastify' && !(from.app && from.dir.endsWith('-coordinator'))) return 'direct-fastify';
	if (name === '@tmlmobilidade/ui' && !ui && !from.frontend) return 'node-imports-ui';
	if (!to || from === to) return;
	if (to.app) return 'imports-app';
	if (to.module && !from.module) return 'external-imports-module';
	if (to.module && to.module !== from.module) return 'cross-module';
}

// Check each edge for a return path. Report the edge as the stable key, with a witness path for diagnosis.
function returnPath(start, goal) {
	const paths = new Map([[start, [start.name]]]);
	for (const [current, route] of paths) {
		if (current === goal) return route;
		for (const next of current.edges.keys()) {
			if (!paths.has(next)) paths.set(next, [...route, next.name]);
		}
	}
}

export function inspectArchitecture(files, read) {
	const byDir = new Map();
	const byName = new Map();
	const issues = new Map();

	for (const file of files.filter(file => file.endsWith('/package.json'))) {
		const manifest = JSON.parse(read(file));
		const dir = path.dirname(file);
		const [root, module, kind, app] = dir.split('/');
		const { name } = manifest;
		if (!name || byName.has(name)) throw new Error(file + ' has a missing or duplicate workspace name: ' + name);
		const workspace = {
			app: root === 'modules' && kind === 'apps',
			dir,
			edges: new Map(),
			file,
			frontend: kind === 'apps' && app?.startsWith('frontend'),
			manifest,
			module: root === 'modules' ? module : undefined,
			name,
		};
		byDir.set(dir, workspace);
		byName.set(name, workspace);
	}

	function check(from, file, specifier, line) {
		const location = line ? file + ':' + line : file;
		const local = specifier.startsWith('.') || specifier.startsWith('@/');
		let to;
		if (local) {
			const target = specifier.startsWith('@/') ? path.join(from.dir, 'src', specifier.slice(2)) : path.join(path.dirname(file), specifier);
			to = owner(target, byDir);
			if (to === from) {
				const src = from.dir + '/src/';
				if (file.startsWith(src) && !target.startsWith(src)) issues.set('escapes-src ' + file + ' ' + specifier, location);
				return;
			}
		} else {
			to = byName.get(packageName(specifier));
		}
		const rule = boundary(from, to, to?.name ?? packageName(specifier)) ?? (local ? 'relative-workspace-import' : undefined);
		if (rule) issues.set([rule, file, specifier].join(' '), location);
		if (to && to !== from) from.edges.set(to, location);
	}

	for (const workspace of byDir.values()) {
		for (const field of dependencyFields) {
			for (const name of Object.keys(workspace.manifest[field] ?? {})) check(workspace, workspace.file, name);
		}
	}
	for (const file of files) {
		if (!/\.[cm]?[jt]sx?$/.test(file)) continue;
		const from = owner(file, byDir);
		if (from) visitImports(file, read(file), (specifier, line) => check(from, file, specifier, line));
	}
	for (const from of byDir.values()) {
		for (const [to, location] of from.edges) {
			const route = returnPath(to, from);
			if (route) issues.set('cycle ' + from.name + ' ' + to.name, location + ' ' + [from.name, ...route].join(' -> '));
		}
	}
	return { count: byDir.size, issues };
}

export function compareBaseline(issues, baseline) {
	const errors = [];
	for (const [key, location] of issues) {
		if (!baseline.has(key)) errors.push(location + ' — ' + key);
	}
	for (const key of baseline) {
		if (!issues.has(key)) errors.push('Remove resolved exception from architecture-baseline.txt: ' + key);
	}
	return errors;
}

if (import.meta.main) {
	const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', 'modules', 'packages', 'cli'], {
		encoding: 'utf8',
		maxBuffer: 32 * 1024 * 1024,
	}).split('\0').filter(file => file && existsSync(file));
	const { count, issues } = inspectArchitecture(files, file => readFileSync(file, 'utf8'));
	if (!count) throw new Error('No workspaces found. Run from the repository root.');
	const baseline = new Set(readFileSync(new URL('./architecture-baseline.txt', import.meta.url), 'utf8').split(/\r?\n/).filter(Boolean));
	const errors = compareBaseline(issues, baseline);
	for (const error of errors) process.stderr.write(error + '\n');
	process.stdout.write(`Architecture: ${count} workspaces, ${baseline.size} recorded exceptions, ${errors.length} discrepancies.\n`);
	if (errors.length) process.exitCode = 1;
}
