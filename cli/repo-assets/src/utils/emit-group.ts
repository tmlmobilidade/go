/**
 * Renders one nested object block for the generated ASSET_REGISTRY constant.
 */
export function emitGroup(name: string, entries: Map<string, string>): string[] {
	const lines = [`\t${name}: {`];
	const keys = [...entries.keys()].sort();
	for (const key of keys) {
		lines.push(`\t\t${key}: '${entries.get(key)}',`);
	}
	lines.push(`\t},`);
	return lines;
}
