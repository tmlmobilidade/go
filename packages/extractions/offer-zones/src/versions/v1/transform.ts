/* * */

import { type Zone, ZoneSchema } from '@tmlmobilidade/go-types-offer';

import { type OfferZonesV1OutputRowInput } from './types.js';

/**
 * Converts a zone into a CSV output row.
 * @param zone The stored zone, which can contain missing or invalid historical fields.
 * @returns The formatted fields, ready for validation of each CSV cell.
 */
export function parseZonesExtraction(zone: Partial<Zone>): OfferZonesV1OutputRowInput {
	//

	//
	// Separate operator IDs with "|" within the CSV cell,
	// leaving it empty when the stored list is missing or invalid.

	const agencyIdsResult = ZoneSchema.shape.agency_ids.safeParse(zone.agency_ids);
	const formattedAgencyIds = agencyIdsResult.success ? agencyIdsResult.data.join('|') : '';

	//
	// Build the output row

	return {
		_id: zone._id,
		agency_ids: formattedAgencyIds,
		code: zone.code,
		name: zone.name,
	};
}
