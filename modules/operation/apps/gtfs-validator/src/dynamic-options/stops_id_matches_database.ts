/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';

/* * */

/**
 * Get the stop IDs for the given agency.
 * @param agencyId - The ID of the agency.
 * @returns A promise that resolves to an array of stop IDs.
 */
export async function getStopIdOptions(agencyId: string): Promise<string[]> {
	//

	//
	// Collect distinct stop IDs for this agency from stop flags.
	const [result] = await goDb.infrastructure.stops.aggregate([
		{ $match: { 'flags.agency_ids': agencyId, 'is_deleted': false } },
		{ $unwind: '$flags' },
		{ $match: { 'flags.agency_ids': agencyId } },
		{ $group: { _id: '', stop_ids: { $addToSet: '$flags.stop_id' } } },
	]);

	//
	// Return the stop IDs as an array.
	return (result as undefined | { stop_ids?: string[] })?.stop_ids ?? [];
}
