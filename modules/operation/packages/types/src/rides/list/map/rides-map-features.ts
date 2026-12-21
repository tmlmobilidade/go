/* * */

import { type HashedShape, type HashedTrip } from '@tmlmobilidade/go-types-operation';
import { type SimplifiedVehicleEvent } from '@tmlmobilidade/go-types-vehicle-events';

/* * */

export type RidesMapPosition = Pick<SimplifiedVehicleEvent, 'bearing' | 'created_at' | 'latitude' | 'longitude' | 'vehicle_id'>;
export type RidesMapStop = Pick<HashedTrip, 'arrival_time' | 'departure_time' | 'stop_id' | 'stop_lat' | 'stop_lon' | 'stop_name' | 'stop_sequence'>;
export type RidesMapShape = Pick<HashedShape, '_id' | 'shape_polyline'>;
