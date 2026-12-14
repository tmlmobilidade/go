/* * */

import { type GtfsStrictV30Stops } from '@tmlmobilidade/go-types-gtfs-strict';
import { streamCsvFile } from '@tmlmobilidade/go-utils-exec';
import path from 'node:path';

import { type NormalizePlansTaskContext } from '../context/init-context.js';

/* * */

type PlanSummaryStop = Pick<GtfsStrictV30Stops, 'stop_id' | 'stop_name'>;

/**
 * Reads the stop IDs and names from stops.txt for the plan summary.
 */
export async function getPlanSummaryStops(context: NormalizePlansTaskContext): Promise<PlanSummaryStop[]> {
	//

	const stops: PlanSummaryStop[] = [];

	await streamCsvFile<PlanSummaryStop>(path.join(context.paths.extracted_dir_path, 'stops.txt'), async (row) => {
		stops.push({
			stop_id: row.stop_id,
			stop_name: row.stop_name,
		});
	});

	return stops;
}
