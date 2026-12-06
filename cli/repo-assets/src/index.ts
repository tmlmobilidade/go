#!/usr/bin/env node

/**
 * Entrypoint: symlink shared assets into frontend apps and regenerate ASSETS.
 */

import fs from 'node:fs';

import { SHARED_ASSETS_DIR } from './constants.js';
import { discoverFrontendApps } from './lib/discover-frontend-apps.js';
import { generateAssetsFile } from './lib/generate-assets-file.js';
import { setupSymlinks } from './lib/setup-symlinks.js';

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
