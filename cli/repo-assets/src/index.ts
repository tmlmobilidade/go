#!/usr/bin/env node

/* * */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/* * */

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const MODULES_DIR = path.join(PROJECT_ROOT, 'modules');
const SHARED_ASSETS_DIR = path.join(PROJECT_ROOT, 'assets');
const OUTPUT_FILE = process.argv[2] ?? path.join(PROJECT_ROOT, 'packages/consts/src/assets.ts');

const SKIP_PUBLIC_ENTRIES = new Set(['files', 'shared']);

/* * */
/* Utilities */

function toAssetKey(relativePath: string): string {
	const posixPath = relativePath.replace(/\\/g, '/');
	const withoutExt = posixPath.replace(/\.[^/.]+$/, '');
	return withoutExt
		.replace(/[^a-zA-Z0-9]+/g, '_')
		.replace(/_+/g, '_')
		.replace(/^_|_$/g, '')
		.toUpperCase();
}

async function* walkFiles(dir: string): AsyncGenerator<string> {
	const entries = await fs.promises.readdir(dir, { withFileTypes: true });
	for (const entry of entries) {
		const full = path.join(dir, entry.name);
		if (entry.isSymbolicLink()) continue;
		if (entry.isDirectory()) {
			yield* walkFiles(full);
		} else if (entry.isFile()) {
			yield full;
		}
	}
}

async function collectAssetEntries(rootDir: string, urlPrefix: string): Promise<Map<string, string>> {
	const entries = new Map<string, string>();
	if (!fs.existsSync(rootDir)) return entries;

	for await (const file of walkFiles(rootDir)) {
		const relative = path.relative(rootDir, file).split(path.sep).join('/');
		const key = toAssetKey(relative);
		if (entries.has(key)) {
			throw new Error(`Duplicate asset key "${key}" for "${relative}" (also "${entries.get(key)}")`);
		}
		entries.set(key, `${urlPrefix}${relative}`);
	}

	return entries;
}

/* * */
/* Frontend app discovery */

interface FrontendApp {
	appDir: string
	groupKey: string
	moduleName: string
	publicDir: string
}

function discoverFrontendApps(): FrontendApp[] {
	const apps: FrontendApp[] = [];
	if (!fs.existsSync(MODULES_DIR)) return apps;

	for (const moduleEntry of fs.readdirSync(MODULES_DIR, { withFileTypes: true })) {
		if (!moduleEntry.isDirectory()) continue;

		const appsDir = path.join(MODULES_DIR, moduleEntry.name, 'apps');
		if (!fs.existsSync(appsDir)) continue;

		for (const appEntry of fs.readdirSync(appsDir, { withFileTypes: true })) {
			if (!appEntry.isDirectory()) continue;
			if (!appEntry.name.startsWith('frontend')) continue;

			const suffix = appEntry.name === 'frontend'
				? null
				: appEntry.name.replace(/^frontend-/, '').replace(/-/g, '_');

			apps.push({
				appDir: path.join(appsDir, appEntry.name),
				groupKey: suffix ? `${moduleEntry.name}_${suffix}` : moduleEntry.name,
				moduleName: moduleEntry.name,
				publicDir: path.join(appsDir, appEntry.name, 'public'),
			});
		}
	}

	return apps.sort((a, b) => a.groupKey.localeCompare(b.groupKey));
}

/* * */
/* Symlinks */

function ensureSymlink(linkPath: string, targetPath: string) {
	fs.mkdirSync(path.dirname(linkPath), { recursive: true });
	fs.rmSync(linkPath, { force: true, recursive: true });
	fs.symlinkSync(targetPath, linkPath);
}

