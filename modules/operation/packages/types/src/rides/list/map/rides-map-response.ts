/* * */

import { type Ride } from '@tmlmobilidade/go-types-operation';

import { type RidesMapPosition, type RidesMapShape, type RidesMapStop } from './rides-map-features.js';

/* * */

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
