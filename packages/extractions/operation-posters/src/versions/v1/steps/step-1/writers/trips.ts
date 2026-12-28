/* * */

import { TripsSchema } from '@tmlmobilidade/go-types-gtfs-hitouch';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type OperationPostersV1Context, type OperationPostersV1Tables } from '../steps/context/type.js';
import { yieldToEventLoop } from '../utils/yield-to-event-loop.js';

/* * */

export async function exportTripsFile(context: OperationPostersV1Context, sqlTables: OperationPostersV1Tables, routeIds: ReadonlyMap<string, string>) {
	//

	for await (const tripItem of sqlTables.trips.stream('ORDER BY trip_id ASC')) {
		const tripData: GtfsTrips = tripItem;
		const parsedTripsRow: HubV1GtfsTripsInput = {
			bikes_allowed: tripData.bikes_allowed,
			block_id: undefined, // getQualifiedBlockId(planData.agency_id, tripData.block_id),
			cars_allowed: tripData.cars_allowed,
			direction_id: tripData.direction_id,
			pattern_id: getQualifiedPatternId(planData.agency_id, tripData.shape_id),
			route_id: getQualifiedRouteId(planData.agency_id, tripData.route_id),
			service_id: getQualifiedServiceId(planData._id, planData.agency_id, tripData.service_id),
			shape_id: getQualifiedShapeId(planData._id, planData.agency_id, tripData.shape_id),
			trip_headsign: tripData.trip_headsign,
			trip_id: getQualifiedTripId(planData._id, planData.agency_id, tripData.trip_id),
			trip_short_name: tripData.trip_short_name,
			wheelchair_accessible: tripData.wheelchair_accessible,
		};
		const validatedTripsRow = HubV1GtfsTripsSchema.parse(parsedTripsRow);
		await context.writers.trips.write(validatedTripsRow);
	}

	await context.writers.trips.flush();

	Logger.info({ message: 'Exported trips.txt file.' });
}
