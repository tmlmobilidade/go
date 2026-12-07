/**
 * Builds the PAGE_REGISTRY top-level key for a module frontend app.
 */
export function frontendGroupKey(moduleName: string, appName: string): string {
	if (appName === 'frontend') return moduleName;
	const suffix = appName.replace(/^frontend-/, '').replace(/-/g, '_');
	return `${moduleName}_${suffix}`;
}
