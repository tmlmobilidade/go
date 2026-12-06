/**
 * Strips route-group noise and normalizes a route name to a valid const key.
 */
export function sanitizeRouteName(value: string): string {
	let name = value
		.replace(/\([^)]+\)/g, '')
		.replace(/\[\.\.\./g, '')
		.replace(/\[|\]/g, '')
		.replace(/[./]/g, '_')
		.replace(/-/g, '_')
		.replace(/_+/g, '_')
		.replace(/^_/, '')
		.replace(/_$/, '');

	if (/^[0-9]/.test(name)) name = `R_${name}`;
	return name;
}
