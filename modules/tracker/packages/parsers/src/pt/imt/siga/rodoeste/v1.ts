/* * */

import { type RawVehicleEventPtImtSigaRodoesteV1, type SimplifiedVehicleEvent, SimplifiedVehicleEventSchema } from '@tmlmobilidade/go-types-vehicle-events';
import { Dates } from '@tmlmobilidade/go-utils-dates';

/* * */

export async function parseRawVehicleEventPtImtSigaRodoesteV1(doc: RawVehicleEventPtImtSigaRodoesteV1): Promise<null | SimplifiedVehicleEvent> {
	//

	//
	// Skip if this vehicle event does not have a trip ID.

	if (!doc.payload.vehicle_state.trip_id) return null;

	//
	// Parse the simplified vehicle event.

	return SimplifiedVehicleEventSchema.parse({
		_id: doc._id,
		agency_id: doc.agency_id,
		bearing: doc.payload.vehicle_telemetry.bearing ?? null,
		created_at: doc.created_at,
		current_status: null,
		driver_id: doc.payload.vehicle_state.driver_number ?? null,
		extra_trip_id: null,
		geohash: null,
		latitude: doc.payload.vehicle_telemetry.latitude,
		longitude: doc.payload.vehicle_telemetry.longitude,
		odometer: doc.payload.vehicle_telemetry.odometer ?? null,
		operational_date: Dates.fromUnixMilliseconds(doc.created_at).operational_date_int,
		received_at: doc.received_at,
		speed: doc.payload.vehicle_telemetry.odo_speed ?? doc.payload.vehicle_telemetry.gps_speed ?? null,
		stop_id: doc.payload.vehicle_state.current_stop ?? doc.payload.vehicle_state.last_stop_code ?? null,
		trip_id: doc.payload.vehicle_state.trip_id,
		vehicle_id: String(doc.payload.vehicle_telemetry.vehicle_number),
	});
}
