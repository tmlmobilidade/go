/**
 * Replaces path with a symlink to target (creates parent dirs as needed).
 */

import fs from 'node:fs';
import path from 'node:path';

/* * */

export function ensureSymlink(linkPath: string, targetPath: string) {
	fs.mkdirSync(path.dirname(linkPath), { recursive: true });
	fs.rmSync(linkPath, { force: true, recursive: true });
	fs.symlinkSync(targetPath, linkPath);
}
