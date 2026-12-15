/* * */

import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type DiagnosticTrip, type DirectionDiagnostic, type DirectionVariant } from '../types/interfaces.js';
import { findSharedStopSection, hasDistinctStopSection } from './find-shared-stop-section.js';
import { groupDirectionVariants } from './group-direction-variants.js';
import { isBaseShape } from './is-base-shape.js';

/* * */

/**
 * Compare distinct shapes within each poster route, independently of schedules and headsigns.
 * @param trips - Source trips with their stop times.
 * @param circularRouteIds - Source routes marked as circular in routes.txt.
 * @returns One diagnostic per shape, with the reference first for each route.
 */
export function diagnoseDirections(trips: Iterable<DiagnosticTrip>, circularRouteIds: string[] = []): DirectionDiagnostic[] {
	//

	//
	// Group trips by poster route and process routes in report order

	const { circular, routes } = groupDirectionVariants(trips, circularRouteIds);
	const results: DirectionDiagnostic[] = [];

	Logger.info({ message: `Comparing stop sequences across ${routes.size} poster routes.` });

	for (const [routeId, shapes] of [...routes].sort(([a], [b]) => a.localeCompare(b, 'en'))) {
		//
		// Prefer a usable base shape, then the longest sequence and finally the shape ID

		const variants = [...shapes.values()].sort((a, b) => a.id.localeCompare(b.id, 'en'));
		const candidates = variants.filter(variant => !variant.reason && hasDistinctStopSection(variant.stops));
		candidates.sort((a, b) => {
			const priority = Number(isBaseShape(b.id, routeId)) - Number(isBaseShape(a.id, routeId));
			return priority || b.stops.length - a.stops.length;
		});

		const isCircular = circular.has(routeId);
		const reference = isCircular ? undefined : candidates[0];
		const reversed = reference ? [...reference.stops].reverse() : [];
		let evidence: string[] = [];

		//
		// Propose direction 1 only for unambiguous reverse matches

		const rows: DirectionDiagnostic[] = [];
		for (const variant of variants) {
			if (variant === reference) continue;

			const { opposite, reason, section } = compareVariant(variant, reference, reversed, isCircular);
			if (section.length > evidence.length) evidence = opposite ? [...section].reverse() : section;

			rows.push({
				decision: reason ? 'review' : opposite ? 'reverse_order' : 'same_order',
				proposed_direction_id: opposite ? 1 : 0,
				route_id: routeId,
				shared_stops: section.join(' → '),
			});
		}

		//
		// Show the strongest confirmed section in the reference's own travel order

		if (reference) {
			results.push({
				decision: 'reference',
				proposed_direction_id: 0,
				route_id: routeId,
				shared_stops: evidence.join(' → '),
			});
		}

		results.push(...rows);
	}

	//
	// Count references without a confirmed match among the variants needing review

	const decisions = { reference: 0, reverse_order: 0, review: 0, same_order: 0 };
	for (const row of results) {
		const unconfirmed = row.decision === 'reference' && !row.shared_stops;
		decisions[unconfirmed ? 'review' : row.decision]++;
	}

	Logger.info({ message: `Direction decisions: ${decisions.reference} confirmed references, ${decisions.same_order} same order, ${decisions.reverse_order} reverse order, ${decisions.review} for review.` });
	return results;
}

/* * */

/**
 * Compare both travel orders and flag variants with ambiguous or insufficient evidence.
 */
function compareVariant(variant: DirectionVariant, reference: DirectionVariant | undefined, reversed: string[], circular: boolean) {
	//

	//
	// Keep direction 0 for variants that require manual review

	const review = (reason: string) => ({ opposite: false, reason, section: [] as string[] });

	if (circular) return review('Circular route');
	if (variant.reason) return review(variant.reason);
	if (!reference) return review('No reference with three distinct consecutive stops');

	//
	// A match in both directions remains ambiguous even when one section is longer

	const same = findSharedStopSection(variant.stops, reference.stops);
	const reverse = findSharedStopSection(variant.stops, reversed);

	if (same.length && reverse.length) return review('Shared sections in both directions');
	if (!same.length && !reverse.length) return review('Fewer than three distinct consecutive stops in common');

	return { opposite: reverse.length > 0, reason: '', section: same.length ? same : reverse };
}
