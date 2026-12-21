/* * */

import { type Ride } from '@tmlmobilidade/go-types-operation';

import { type RidesMapPosition } from './rides-map-features.js';

/* * */

export type RidesMapRideQueryRow = Pick<Ride, '_id' | 'agency_id' | 'hashed_shape_id' | 'hashed_trip_id' | 'route_color' | 'route_short_name' | 'route_text_color' | 'start_time_scheduled' | 'trip_id'>;
export type RidesMapPositionQueryRow = Pick<Ride, 'agency_id' | 'trip_id'> & RidesMapPosition;
