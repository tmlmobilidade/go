import { spawnSync } from 'node:child_process';

import { PROJECT_ROOT } from '../constants.js';

/**
 * Runs eslint --fix on the go-consts-registries package after codegen.
 */
export function lintRegistries() {
	const lint = spawnSync('npm', ['--workspace', '@tmlmobilidade/go-consts-registries', 'run', 'lint:fix'], {
		cwd: PROJECT_ROOT,
		stdio: 'inherit',
	});
	if (lint.status !== 0) {
		throw new Error('Failed to lint generated route registry files');
	}
}
