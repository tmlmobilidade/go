/* * */

import { type ArrivalSubscriptionCriteria } from '@tmlmobilidade/go-types-hub';
import { type TimezoneIdentified } from '@tmlmobilidade/go-types-shared';
import { Dates } from '@tmlmobilidade/go-utils-dates';

/* * */

// Both the GPS fix and the prediction refresh must be within this age.
export const MAX_AGE_MS = 90_000;

// The ETA loader densifies each shape every 25 m, with a possibly shorter last segment.
const NODE_SPACING_METERS = 25;

/* * */

/** A row from the native trip-stop ETA query. */
export interface ArrivalPrediction {
	agency_id: string
	current_node_index: number
	eta_at: null | number | string
	pattern_id: string
	position_created_at: number | string
	refreshed_at: number | string
	ride_id: string
	stop_id: string
	stop_node_index: number
	stop_sequence: number
	trip_id: string
	vehicle_id: string
}

/* * */

/**
 * Prepares a prediction once for all subscriptions at the same pattern and stop.
 */
export function prepareArrival(row: ArrivalPrediction, timezone: TimezoneIdentified, now: number) {
	//

	//
	// ClickHouse can return Int64 timestamps as decimal strings

	const eta = Number(row.eta_at);
	const position = Number(row.position_created_at);
	const refreshed = Number(row.refreshed_at);
	const nodes = row.stop_node_index - row.current_node_index;

	//
	// Keep only fresh predictions for stops ahead of the vehicle

	if (!Number.isSafeInteger(eta) || eta <= now || eta > 8.64e15) return null;
	if (!Number.isSafeInteger(nodes) || nodes <= 0 || row.current_node_index < 0) return null;
	if (![position, refreshed].every(time => Number.isSafeInteger(time) && time <= now && now - time <= MAX_AGE_MS)) return null;

	//
	// Use the predicted arrival in the agency's time zone for the schedule check

	const local = Dates.fromUnixMilliseconds(eta).setZone(timezone, 'offset_only');

	return {
		arrival: {
			distance_meters: nodes * NODE_SPACING_METERS,
			eta_at: eta,
			pattern_id: row.pattern_id,
			position_created_at: position,
			refreshed_at: refreshed,
			ride_id: row.ride_id,
			stop_id: row.stop_id,
			stop_sequence: row.stop_sequence,
			trip_id: row.trip_id,
			vehicle_id: `[${row.agency_id}]${row.vehicle_id}`,
		},
		expiresAt: Math.min(position, refreshed) + MAX_AGE_MS,
		localTime: local.toFormat('HH:mm'),
		weekday: Number(local.toFormat('c')),
	};

	//
}

/* * */

export type Candidate = NonNullable<ReturnType<typeof prepareArrival>>;

/* * */

/**
 * Returns the first qualifying arrival in ETA order.
 */
export function matchArrival(criteria: ArrivalSubscriptionCriteria, candidates: Candidate[], now: number) {
	//

	const { arrival_window: window, measure } = criteria;

	//
	// The arrival window includes its start and excludes its end

	for (const { arrival, expiresAt, localTime, weekday } of candidates) {
		if (arrival.pattern_id !== criteria.pattern_id || arrival.stop_id !== criteria.stop_id) continue;
		if (now > expiresAt || arrival.eta_at <= now) continue;
		if (localTime < window.start || localTime >= window.end || !criteria.weekdays.includes(weekday)) continue;

		// Compare the threshold before rounding the lead time for the callback.
		const remaining = arrival.eta_at - now;

		if (measure.type === 'lead_time_seconds' ? remaining > measure.value * 1000 : arrival.distance_meters > measure.value) continue;

		return { ...arrival, eta_seconds: Math.ceil(remaining / 1000) };
	}

	return null;

	//
}
