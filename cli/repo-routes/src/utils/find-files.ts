import fs from 'node:fs';
import path from 'node:path';

/**
 * Recursively finds files whose basename matches a predicate.
 */
export async function findFiles(dir: string, match: (name: string) => boolean): Promise<string[]> {
	const out: string[] = [];
	if (!fs.existsSync(dir)) return out;

	const entries = await fs.promises.readdir(dir, { withFileTypes: true });
	for (const entry of entries) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			out.push(...await findFiles(full, match));
		} else if (entry.isFile() && match(entry.name)) {
			out.push(full);
		}
	}
	return out;
}
