/* * */

import { GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { GtfsHitouchStopsSchema } from '../../../gtfs-types/stops/stops.js';
import { type OperationPostersV1Context } from '../../context/type.js';
import { yieldToEventLoop } from '../../../utils/yield-to-event-loop.js';

/* * */

export async function exportStopsFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables) {
	//

	//
	// Validate and write stops referenced by stop times

	let exportedRows = 0;

	//
	// Export the stops

	for (const stopData of sqlTables.stops.all('WHERE stop_id IN (SELECT DISTINCT stop_id FROM stop_times)')) {
		//
		// Validate the stop data

		const data = GtfsHitouchStopsSchema.parse({
			location_type: stopData.location_type ?? '0',
			parent_station: stopData.parent_station ?? '',
			platform_code: stopData.platform_code ?? '',
			stop_code: stopData.stop_code,
			stop_id: stopData.stop_id,
			stop_lat: Number(stopData.stop_lat ?? undefined),
			stop_lon: Number(stopData.stop_lon ?? undefined),
			stop_name: stopData.stop_name,
			wheelchair_boarding: stopData.wheelchair_boarding ?? undefined,
		});

		//
		// Write the stop data

		await stepsContext.step_2.writers.stops.write(data);
		await yieldToEventLoop(++exportedRows);
	}

	//
	// Flush the stops file

	await stepsContext.step_2.writers.stops.flush();

	Logger.info({ message: 'Exported stops.txt file.' });
}
