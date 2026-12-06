/**
 * Mounts shared assets (and docs file aliases) into each frontend public/.
 */

import fs from 'node:fs';
import path from 'node:path';

import { SHARED_ASSETS_DIR } from '../constants.js';
import { type FrontendApp } from '../types.js';
import { ensureSymlink } from '../utils/ensure-symlink.js';

/* * */

export function setupSymlinks(apps: FrontendApp[]) {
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
