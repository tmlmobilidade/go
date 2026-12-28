/* * */

import { type GtfsStrictV30Trips } from '@tmlmobilidade/go-types-gtfs-strict';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchShapesExt } from '../../../gtfs-types/shapes-ext/shapes-ext.js';
import { getPosterRouteId } from '../../../utils/get-poster-route-id.js';
import { isBaseShape } from '../../../utils/helpers/is-base-shape.js';

/* * */

/**
 * Order patterns within each poster route and direction and attach notes once per shape.
 * @param trips - Trips with their original route and shape IDs.
 * @returns Pattern ordering, priority and notes keyed by shape ID.
 */
export function buildShapeExtensions(trips: GtfsStrictV30Trips[]): Map<string, GtfsHitouchShapesExt> {
	//

	//
	// Group trips by poster route and direction

	const groups = new Map<string, { routeId: string, shapeIds: Set<string> }>();
	for (const trip of trips) {
		const routeId = getPosterRouteId(trip.route_id);
		const key = JSON.stringify([routeId, trip.direction_id]);
		let group = groups.get(key);
		if (!group) {
			group = { routeId, shapeIds: new Set() };
			groups.set(key, group);
		}
		group.shapeIds.add(trip.shape_id);
	}

	//
	// Order each group's patterns and build one extension per shape

	const extensions = new Map<string, GtfsHitouchShapesExt>();
	for (const { routeId, shapeIds } of groups.values()) {
		//
		// Place every _0 shape first, followed by the remaining distinct variants

		const orderedShapes = [...shapeIds].sort((a, b) =>
			Number(isBaseShape(b, routeId)) - Number(isBaseShape(a, routeId)) || a.localeCompare(b, undefined, { numeric: true }));

		//
		// Assign sequence, priority and the variant note

		for (const [index, shapeId] of orderedShapes.entries()) {
			const sequence = index + 1;
			const isBase = isBaseShape(shapeId, routeId);
			const existing = extensions.get(shapeId);
			if (existing && existing.sequence_number !== sequence) throw new Error(`Shape ${shapeId} has conflicting variant orders.`);
			extensions.set(shapeId, {
				direction_description: '',
				note: isBase ? '' : `Corresponde a outro percurso da linha ${routeId}`,
				priority_number: isBase ? 1 : 2,
				sequence_number: sequence,
				shape_id: shapeId,
				via_text: '',
			});
		}
	}

	//
	// Return the shape extensions

	Logger.info({ message: `Built ${extensions.size} shape extensions for ${trips.length} trips.` });
	return extensions;
}
