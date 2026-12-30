/**
 * Wraps ${param} placeholders with encodeURIComponent for generated route helpers.
 */
export function encodeRouteParams(routePath: string): string {
	return routePath.replace(/\$\{([a-zA-Z][a-zA-Z0-9]*)\}/g, '${encodeURIComponent($1 ?? false)}');
}
