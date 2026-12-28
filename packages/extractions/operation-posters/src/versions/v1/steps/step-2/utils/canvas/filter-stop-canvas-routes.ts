/* * */

import { OperationPostersV1ExtractionProperties } from '@tmlmobilidade/go-types-extractions';

import { type StopRouteDirection } from '../../../../types/interfaces.js';

/* * */

export async function filterStopCanvasRoutes(rows: StopRouteDirection[], config: Pick<OperationPostersV1ExtractionProperties, 'filters'>): Promise<StopRouteDirection[]> {
	//

	//
	// Prefer a direct match anywhere in the combined GTFS

	const selectedIds = new Set(config.filters.stop_ids);

	//
	// Apply Include or Exclude to the original GTFS rows

	const exclude = config.filters.mode === 'exclude';
	return rows.filter(row => selectedIds.has(row.stop_id) !== exclude);
}
