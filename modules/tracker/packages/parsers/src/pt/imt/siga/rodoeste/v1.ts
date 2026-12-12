/* * */

import { rawDb } from '@tmlmobilidade/go-interfaces-rawdb';
import { type RawVehicleEventPtImtSigaRodoesteV1, type SimplifiedVehicleEvent, SimplifiedVehicleEventSchema } from '@tmlmobilidade/go-types-vehicle-events';
import { Dates } from '@tmlmobilidade/go-utils-dates';

/* * */

function toNonNegativeInteger(value: null | number | undefined) {
	return typeof value === 'number' && Number.isFinite(value) && value >= 0
		? Math.round(value)
		: null;
}

/* * */

export async function parseRawVehicleEventPtImtSigaRodoesteV1(doc: RawVehicleEventPtImtSigaRodoesteV1): Promise<null | SimplifiedVehicleEvent> {
	let vehicleState = doc.payload.vehicle_state;

	if (!vehicleState) {
		const relatedVehicleStateEvent = await rawDb.vehicleEvents.ptImtSigaRodoeste.findOne(
			{
				'created_at': { $lte: doc.created_at },
				'entity_id': doc.entity_id,
				'payload.vehicle_state': { $ne: null },
			},
			{ sort: { created_at: -1 } },
		);
		vehicleState = relatedVehicleStateEvent?.payload.vehicle_state ?? null;
	}

	let vehicleTelemetry = doc.payload.vehicle_telemetry;

	if (!vehicleTelemetry) {
		const relatedVehicleTelemetryEvent = await rawDb.vehicleEvents.ptImtSigaRodoeste.findOne(
			{
				'created_at': { $lte: doc.created_at },
				'entity_id': doc.entity_id,
				'payload.vehicle_telemetry': { $ne: null },
			},
			{ sort: { created_at: -1 } },
		);
		vehicleTelemetry = relatedVehicleTelemetryEvent?.payload.vehicle_telemetry ?? null;
	}

	if (!vehicleState?.trip_id || vehicleTelemetry?.latitude == null || vehicleTelemetry.longitude == null) {
		return null;
	}

	return SimplifiedVehicleEventSchema.parse({
		_id: doc._id,
		agency_id: doc.agency_id,
		bearing: toNonNegativeInteger(vehicleTelemetry.bearing),
		created_at: doc.created_at,
		current_status: null,
		driver_id: vehicleState.driver_number == null ? null : String(vehicleState.driver_number),
		extra_trip_id: null,
		geohash: null,
		latitude: vehicleTelemetry.latitude,
		longitude: vehicleTelemetry.longitude,
		odometer: toNonNegativeInteger(vehicleTelemetry.odometer),
		operational_date: Dates.fromUnixMilliseconds(doc.created_at).setZone('Europe/Lisbon', 'offset_only').operational_date_int,
		received_at: doc.received_at,
		speed: toNonNegativeInteger(vehicleTelemetry.gps_speed) ?? toNonNegativeInteger(vehicleTelemetry.odo_speed),
		stop_id: vehicleState.current_stop ?? vehicleState.last_stop_code ?? null,
		trip_id: vehicleState.trip_id,
		vehicle_id: doc.entity_id,
	});
}
