import fs from 'node:fs';
import path from 'node:path';

import { scanApiRoutes } from '../api/scan-api-routes.js';
import { scanFrontendRoutes } from '../pages/scan-frontend-routes.js';
import { MODULES_DIR } from './constants.js';
import { type RouteEntry } from './types.js';

/**
 * Walks all modules and collects frontend + API route entries.
 */
export async function collectModuleRoutes(): Promise<RouteEntry[]> {
	const collected: RouteEntry[] = [];
	if (!fs.existsSync(MODULES_DIR)) return collected;

	for (const moduleEntry of fs.readdirSync(MODULES_DIR, { withFileTypes: true })) {
		if (!moduleEntry.isDirectory()) continue;

		const moduleName = moduleEntry.name;
		const appsDir = path.join(MODULES_DIR, moduleName, 'apps');
		if (!fs.existsSync(appsDir)) continue;

		console.log(`Processing module: ${moduleName}`);

		for (const appEntry of fs.readdirSync(appsDir, { withFileTypes: true })) {
			if (!appEntry.isDirectory()) continue;
			if (!appEntry.name.startsWith('frontend')) continue;

			const appDir = path.join(appsDir, appEntry.name);
			console.log(`  Scanning frontend routes (${appEntry.name})...`);
			collected.push(...await scanFrontendRoutes(moduleName, appEntry.name, appDir));
		}

		const apiEndpoints = path.join(appsDir, 'api', 'src', 'endpoints');
		if (fs.existsSync(apiEndpoints)) {
			console.log('  Scanning API routes...');
			collected.push(...await scanApiRoutes(moduleName, apiEndpoints));
		}
	}

	return collected;
}
