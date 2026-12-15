/* * */

import { type DiagnosticTrip, type DirectionDiagnostic } from '../types/direction-diagnostics.js';
import { getPosterRouteId } from './get-poster-route-id.js';
import { isBaseShape } from './is-base-shape.js';

/* * */

interface Variant {
	id: string
	reason: string
	stops: string[]
}

/* * */

/**
 * Compare distinct shapes within each poster route, independently of schedules and headsigns.
 */
export function diagnoseDirections(trips: Iterable<DiagnosticTrip>, circularRouteIds: string[] = []): DirectionDiagnostic[] {
	//

	//
	// Keep one ordered sequence per shape. Never pick an arbitrary trip when schedules disagree.

	const routes = new Map<string, Map<string, Variant>>();
	const circular = new Set(circularRouteIds.map(getPosterRouteId));

	for (const trip of trips) {
		const routeId = getPosterRouteId(trip.route_id);
		const variants = routes.get(routeId) ?? new Map<string, Variant>();
		routes.set(routeId, variants);

		const ordered = [...trip.stop_times].sort((a, b) => a.stop_sequence - b.stop_sequence);
		const stops = ordered.map(row => row.stop_id);
		const invalid = ordered.some((row, i) => {
			if (!row.stop_id || !Number.isSafeInteger(row.stop_sequence)) return true;
			return row.stop_sequence < 0 || row.stop_sequence === ordered[i - 1]?.stop_sequence;
		});
		if (!invalid && stops.length > 1 && stops[0] === stops.at(-1)) circular.add(routeId);

		const variant = variants.get(trip.shape_id);
		if (!variant) {
			variants.set(trip.shape_id, { id: trip.shape_id, reason: invalid ? 'Invalid stop sequence' : '', stops });
		} else if (invalid) {
			variant.reason = 'Invalid stop sequence';
		} else if (!variant.reason && (variant.stops.length !== stops.length || stops.some((stop, i) => stop !== variant.stops[i]))) {
			variant.reason = 'Conflicting stop sequences for this shape';
		}
	}

	//
	// Prefer a usable base shape, then the longest sequence and finally the shape ID.

	const results: DirectionDiagnostic[] = [];
	for (const [routeId, shapes] of [...routes].sort(([a], [b]) => a.localeCompare(b, 'en'))) {
		const variants = [...shapes.values()].sort((a, b) => a.id.localeCompare(b.id, 'en'));
		const candidates = variants.filter(variant => !variant.reason && hasSection(variant.stops));
		candidates.sort((a, b) => {
			const priority = Number(isBaseShape(b.id, routeId)) - Number(isBaseShape(a.id, routeId));
			return priority || b.stops.length - a.stops.length;
		});
		const isCircular = circular.has(routeId);
		const reference = isCircular ? undefined : candidates[0];
		const reversed = reference ? [...reference.stops].reverse() : [];
		let evidence: string[] = [];

		//
		// Only an unambiguous reverse match can propose direction 1.

		const rows: DirectionDiagnostic[] = [];
		for (const variant of variants) {
			if (variant === reference) continue;

			const { opposite, reason, section } = compareVariant(variant, reference, reversed, isCircular);
			if (section.length > evidence.length) evidence = opposite ? [...section].reverse() : section;

			rows.push({
				decision: reason ? 'review' : opposite ? 'reverse_order' : 'same_order',
				needs_review: Boolean(reason),
				proposed_direction_id: opposite ? 1 : 0,
				reference_variant_id: reference?.id ?? '',
				review_reason: reason,
				route_id: routeId,
				shared_stops: section.join(' → '),
				variant_id: variant.id,
			});
		}

		//
		// Show the strongest confirmed section in the reference's own travel order.

		if (reference) {
			results.push({
				decision: 'reference',
				needs_review: !evidence.length,
				proposed_direction_id: 0,
				reference_variant_id: reference.id,
				review_reason: evidence.length ? '' : 'No unambiguous shared section with another variant',
				route_id: routeId,
				shared_stops: evidence.join(' → '),
				variant_id: reference.id,
			});
		}
		results.push(...rows);
	}
	return results;
}

/* * */

function compareVariant(variant: Variant, reference: undefined | Variant, reversed: string[], circular: boolean) {
	const review = (reason: string) => ({ opposite: false, reason, section: [] as string[] });
	if (circular) return review('Circular route');
	if (variant.reason) return review(variant.reason);
	if (!reference) return review('No reference with three distinct consecutive stops');

	const same = longestSection(variant.stops, reference.stops);
	const reverse = longestSection(variant.stops, reversed);
	if (same.length && reverse.length) return review('Shared sections in both directions');
	if (!same.length && !reverse.length) return review('Fewer than three distinct consecutive stops in common');

	return { opposite: reverse.length > 0, reason: '', section: same.length ? same : reverse };
}

function hasSection(stops: string[]): boolean {
	return stops.some((stop, i) => i >= 2 && stop !== stops[i - 1] && stop !== stops[i - 2] && stops[i - 1] !== stops[i - 2]);
}

/**
 * Extend only the start of each contiguous match, including repeated stops along the way.
 */
function longestSection(stops: string[], reference: string[]): string[] {
	let longest: string[] = [];
	for (let i = 0; i < stops.length - 2; i++) {
		for (let j = 0; j < reference.length - 2; j++) {
			if (stops[i] !== reference[j] || (i && j && stops[i - 1] === reference[j - 1])) continue;
			let length = 1;
			while (i + length < stops.length && stops[i + length] === reference[j + length]) length++;
			if (length < 3 || length <= longest.length) continue;
			const section = stops.slice(i, i + length);
			if (hasSection(section)) longest = section;
		}
	}
	return longest;
}
