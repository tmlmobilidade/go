/**
 * Removes Next.js route groups like (authenticated) from a path.
 */
export function removeRouteGroups(dirPath: string): string {
	return dirPath
		.replace(/\([^)]+\)\//g, '')
		.replace(/\/\([^)]+\)/g, '')
		.replace(/^\([^)]+\)$/g, '')
		.replace(/^\//, '');
}
