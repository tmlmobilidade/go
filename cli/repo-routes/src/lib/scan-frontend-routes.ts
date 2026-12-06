import path from 'node:path';

import { type RouteEntry } from '../types.js';
import { findFiles } from '../utils/find-files.js';
import { frontendGroupKey } from '../utils/frontend-group-key.js';
import { frontendUrlProperty } from '../utils/frontend-url-property.js';
import { removeRouteGroups } from '../utils/remove-route-groups.js';
import { sanitizeRouteName } from '../utils/sanitize-route-name.js';
import { toSnakeCase } from '../utils/to-snake-case.js';

/**
 * Scans a frontend app's src/app page.tsx files into PAGE_REGISTRY route entries.
 */
export async function scanFrontendRoutes(moduleName: string, appName: string, appDir: string): Promise<RouteEntry[]> {
	const appRoot = path.join(appDir, 'src/app');
	const pages = await findFiles(appRoot, name => name === 'page.tsx');
	const routes: RouteEntry[] = [];
	const groupKey = frontendGroupKey(moduleName, appName);
	const urlProperty = frontendUrlProperty(appName);

	for (const pageFile of pages) {
		const relative = path.relative(appRoot, pageFile);
		let dirPath = path.dirname(relative);
		if (dirPath === '.') continue;

		dirPath = removeRouteGroups(dirPath.replace(/\\/g, '/'));

		// Skip Next.js catch-all / optional catch-all segments (invalid const keys).
		if (dirPath.includes('[...') || dirPath.includes('[[')) continue;

		const paramMatches = [...dirPath.matchAll(/\[([a-zA-Z][a-zA-Z0-9]*)\]/g)];
		if (paramMatches.length > 0) {
			const paramNames = paramMatches.map(m => m[1]);
			const pathSegments: string[] = [];
			let tempPath = dirPath;

			while (true) {
				const match = tempPath.match(/^([^[]*)\[([a-zA-Z][a-zA-Z0-9]*)\](.*)$/);
				if (!match) break;
				const before = match[1].replace(/^\/|\/$/g, '');
				if (before) pathSegments.push(before);
				tempPath = match[3];
			}
			tempPath = tempPath.replace(/^\/|\/$/g, '');
			if (tempPath) pathSegments.push(tempPath);

			let basePath = pathSegments.join('/');
			basePath = removeRouteGroups(basePath);
			if (basePath.startsWith(`${moduleName}/`)) basePath = basePath.slice(moduleName.length + 1);
			if (basePath === moduleName) basePath = '';

			let routeName: string;
			if (paramNames.length > 1) {
				const lastParam = paramNames[paramNames.length - 1];
				const paramNoun = lastParam.replace(/Id$/, '').replace(/([A-Z])/g, '_$1').replace(/^_/, '');
				routeName = toSnakeCase(`${paramNoun}_DETAIL`);
			} else if (!basePath) {
				routeName = toSnakeCase(`${moduleName}_DETAIL`);
			} else {
				routeName = toSnakeCase(`${basePath}_DETAIL`);
			}
			routeName = sanitizeRouteName(routeName);

			let orderedPath = dirPath.replace(/\[([a-zA-Z][a-zA-Z0-9]*)\]/g, '${$1}');
			if (orderedPath.startsWith(`${moduleName}/`)) orderedPath = orderedPath.slice(moduleName.length + 1);
			const routePath = `/${orderedPath}`;

			routes.push({
				comment: routeName.replace(/_DETAIL$/, '').replace(/_LIST$/, '').replace(/_NEW_LIST$/, '').replace(/_NEW$/, ''),
				fileName: '',
				groupKey,
				moduleName,
				name: routeName,
				path: routePath,
				type: 'frontend',
				urlProperty,
				variables: paramNames,
			});
		} else {
			dirPath = removeRouteGroups(dirPath);
			if (dirPath.startsWith(`${moduleName}/`)) dirPath = dirPath.slice(moduleName.length + 1);
			if (dirPath === moduleName) dirPath = '';

			const routeName = sanitizeRouteName(toSnakeCase(dirPath ? `${dirPath}_LIST` : `${moduleName}_LIST`));
			const routePath = dirPath ? `/${dirPath}` : '/';

			routes.push({
				comment: routeName.replace(/_DETAIL$/, '').replace(/_LIST$/, '').replace(/_NEW_LIST$/, '').replace(/_NEW$/, ''),
				fileName: '',
				groupKey,
				moduleName,
				name: routeName,
				path: routePath,
				type: 'frontend',
				urlProperty,
				variables: [],
			});
		}
	}

	const seen = new Set<string>();
	return routes.filter((route) => {
		const key = `${route.name}:${route.path}`;
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	}).sort((a, b) => a.name.localeCompare(b.name));
}
