/**
 * Extracts path string literals from Fastify instance.get/post/put/delete calls.
 */
export function extractInstancePaths(content: string): string[] {
	const lines = content.split(/\r?\n/);
	const paths: string[] = [];
	let inInstanceCall = false;

	for (const line of lines) {
		if (/instance\.(get|post|put|delete)\s*\(/.test(line)) {
			const match = line.match(/['"]([^'"]+)['"]/);
			if (match) {
				paths.push(match[1]);
				inInstanceCall = false;
			} else {
				inInstanceCall = true;
			}
		} else if (inInstanceCall) {
			const match = line.match(/['"]([^'"]+)['"]/);
			if (match) {
				paths.push(match[1]);
				inInstanceCall = false;
			}
		}
	}

	return paths.filter(Boolean);
}
