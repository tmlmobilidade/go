import fs from 'node:fs';
import path from 'node:path';

import { findFiles } from '../shared/find-files.js';
import { sanitizeRouteName } from '../shared/sanitize-route-name.js';
import { toSnakeCase } from '../shared/to-snake-case.js';
import { type RouteEntry } from '../shared/types.js';
import { extractInstancePaths } from './extract-instance-paths.js';

/**
 * Scans API endpoint route files into API_REGISTRY route entries.
 */
export async function scanApiRoutes(moduleName: string, endpointsDir: string): Promise<RouteEntry[]> {
	if (!fs.existsSync(endpointsDir)) return [];

	const routesFiles = await findFiles(
		endpointsDir,
		name => name === 'routes.ts' || name.endsWith('.routes.ts'),
	);
	const routes: RouteEntry[] = [];

	for (const routesFile of routesFiles) {
		const content = await fs.promises.readFile(routesFile, 'utf8');
		const endpointName = path.basename(path.dirname(routesFile));
		let fileName = endpointName;

		const namespaceMatch = content.match(/^\s*(?:const\s+)?(namespace|NAMESPACE)\s*=\s*['"]([^'"]+)['"]/m);
		const namespace = (namespaceMatch?.[2] ?? endpointName).replace(/^\/+/, '');

		const filePaths = extractInstancePaths(content);
		const listPaths = filePaths
			.map(p => p.replace(/^\//, ''))
			.filter(p => p && !/:[a-zA-Z][a-zA-Z0-9]*/.test(p));

		const hasListPath = (resource: string) => listPaths.includes(resource);

		for (const rawPath of filePaths) {
			const namespaceForPath = namespace.replace(/:([a-zA-Z][a-zA-Z0-9]*)/g, '${$1}');
			const cleanPath = rawPath.replace(/^\//, '');
			const isDetailRoute = /^:[a-zA-Z][a-zA-Z0-9]*/.test(cleanPath);
			const cleanPathForRoute = cleanPath.replace(/:([a-zA-Z][a-zA-Z0-9]*)/g, '${$1}');

			const combinedPath = `${namespace}/${cleanPath}`;
			const routeVariables = [...combinedPath.matchAll(/:([a-zA-Z][a-zA-Z0-9]*)/g)].map(m => `:${m[1]}`);
			const uniqueVariables = [...new Set(routeVariables)];

			let fullRoutePath: string;
			if (rawPath === '/' || !cleanPath) {
				fullRoutePath = `/${namespaceForPath}`;
			} else if (cleanPathForRoute.startsWith('.')) {
				fullRoutePath = `/${namespaceForPath}${cleanPathForRoute}`;
			} else {
				fullRoutePath = `/${namespaceForPath}/${cleanPathForRoute}`;
			}

			const routePath = `/${moduleName}/api${fullRoutePath}`;

			const namespaceParts = namespace.replace(/^\//, '').split('/').filter(part => !part.startsWith(':'));
			const lastNamespacePart = namespaceParts.at(-1) ?? endpointName;

			let routeName: string;
			if (rawPath === '/' || !cleanPath) {
				routeName = /:[a-zA-Z][a-zA-Z0-9]*$/.test(namespace)
					? toSnakeCase(`${lastNamespacePart}_DETAIL`)
					: toSnakeCase(`${lastNamespacePart}_LIST`);
			} else if (isDetailRoute) {
				const suffixAfterVar = cleanPath.replace(/^:[a-zA-Z][a-zA-Z0-9]*\/?/, '');
				if (!suffixAfterVar) {
					routeName = toSnakeCase(`${lastNamespacePart}_DETAIL`);
				} else {
					const suffixName = suffixAfterVar
						.replace(/\//g, '_')
						.replace(/-/g, '_')
						.replace(/:[a-zA-Z][a-zA-Z0-9]*/g, 'VAR');
					routeName = toSnakeCase(`${lastNamespacePart}_DETAIL_${suffixName}`);
				}
			} else if (/^[^/:]+\/:[a-zA-Z][a-zA-Z0-9]*($|\/)/.test(cleanPath)) {
				const resourcePart = cleanPath.replace(/^([^/]+)\/:.*/, '$1');
				const suffixAfterParam = cleanPath.replace(/^[^/]+\/:[a-zA-Z][a-zA-Z0-9]*\/?/, '');
				if (suffixAfterParam && suffixAfterParam !== cleanPath) {
					const suffixName = suffixAfterParam.replace(/\//g, '_').replace(/-/g, '_');
					routeName = toSnakeCase(`${lastNamespacePart}_${resourcePart}_DETAIL_${suffixName}`);
				} else if (hasListPath(resourcePart)) {
					routeName = toSnakeCase(`${lastNamespacePart}_${resourcePart}_DETAIL`);
				} else {
					const routeSuffix = cleanPath
						.replace(/:[a-zA-Z][a-zA-Z0-9]*/g, '')
						.replace(/\//g, '_')
						.replace(/-/g, '_');
					routeName = toSnakeCase(`${lastNamespacePart}_${routeSuffix}`);
				}
			} else {
				const routeSuffix = cleanPath
					.replace(/:[a-zA-Z][a-zA-Z0-9]*/g, '')
					.replace(/\//g, '_')
					.replace(/-/g, '_');
				routeName = toSnakeCase(`${lastNamespacePart}_${routeSuffix}`);
			}

			routeName = sanitizeRouteName(routeName);

			if (moduleName === 'hub' && (namespace === 'v1/agencies' || namespace === 'v1/organizations')) {
				routeName = `CORE_${routeName}`;
				fileName = 'core';
			}

			routes.push({
				comment: fileName.toUpperCase(),
				fileName,
				groupKey: moduleName,
				moduleName,
				name: routeName,
				path: routePath,
				type: 'api',
				urlProperty: 'api_url',
				variables: uniqueVariables.map(v => v.slice(1)),
			});
		}
	}

	const seen = new Set<string>();
	return routes.filter((route) => {
		const key = `${route.name}:${route.path}|${route.fileName}|${route.variables.join(' ')}`;
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	}).sort((a, b) => a.name.localeCompare(b.name));
}
