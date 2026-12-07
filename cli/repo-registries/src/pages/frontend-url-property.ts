/**
 * Resolves the getModuleConfig URL property for a frontend app folder name.
 */
export function frontendUrlProperty(appName: string): string {
	if (appName === 'frontend') return 'frontend_url';
	const suffix = appName.replace(/^frontend-/, '').replace(/-/g, '_');
	return `frontend_${suffix}_url`;
}
