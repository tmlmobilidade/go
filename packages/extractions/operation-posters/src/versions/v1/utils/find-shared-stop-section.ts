/* * */

/**
 * A section must contain at least three consecutive, distinct stops.
 */
export function hasDistinctStopSection(stops: string[]): boolean {
	//

	return stops.some((stop, i) => i >= 2 && stop !== stops[i - 1] && stop !== stops[i - 2] && stops[i - 1] !== stops[i - 2]);
}

/* * */

/**
 * Find the longest shared section in the supplied travel order.
 * @param stops - Stops of the variant being checked.
 * @param reference - Reference stops in forward or reverse order.
 * @returns The longest matching section, or an empty array when none qualifies.
 */
export function findSharedStopSection(stops: string[], reference: string[]): string[] {
	//

	//
	// Extend only the start of each contiguous match, including repeated stops along the way

	let longest: string[] = [];

	for (let i = 0; i < stops.length - 2; i++) {
		for (let j = 0; j < reference.length - 2; j++) {
			if (stops[i] !== reference[j] || (i && j && stops[i - 1] === reference[j - 1])) continue;

			let length = 1;
			while (i + length < stops.length && stops[i + length] === reference[j + length]) length++;
			if (length < 3 || length <= longest.length) continue;

			const section = stops.slice(i, i + length);
			if (hasDistinctStopSection(section)) longest = section;
		}
	}

	return longest;
}
