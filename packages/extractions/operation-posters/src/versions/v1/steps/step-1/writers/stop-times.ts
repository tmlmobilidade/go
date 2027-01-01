/* * */

import { type GtfsStopTimes } from '@tmlmobilidade/go-types-gtfs';
import { type Plan } from '@tmlmobilidade/go-types-operation';
import { getQualifiedTripId } from '@tmlmobilidade/go-utils-gtfs-export';
import { type GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchStopTimes, GtfsHitouchStopTimesSchema } from '../../../gtfs-types/stop-times/index.js';
import { type OperationPostersV1Context } from '../../context/type.js';

/* * */

export async function writeStep1StopTimesFile(stepsContext: OperationPostersV1Context, planData: Plan, sqlTables: GtfsStrictV30SQLTables) {
	//

	for await (const stopTimeItem of sqlTables.stop_times.stream('ORDER BY trip_id ASC, CAST(stop_sequence AS INTEGER) ASC')) {
		const stopTimeData: GtfsStopTimes = stopTimeItem;
		const parsedTripsRow: GtfsHitouchStopTimes = {
			arrival_time: stopTimeData.arrival_time,
			departure_time: stopTimeData.departure_time,
			drop_off_type: stopTimeData.drop_off_type ?? '0',
			pickup_type: stopTimeData.pickup_type ?? '0',
			shape_dist_traveled: stopTimeData.shape_dist_traveled ?? 0,
			stop_id: stopTimeData.stop_id,
			stop_sequence: stopTimeData.stop_sequence,
			timepoint: stopTimeData.timepoint ?? '0',
			trip_id: getQualifiedTripId(planData._id, planData.agency_id, stopTimeData.trip_id),
		};
		const validatedTripsRow = GtfsHitouchStopTimesSchema.parse(parsedTripsRow);
		await stepsContext.step_1.writers.stop_times.write(validatedTripsRow);
	}

	await stepsContext.step_1.writers.stop_times.flush();

	Logger.info({ message: 'Exported stop_times.txt file.' });
}
