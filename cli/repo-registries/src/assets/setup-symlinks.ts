import fs from 'node:fs';
import path from 'node:path';

import { SHARED_ASSETS_DIR } from '../shared/constants.js';
import { ensureSymlink } from '../shared/ensure-symlink.js';
import { type FrontendApp } from '../shared/types.js';

/**
 * Mounts shared assets into each frontend public/.
 */
export function setupSymlinks(apps: FrontendApp[]) {
	for (const app of apps) {
		fs.mkdirSync(app.publicDir, { recursive: true });
		const sharedLink = path.join(app.publicDir, 'shared');
		const sharedTarget = path.relative(app.publicDir, SHARED_ASSETS_DIR);
		console.log(`Setting up symlink at ${sharedLink}`);
		ensureSymlink(sharedLink, sharedTarget);
	}
}
