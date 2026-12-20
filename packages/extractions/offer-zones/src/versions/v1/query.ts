/* * */

import { type AggregationPipeline } from '@tmlmobilidade/go-clients-mongo';
import { type OfferZonesV1ExtractionProperties } from '@tmlmobilidade/go-types-extractions';
import { type Zone } from '@tmlmobilidade/go-types-offer';

/**
 * Builds the aggregation pipeline from the permitted zones extraction properties.
 * @param properties The validated properties restricted to the user's permissions.
 * @returns The pipeline matching the selected operators, ordered by creation date.
 */
export function buildZonesExtractionPipeline(properties: OfferZonesV1ExtractionProperties): AggregationPipeline<Zone> {
	//

	//
	// Match the selected operators and preserve the list ordering
	//
	// A zone can belong to several operators, so it matches
	// when any of its operators is selected.

	return [
		{ $match: { agency_ids: { $in: properties.agency_ids } } },
		{ $sort: { created_at: -1 } },
		{ $project: { _id: 1, agency_ids: 1, code: 1, name: 1 } },
	];
}
