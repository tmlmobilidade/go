import fs from 'node:fs';

import { SHARED_ASSETS_DIR } from '../shared/constants.js';
import { discoverFrontendApps } from '../shared/discover-frontend-apps.js';
import { generateAssetsFile } from './generate-assets-file.js';
import { setupSymlinks } from './setup-symlinks.js';

/**
 * Symlinks shared assets into frontend apps and regenerates ASSET_REGISTRY.
 */
export async function runAssets() {
	if (!fs.existsSync(SHARED_ASSETS_DIR)) {
		throw new Error(`Shared assets directory not found: ${SHARED_ASSETS_DIR}`);
	}

	const apps = discoverFrontendApps();
	setupSymlinks(apps);
	await generateAssetsFile(apps);
}
