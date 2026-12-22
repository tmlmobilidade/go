/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';

/* * */

/**
 * Get stop ID and latitude pairs for the given agency.
 * @param agencyId - The ID of the agency.
 * @returns The flag stop IDs paired with their stop's latitude.
 */
export async function getStopLatComparisons(agencyId: string): Promise<{ key: string, value: string }[]> {
	//

	//
	// Collect each agency flag's stop ID and the parent stop's latitude.
	const result = await goDb.infrastructure.stops.aggregate([
		{ $match: { 'flags.agency_ids': agencyId, 'is_deleted': false } },
		{ $unwind: '$flags' },
		{ $match: { 'flags.agency_ids': agencyId } },
		{ $group: { _id: { key: '$flags.stop_id', value: '$latitude' } } },
	]);

	return (result as unknown as { _id: { key: string, value: number } }[])
		.map(({ _id }) => ({ key: _id.key, value: String(_id.value) }));
}
