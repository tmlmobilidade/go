/* * */

import { type GtfsTrips } from '@tmlmobilidade/go-types-gtfs';
import { type Plan } from '@tmlmobilidade/go-types-operation';
import { getQualifiedRouteId, getQualifiedServiceId, getQualifiedShapeId, getQualifiedTripId } from '@tmlmobilidade/go-utils-gtfs-export';
import { type GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchTrips, GtfsHitouchTripsSchema } from '../../../gtfs-types/trips/trips.js';
import { type OperationPostersV1Context } from '../../context/type.js';

/* * */

export async function writeStep1TripsFile(stepsContext: OperationPostersV1Context, planData: Plan, sqlTables: GtfsStrictV30SQLTables) {
	//

	for await (const tripItem of sqlTables.trips.stream('ORDER BY trip_id ASC')) {
		const tripData: GtfsTrips = tripItem;
		const parsedTripsRow: GtfsHitouchTrips = {
			direction_id: tripData.direction_id,
			route_id: getQualifiedRouteId(planData.agency_id, tripData.route_id),
			service_id: getQualifiedServiceId(planData._id, planData.agency_id, tripData.service_id),
			shape_id: getQualifiedShapeId(planData._id, planData.agency_id, tripData.shape_id),
			trip_headsign: tripData.trip_headsign,
			trip_id: getQualifiedTripId(planData._id, planData.agency_id, tripData.trip_id),
			wheelchair_accessible: tripData.wheelchair_accessible,
		};
		const validatedTripsRow = GtfsHitouchTripsSchema.parse(parsedTripsRow);
		await stepsContext.step_1.writers.trips.write(validatedTripsRow);
	}

	await stepsContext.step_1.writers.trips.flush();

	Logger.info({ message: 'Exported trips.txt file.' });
}
