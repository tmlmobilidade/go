/**
 * Turns a relative asset path into a SCREAMING_SNAKE_CASE ASSET_REGISTRY key.
 */
export function toAssetKey(relativePath: string): string {
	const posixPath = relativePath.replace(/\\/g, '/');
	const withoutExt = posixPath.replace(/\.[^/.]+$/, '');
	return withoutExt
		.replace(/[^a-zA-Z0-9]+/g, '_')
		.replace(/_+/g, '_')
		.replace(/^_|_$/g, '')
		.toUpperCase();
}
