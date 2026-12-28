/* * */

import { GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { GtfsHitouchStopTimesSchema } from '../../../gtfs-types/stop-times/stop-times.js';
import { type OperationPostersV1Context } from '../../context/type.js';
import { yieldToEventLoop } from '../../../utils/yield-to-event-loop.js';

/* * */

export async function exportStopTimesFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables) {
	//

	//
	// Export stop times for the same selected routes as trips.txt.
	// Use the final trip IDs from calendar processing.
	// Pattern annotations belong to shapesExt.txt.

	//
	// Prepare the stop times filter

	let exportedRows = 0;

	//
	// Export the stop times

	for (const stopTimeData of sqlTables.stop_times.all(`ORDER BY trip_id ASC, CAST(stop_sequence AS INTEGER) ASC`, [])) {
		const data = GtfsHitouchStopTimesSchema.parse({
			arrival_time: stopTimeData.arrival_time,
			departure_time: stopTimeData.departure_time,
			drop_off_type: stopTimeData.drop_off_type ?? 0,
			pickup_type: stopTimeData.pickup_type ?? 0,
			shape_dist_traveled: Number(stopTimeData.shape_dist_traveled ?? 0),
			stop_id: stopTimeData.stop_id,
			stop_sequence: Number(stopTimeData.stop_sequence ?? 0),
			timepoint: stopTimeData.timepoint ?? 0,
			trip_id: stopTimeData.trip_id,
		});

		await stepsContext.step_2.writers.stop_times.write(data);
		await yieldToEventLoop(++exportedRows);
	}

	//
	// Flush the stop times file

	await stepsContext.step_2.writers.stop_times.flush();

	Logger.info({ message: 'Exported stop_times.txt file.' });
}
