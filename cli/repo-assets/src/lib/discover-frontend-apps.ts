/**
 * Finds every frontend app under modules and its public directory.
 */

import fs from 'node:fs';
import path from 'node:path';

import { MODULES_DIR } from '../constants.js';
import { type FrontendApp } from '../types.js';

/* * */

export function discoverFrontendApps(): FrontendApp[] {
	const apps: FrontendApp[] = [];
	if (!fs.existsSync(MODULES_DIR)) return apps;

	for (const moduleEntry of fs.readdirSync(MODULES_DIR, { withFileTypes: true })) {
		if (!moduleEntry.isDirectory()) continue;

		const appsDir = path.join(MODULES_DIR, moduleEntry.name, 'apps');
		if (!fs.existsSync(appsDir)) continue;

		for (const appEntry of fs.readdirSync(appsDir, { withFileTypes: true })) {
			if (!appEntry.isDirectory()) continue;
			if (!appEntry.name.startsWith('frontend')) continue;

			const suffix = appEntry.name === 'frontend'
				? null
				: appEntry.name.replace(/^frontend-/, '').replace(/-/g, '_');

			apps.push({
				appDir: path.join(appsDir, appEntry.name),
				groupKey: suffix ? `${moduleEntry.name}_${suffix}` : moduleEntry.name,
				moduleName: moduleEntry.name,
				publicDir: path.join(appsDir, appEntry.name, 'public'),
			});
		}
	}

	return apps.sort((a, b) => a.groupKey.localeCompare(b.groupKey));
}
