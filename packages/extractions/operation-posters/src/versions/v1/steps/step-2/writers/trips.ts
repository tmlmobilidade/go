/* * */

import { GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { GtfsHitouchTripsSchema } from '../../../gtfs-types/trips/trips.js';
import { yieldToEventLoop } from '../../../utils/yield-to-event-loop.js';
import { type OperationPostersV1Context } from '../../context/type.js';

/* * */

export async function exportTripsFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables, routeIds: ReadonlyMap<string, string>) {
	//

	//
	// Export trips.txt

	let exportedRows = 0;

	//
	// Export the trips

	for (const tripData of sqlTables.trips.all(`ORDER BY trip_id ASC`, [])) {
		//
		// Get the route ID

		const routeId = routeIds.get(tripData.route_id);
		if (!routeId) throw new Error(`Cannot export trip ${tripData.trip_id}: route ${tripData.route_id} was not exported.`);

		//
		// Validate and write the trip

		const data = GtfsHitouchTripsSchema.parse({
			direction_id: '0',
			route_id: routeId,
			service_id: tripData.service_id,
			shape_id: tripData.shape_id,
			trip_headsign: tripData.trip_headsign ?? undefined,
			trip_id: tripData.trip_id,
			wheelchair_accessible: tripData.wheelchair_accessible ?? '0',
		});
		await stepsContext.step_2.writers.trips.write(data);
		await yieldToEventLoop(++exportedRows);
	}

	//
	// Flush the trips file

	await stepsContext.step_2.writers.trips.flush();

	Logger.info({ message: 'Exported trips.txt file.' });
}
