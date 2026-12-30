import { encodeRouteParams } from './encode-route-params.js';
import { type RouteEntry } from './types.js';

/**
 * Renders one PAGE_REGISTRY / API_REGISTRY property line for a route entry.
 */
export function emitRouteLine(route: RouteEntry): string {
	const configCall = '${getModuleConfig(\'' + route.moduleName + '\', \'' + route.urlProperty + '\')}';

	if (route.type === 'api') {
		const cleanApiPath = route.path.replace(new RegExp(`^/${route.moduleName}/api/?`), '');
		if (route.variables.length > 0) {
			const params = route.variables.map(v => `${v}: null | string | undefined`).join(', ');
			const encoded = encodeRouteParams(cleanApiPath);
			return `\t\t${route.name}: (${params}) => \`` + configCall + '/' + encoded + '`,';
		}
		return `\t\t${route.name}: \`` + configCall + '/' + cleanApiPath + '`,';
	}

	const cleanFrontendPath = route.path.replace(/^\//, '');
	if (route.variables.length > 0) {
		const params = [...new Set(route.variables)].map(v => `${v}: null | string | undefined`).join(', ');
		const encoded = encodeRouteParams(cleanFrontendPath);
		return `\t\t${route.name}: (${params}) => \`` + configCall + '/' + encoded + '`,';
	}

	if (!cleanFrontendPath) {
		return `\t\t${route.name}: \`` + configCall + '`,';
	}

	return `\t\t${route.name}: \`` + configCall + '/' + cleanFrontendPath + '`,';
}
