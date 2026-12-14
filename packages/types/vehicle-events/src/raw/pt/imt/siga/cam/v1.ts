/* * */

import { RawVehicleEventBaseSchema } from '@/raw/raw-vehicle-event-base.js';
import { z } from 'zod';

/* * */

export const RawVehicleEventPtImtSigaCamV1PayloadVehicleStateSchema = z.looseObject({
	current_delay: z.number().nullish(),
	current_stop: z.string().nullish(),
	direction_id: z.number().nullish(),
	distance_to_last_stop: z.number().nullish(),
	driver_agenda: z.string().nullish(),
	driver_name: z.string().nullish(),
	driver_number: z.number().nullish(),
	end_time: z.string().nullish(),
	event_name: z.string(),
	event_source: z.string().nullish(),
	headsign: z.string().nullish(),
	in_route: z.boolean().nullish(),
	last_received_event: z.string().nullish(),
	last_stop_code: z.string().nullish(),
	last_stop_sequence: z.number().nullish(),
	line_id: z.string().nullish(),
	next_trip_block_id: z.string().nullish(),
	next_trip_direction_id: z.number().nullish(),
	next_trip_es_arrival_time: z.string().nullish(),
	next_trip_es_stop_id: z.string().nullish(),
	next_trip_headsign: z.string().nullish(),
	next_trip_id: z.string().nullish(),
	next_trip_line_id: z.string().nullish(),
	next_trip_route_id: z.string().nullish(),
	next_trip_ss_departure_time: z.string().nullish(),
	next_trip_ss_departure_time_secs: z.number().nullish(),
	next_trip_ss_stop_id: z.string().nullish(),
	operator_id: z.literal(3),
	pattern_id: z.string().nullish(),
	previous_driver_agenda: z.string().nullish(),
	previous_driver_name: z.string().nullish(),
	previous_driver_number: z.number().nullish(),
	previous_line_id: z.string().nullish(),
	previous_service_mode: z.string().nullish(),
	previous_service_mode_timestamp: z.string().nullish(),
	previous_trip_id: z.string().nullish(),
	previous_trip_number: z.number().nullish(),
	previous_vehicle_agenda: z.string().nullish(),
	previous_way: z.string().nullish(),
	route_id: z.string().nullish(),
	schedule_time: z.string().nullish(),
	seconds_from_last_stop: z.number().nullish(),
	service_mode: z.string().nullish(),
	service_mode_sequence: z.string().nullish(),
	service_mode_timestamp: z.string().nullish(),
	to_route: z.number().nullish(),
	travelled: z.number().nullish(),
	trip_id: z.string().nullish(),
	trip_number: z.number().nullish(),
	vehicle_agenda: z.string().nullish(),
	vehicle_number: z.number(),
	way: z.string().nullish(),
});

export type RawVehicleEventPtImtSigaCamV1PayloadVehicleState = z.infer<typeof RawVehicleEventPtImtSigaCamV1PayloadVehicleStateSchema>;

/* * */

export const RawVehicleEventPtImtSigaCamV1PayloadVehicleTelemetrySchema = z.looseObject({
	altitude: z.number().nullish(),
	bearing: z.number().nullish(),
	door_1: z.boolean().nullish(),
	door_1_open_event_date: z.string().nullish(),
	door_2: z.boolean().nullish(),
	door_2_open_event_date: z.string().nullish(),
	door_3: z.boolean().nullish(),
	door_3_open_event_date: z.string().nullish(),
	engine_event_date: z.string().nullish(),
	engine_on: z.boolean().nullish(),
	fix: z.number().nullish(),
	gps_speed: z.number().nullish(),
	hdop: z.number().nullish(),
	key_event_date: z.string().nullish(),
	key_on: z.boolean().nullish(),
	last_message_datetime: z.string(),
	last_valid_gps_datetime: z.string().nullish(),
	latitude: z.number().nullish(),
	longitude: z.number().nullish(),
	motion: z.boolean().nullish(),
	motion_event_date: z.string().nullish(),
	no_comms: z.boolean().nullish(),
	no_gps: z.boolean().nullish(),
	no_gps_counter: z.number().nullish(),
	nsat: z.number().nullish(),
	odo_speed: z.number().nullish(),
	odometer: z.number().nullish(),
	operator_id: z.literal(3),
	origin_ip: z.string().nullish(),
	reverse: z.boolean().nullish(),
	sos: z.boolean().nullish(),
	sos_event_date: z.string().nullish(),
	u_sat: z.number().nullish(),
	vehicle_number: z.number(),
});

export type RawVehicleEventPtImtSigaCamV1PayloadVehicleTelemetry = z.infer<typeof RawVehicleEventPtImtSigaCamV1PayloadVehicleTelemetrySchema>;

/* * */

export const RawVehicleEventPtImtSigaCamV1PayloadSchema = z.object({
	vehicle_state: RawVehicleEventPtImtSigaCamV1PayloadVehicleStateSchema,
	vehicle_telemetry: RawVehicleEventPtImtSigaCamV1PayloadVehicleTelemetrySchema,
});

export type RawVehicleEventPtImtSigaCamV1Payload = z.infer<typeof RawVehicleEventPtImtSigaCamV1PayloadSchema>;

/* * */

export const RawVehicleEventPtImtSigaCamV1Schema = RawVehicleEventBaseSchema.extend({
	agency_id: z.literal('GFQYB'),
	payload: RawVehicleEventPtImtSigaCamV1PayloadSchema,
	version: z.literal('pt-imt-siga-cam-v1'),
});

export type RawVehicleEventPtImtSigaCamV1 = z.infer<typeof RawVehicleEventPtImtSigaCamV1Schema>;
