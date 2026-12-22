/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { labDb } from '@tmlmobilidade/go-interfaces-labdb';
import { type ArrivalSubscription } from '@tmlmobilidade/go-types-hub';
import { sqlPath } from '@tmlmobilidade/go-utils-sql';

import { type ArrivalPrediction, MAX_AGE_MS } from './match-arrivals.js';

/* * */

/**
 * Loads native arrival predictions and agency time zones for the active subscriptions.
 */
export async function loadArrivals(subscriptions: ArrivalSubscription[]) {
	//

	//
	// Collect the distinct patterns and stops for a single ClickHouse query

	const patterns = [...new Set(subscriptions.map(item => item.data.pattern_id))];
	const stops = [...new Set(subscriptions.map(item => item.data.stop_id))];

	//
	// Read time zones from GO for agencies with native ETAs enabled.
	// The ETA loader leaves curr_rides.timezone empty.

	const agencies = await goDb.core.agencies.findMany({
		'_id': { $in: [...new Set(patterns.map(id => id.slice(1, id.indexOf(']'))))] },
		'open_data.services.eta_enabled': true,
	}, { projection: { _id: 1, timezone: 1 } });

	const timezones = new Map(agencies.map(agency => [agency._id, agency.timezone ?? 'Europe/Lisbon']));

	//
	// Skip ClickHouse if no agency has native ETAs enabled

	const predictions = timezones.size ? await labDb.queryFromFile<ArrivalPrediction>(sqlPath('hub', 'arrival-notifications/select-arrivals.sql'), {
		max_age_ms: MAX_AGE_MS,
		pattern_ids: patterns,
		stop_ids: stops,
	}) : [];

	return { predictions, timezones };

	//
}
