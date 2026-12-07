import { spawnSync } from 'node:child_process';

import { PROJECT_ROOT } from './constants.js';

/**
 * Drops paths that match .gitignore (via git check-ignore).
 */
export function filterGitIgnored(paths: string[]): string[] {
	if (paths.length === 0) return paths;

	const result = spawnSync('git', ['check-ignore', '--stdin', '-z'], {
		cwd: PROJECT_ROOT,
		encoding: 'buffer',
		input: Buffer.from(`${paths.join('\0')}\0`),
	});

	// 0 = some ignored, 1 = none ignored; both are success for our purposes.
	if (result.status !== 0 && result.status !== 1) {
		throw new Error(`git check-ignore failed with status ${result.status}`);
	}

	const ignored = new Set(
		(result.stdout?.toString('utf8') ?? '')
			.split('\0')
			.filter(Boolean),
	);

	return paths.filter(filePath => !ignored.has(filePath));
}
