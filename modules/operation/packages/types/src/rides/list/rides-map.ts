/* * */

import { type HashedShape, type HashedTrip, type Ride, RideSchema } from '@tmlmobilidade/go-types-operation';
import { type SimplifiedVehicleEvent } from '@tmlmobilidade/go-types-vehicle-events';
import { z } from 'zod';

/* * */

export const RIDES_MAP_BATCH_SIZE = 200;

// Match the running status window in operation/sql/rides/list-rides.sql.
export const RIDES_MAP_POSITION_MAX_AGE_MS = 10 * 60_000;

/* * */

/**
 * Each batch covers one operational date. Omit schedule_ride_ids for the
 * first load, send missing IDs after a filter change, or [] for positions only.
 */
export const RidesMapRequestSchema = z.object({
	agency_ids: RideSchema.shape.agency_id.array().min(1).max(RIDES_MAP_BATCH_SIZE),
	operational_date: RideSchema.shape.operational_date,
	ride_ids: RideSchema.shape._id.array().min(1).max(RIDES_MAP_BATCH_SIZE),
	schedule_ride_ids: RideSchema.shape._id.array().max(RIDES_MAP_BATCH_SIZE).optional(),
});

export type RidesMapRequest = z.infer<typeof RidesMapRequestSchema>;

/* * */

export type RidesMapPosition = Pick<SimplifiedVehicleEvent, 'bearing' | 'created_at' | 'latitude' | 'longitude' | 'vehicle_id'>;
export type RidesMapStop = Pick<HashedTrip, 'arrival_time' | 'departure_time' | 'stop_id' | 'stop_lat' | 'stop_lon' | 'stop_name' | 'stop_sequence'>;
export type RidesMapShape = Pick<HashedShape, '_id' | 'shape_polyline'>;

export interface RidesMapRidePositions extends Pick<Ride, '_id'> {
	positions: RidesMapPosition[]
}

/** Only rides missing from the schedule cache include stops and route metadata. */
export interface RidesMapItem extends Pick<Ride, 'hashed_shape_id' | 'route_color' | 'route_short_name' | 'route_text_color'>, RidesMapRidePositions {
	stops: RidesMapStop[]
}

export interface RidesMapData {
	rides: (RidesMapItem | RidesMapRidePositions)[]
	shapes: RidesMapShape[]
}
