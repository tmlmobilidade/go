/* * */

import { GtfsRtVehicleStopStatusValues } from '@tmlmobilidade/go-types-gtfs-rt';
import { OperationalDateIntSchema } from '@tmlmobilidade/go-types-shared';
import { type RawVehicleEventPtCimbalV1, type SimplifiedVehicleEvent, SimplifiedVehicleEventSchema } from '@tmlmobilidade/go-types-vehicle-events';
import { Dates } from '@tmlmobilidade/go-utils-dates';

/* * */

export async function parseRawVehicleEventPtCimbalV1(doc: RawVehicleEventPtCimbalV1): Promise<SimplifiedVehicleEvent> {
	const { vehicle } = doc.payload;
	const startDate = OperationalDateIntSchema.safeParse(vehicle.Trip.StartDate);

	return SimplifiedVehicleEventSchema.parse({
		_id: doc._id,
		agency_id: doc.agency_id,
		bearing: vehicle.Position.Bearing ?? null,
		created_at: doc.created_at,
		current_status: vehicle.CurrentStatus == null ? null : GtfsRtVehicleStopStatusValues[vehicle.CurrentStatus],
		latitude: vehicle.Position.Latitude,
		longitude: vehicle.Position.Longitude,
		odometer: vehicle.Position.Odometer ?? null,
		operational_date: startDate.data ?? Dates.fromUnixMilliseconds(doc.created_at).setZone('Europe/Lisbon', 'offset_only').operational_date_int,
		received_at: doc.received_at,
		speed: vehicle.Position.Speed ?? null,
		stop_id: vehicle.StopId || null,
		trip_id: vehicle.Trip.TripId,
		vehicle_id: vehicle.Vehicle.Id,
	});
}
