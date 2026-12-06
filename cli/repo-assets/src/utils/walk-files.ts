/**
 * Recursively yields real files under a directory, skipping symlinks.
 */

import fs from 'node:fs';
import path from 'node:path';

/* * */

export async function* walkFiles(dir: string): AsyncGenerator<string> {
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