function setupSymlinks(apps: FrontendApp[]) {
	for (const app of apps) {
		fs.mkdirSync(app.publicDir, { recursive: true });
		const sharedLink = path.join(app.publicDir, 'shared');
		const sharedTarget = path.relative(app.publicDir, SHARED_ASSETS_DIR);
		console.log(`Setting up symlink at ${sharedLink}`);
		ensureSymlink(sharedLink, sharedTarget);

		if (app.groupKey === 'hub_docs') {
			const filesDir = path.join(app.appDir, 'content/files');
			const docsDir = path.join(app.appDir, 'content/docs');
			const docsAssetsLink = path.join(docsDir, 'assets');
			const publicFilesLink = path.join(app.publicDir, 'files');

			fs.mkdirSync(docsDir, { recursive: true });
			fs.mkdirSync(filesDir, { recursive: true });

			console.log(`Setting up symlink at ${docsAssetsLink} -> ../files`);
			ensureSymlink(docsAssetsLink, path.join('..', 'files'));

			console.log(`Setting up symlink at ${publicFilesLink} -> ../content/files`);
			ensureSymlink(publicFilesLink, path.join('..', 'content', 'files'));
		}
	}
}

/* * */
/* Codegen */

function emitGroup(name: string, entries: Map<string, string>): string[] {
	const lines = [`\t${name}: {`];
	const keys = [...entries.keys()].sort();
	for (const key of keys) {
		lines.push(`\t\t${key}: '${entries.get(key)}',`);
	}
	lines.push(`\t},`);
	return lines;
}

async function generateAssetsFile(apps: FrontendApp[]) {
	const groups: { entries: Map<string, string>, name: string }[] = [];

	const shared = await collectAssetEntries(SHARED_ASSETS_DIR, '/shared/');
	groups.push({ entries: shared, name: 'shared' });

	for (const app of apps) {
		if (!fs.existsSync(app.publicDir)) continue;

		const localEntries = new Map<string, string>();
		const publicEntries = await fs.promises.readdir(app.publicDir, { withFileTypes: true });

		for (const entry of publicEntries) {
			if (SKIP_PUBLIC_ENTRIES.has(entry.name)) continue;

			const full = path.join(app.publicDir, entry.name);
			if (entry.isSymbolicLink()) continue;

			if (entry.isDirectory()) {
				const nested = await collectAssetEntries(full, `/${entry.name}/`);
				for (const [key, url] of nested) {
					if (localEntries.has(key)) {
						throw new Error(`Duplicate local asset key "${key}" in ${app.groupKey}`);
					}
					localEntries.set(key, url);
				}
			} else if (entry.isFile()) {
				const key = toAssetKey(entry.name);
				if (localEntries.has(key)) {
					throw new Error(`Duplicate local asset key "${key}" in ${app.groupKey}`);
				}
				localEntries.set(key, `/${entry.name}`);
			}
		}

		if (localEntries.size > 0) {
			groups.push({ entries: localEntries, name: app.groupKey });
		}
	}

	const out: string[] = [
		'/**',
		' * Auto-generated by @tmlmobilidade/repo-assets.',
		' * Do not edit manually.',
		' */',
		'',
		'export const ASSETS = Object.freeze({',
	];

	for (const group of groups) {
		out.push(...emitGroup(group.name, group.entries));
		out.push('');
	}

	// Drop trailing blank line before close
	if (out.at(-1) === '') out.pop();
	out.push('} as const);');
	out.push('');

	fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
	fs.writeFileSync(OUTPUT_FILE, out.join('\n'));
	console.log(`Generated assets at ${OUTPUT_FILE}`);

	const { spawnSync } = await import('node:child_process');
	const lint = spawnSync('npm', ['--workspace', '@tmlmobilidade/consts', 'run', 'lint:fix'], {
		cwd: PROJECT_ROOT,
		stdio: 'inherit',
	});
	if (lint.status !== 0) {
		throw new Error('Failed to lint generated assets file');
	}
}

/* * */

async function main() {
	if (!fs.existsSync(SHARED_ASSETS_DIR)) {
		throw new Error(`Shared assets directory not found: ${SHARED_ASSETS_DIR}`);
	}

	const apps = discoverFrontendApps();
	setupSymlinks(apps);
	await generateAssetsFile(apps);
}

await main();
