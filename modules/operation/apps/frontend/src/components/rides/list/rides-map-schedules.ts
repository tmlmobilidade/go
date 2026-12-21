/* * */

import { type ControllerRidesListItem, type RidesMapData, type RidesMapRequest, type RidesMapShape, type RidesMapStop } from '@tmlmobilidade/go-operation-pckg-types';

/* * */

export interface ScheduledRide {
	color: string
	ride: ControllerRidesListItem
	route: string
	shape?: RidesMapShape
	stops: RidesMapStop[]
	textColor: string
}

/* * */

/**
 * Keep schedules for the selected date range, including rides temporarily
 * hidden by filters. Vehicle positions and running status are read separately.
 */
export function createRidesMapScheduleCache() {
	//

	const byId = new Map<string, ScheduledRide>();
	let lastComplete: ScheduledRide[] = [];

	//
	// A. A ride hidden by a filter can reuse its schedule when it reappears.

	function request(batch: RidesMapRequest): RidesMapRequest {
		const missing = batch.ride_ids.filter(id => !byId.has(id));
		return missing.length === batch.ride_ids.length ? batch : { ...batch, schedule_ride_ids: missing };
	}

	//
	// B. Resolve each shape within its response. Several rides can share it.

	function store(data: RidesMapData, rides: Map<string, ControllerRidesListItem>) {
		const shapes = new Map(data.shapes.map(shape => [shape._id, shape]));
		for (const item of data.rides) {
			if (!('stops' in item) || byId.has(item._id)) continue;
			const ride = rides.get(item._id);
			if (!ride) continue;

			byId.set(item._id, {
				color: item.route_color || '#1c7ed6',
				ride,
				route: item.route_short_name || ride.shape_id,
				shape: shapes.get(item.hashed_shape_id),
				stops: item.stops,
				textColor: item.route_text_color || '#ffffff',
			});
		}
	}

	//
	// C. Reuse the same array so React skips decoding paths on position refreshes.
	// Partial batches must leave the last complete selection intact.

	function select(ids: string[], complete: boolean) {
		if (ids.length === lastComplete.length && ids.every((id, index) => lastComplete[index].ride._id === id)) return lastComplete;

		const items = ids.map(id => byId.get(id)).filter(item => item !== undefined);
		if (complete && items.length === ids.length) lastComplete = items;
		return items;
	}

	return { request, select, store };
}
