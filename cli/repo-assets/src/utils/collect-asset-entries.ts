/**
 * Maps files under a root to ASSETS key → public URL entries.
 */

import fs from 'node:fs';
import path from 'node:path';

import { toAssetKey } from './to-asset-key.js';
import { walkFiles } from './walk-files.js';

/* * */

export async function collectAssetEntries(rootDir: string, urlPrefix: string): Promise<Map<string, string>> {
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
