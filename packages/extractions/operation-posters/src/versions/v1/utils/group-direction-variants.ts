/* * */

import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type DiagnosticTrip, type DirectionVariant } from '../types/interfaces.js';
import { getPosterRouteId } from './get-poster-route-id.js';

/* * */

/**
 * Group trips by poster route and keep one ordered stop sequence per shape.
 *
 * @param trips - Source trips with their stop times.
 * @param circularRouteIds - Source routes marked as circular in routes.txt.
 * @returns Variants by route and the set of declared or detected circular routes.
 */
export function groupDirectionVariants(trips: Iterable<DiagnosticTrip>, circularRouteIds: string[]) {
	//

	//
	// Normalize route IDs before grouping shapes

	const routes = new Map<string, Map<string, DirectionVariant>>();
	const circular = new Set(circularRouteIds.map(getPosterRouteId));

	Logger.info({ message: 'Grouping direction variants...' });

	for (const trip of trips) {
		const routeId = getPosterRouteId(trip.route_id);
		const variants = routes.get(routeId) ?? new Map<string, DirectionVariant>();
		routes.set(routeId, variants);

		//
		// Order a copy of the stop times and check for missing or duplicate sequences

		const ordered = [...trip.stop_times].sort((a, b) => a.stop_sequence - b.stop_sequence);
		const stops = ordered.map(row => row.stop_id);
		const invalid = ordered.some((row, i) => {
			if (!row.stop_id || !Number.isSafeInteger(row.stop_sequence)) return true;
			return row.stop_sequence < 0 || row.stop_sequence === ordered[i - 1]?.stop_sequence;
		});

		//
		// A closed trip marks the whole poster route as circular

		if (!invalid && stops.length > 1 && stops[0] === stops.at(-1)) circular.add(routeId);

		//
		// Flag disagreements instead of choosing one trip's sequence arbitrarily

		const variant = variants.get(trip.shape_id);
		if (!variant) {
			variants.set(trip.shape_id, { id: trip.shape_id, reason: invalid ? 'Invalid stop sequence' : '', stops });
		} else if (invalid) {
			variant.reason = 'Invalid stop sequence';
		} else if (!variant.reason && (variant.stops.length !== stops.length || stops.some((stop, i) => stop !== variant.stops[i]))) {
			variant.reason = 'Conflicting stop sequences for this shape';
		}
	}

	return { circular, routes };
}
