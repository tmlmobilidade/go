import fs from 'node:fs';
import path from 'node:path';

import { filterGitIgnored } from '../shared/filter-git-ignored.js';
import { walkFiles } from '../shared/walk-files.js';
import { toAssetKey } from './to-asset-key.js';

/**
 * Maps files under a root to ASSET_REGISTRY key → public URL entries.
 */
export async function collectAssetEntries(rootDir: string, urlPrefix: string): Promise<Map<string, string>> {
	const entries = new Map<string, string>();
	if (!fs.existsSync(rootDir)) return entries;

	const files: string[] = [];
	for await (const file of walkFiles(rootDir)) {
		files.push(file);
	}

	for (const file of filterGitIgnored(files)) {
		const relative = path.relative(rootDir, file).split(path.sep).join('/');
		const key = toAssetKey(relative);
		if (entries.has(key)) {
			throw new Error(`Duplicate asset key "${key}" for "${relative}" (also "${entries.get(key)}")`);
		}
		entries.set(key, `${urlPrefix}${relative}`);
	}

	return entries;
}
