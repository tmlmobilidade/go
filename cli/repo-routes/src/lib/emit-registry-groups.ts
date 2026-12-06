import { type RouteEntry } from '../types.js';
import { emitRouteLine } from './emit-route-line.js';

/**
 * Emits nested module/app groups for a PAGE_REGISTRY or API_REGISTRY body.
 */
export function emitRegistryGroups(routes: RouteEntry[]): string[] {
	const lines: string[] = [];
	const groupKeys = [...new Set(routes.map(r => r.groupKey))].sort();

	for (const groupKey of groupKeys) {
		const groupRoutes = routes.filter(r => r.groupKey === groupKey);
		if (groupRoutes.length === 0) continue;

		const deduped: RouteEntry[] = [];
		const seenNames = new Set<string>();
		const sorted = [...groupRoutes].sort((a, b) => {
			const fileCmp = a.fileName.localeCompare(b.fileName);
			return fileCmp !== 0 ? fileCmp : a.name.localeCompare(b.name);
		});
		for (const route of sorted) {
			if (seenNames.has(route.name)) continue;
			seenNames.add(route.name);
			deduped.push(route);
		}

		const moduleName = deduped[0].moduleName;
		const urlProperty = deduped[0].urlProperty;

		lines.push('');
		lines.push(`\t${groupKey}: {`);
		lines.push('\t\t// BASE');
		lines.push('\t\tBASE: `' + '${getModuleConfig(\'' + moduleName + '\', \'' + urlProperty + '\')}' + '`,');
		lines.push('');

		let previousComment = '';
		let firstRoute = true;
		for (const route of deduped) {
			if (route.comment !== previousComment) {
				if (!firstRoute) lines.push('');
				lines.push(`\t\t// ${route.comment}`);
				previousComment = route.comment;
			}
			firstRoute = false;
			lines.push(emitRouteLine(route));
		}

		lines.push('\t},');
	}

	return lines;
}
