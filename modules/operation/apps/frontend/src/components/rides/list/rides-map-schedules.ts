/* * */

import { type ControllerRidesListItem, RIDES_MAP_BATCH_SIZE, type RidesMapData, type RidesMapRequest, type RidesMapShape, type RidesMapStop } from '@tmlmobilidade/go-operation-pckg-types';

/* * */

export interface ScheduledRide {
	color: string
	ride: ControllerRidesListItem
	shape?: RidesMapShape
	stops: RidesMapStop[]
	textColor: string
}

/* * */

/**
 * Reuse schedules by ride ID across overlapping ranges and filters.
 * Vehicle positions and running status are read separately.
 */
export function createRidesMapScheduleCache() {
	//

	const byId = new Map<string, ScheduledRide>();
	const shapes = new Map<string, RidesMapShape>();
	const hashesByShapeId = new Map<string, Set<string>>();
	let lastComplete: ScheduledRide[] = [];

	//
	// A. Send only cached hashes relevant to missing schedules in this batch.
	// A shape ID can span multiple plans, so the API checks the exact hash.

	function request(batch: RidesMapRequest, rides: Map<string, ControllerRidesListItem>): RidesMapRequest {
		const missing = batch.ride_ids.filter(id => !byId.has(id));
		const cached = new Set<string>();
		for (const id of missing) {
			const ride = rides.get(id);
			if (!ride) continue;
			for (const hash of hashesByShapeId.get(ride.shape_id) ?? []) {
				cached.add(hash);
				if (cached.size === RIDES_MAP_BATCH_SIZE) break;
			}
			if (cached.size === RIDES_MAP_BATCH_SIZE) break;
		}

		return {
			...batch,
			...(cached.size && { cached_shape_ids: [...cached] }),
			...(missing.length !== batch.ride_ids.length && { schedule_ride_ids: missing }),
		};
	}

	//
	// B. Keep a single shape object per hash, including across concurrent batches.

	function store(data: RidesMapData, rides: Map<string, ControllerRidesListItem>) {
		for (const shape of data.shapes) {
			if (!shapes.has(shape._id)) shapes.set(shape._id, shape);
		}
		for (const item of data.rides) {
			if (!('stops' in item) || byId.has(item._id)) continue;
			const ride = rides.get(item._id);
			if (!ride) continue;

			const shape = shapes.get(item.hashed_shape_id);
			if (shape) {
				const hashes = hashesByShapeId.get(ride.shape_id);
				if (hashes) hashes.add(shape._id);
				else hashesByShapeId.set(ride.shape_id, new Set([shape._id]));
			}

			byId.set(item._id, {
				color: item.route_color || '#1c7ed6',
				ride,
				shape,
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
