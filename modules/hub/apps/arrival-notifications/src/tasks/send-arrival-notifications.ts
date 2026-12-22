/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { UnixMillisecondsSchema } from '@tmlmobilidade/go-types-shared';
import { performInChunks } from '@tmlmobilidade/go-utils-exec';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { postNotification } from '../webhooks.js';
import { loadArrivals } from './load-arrivals.js';
import { type Candidate, matchArrival, MAX_AGE_MS, prepareArrival } from './match-arrivals.js';

/* * */

interface Dependencies {
	load: typeof loadArrivals
	now: () => number
	request: typeof postNotification
	subscriptions: Pick<typeof goDb.hub.arrivalSubscriptions, 'claimDailyNotification' | 'findMany'>
}

/* * */

function arrivalKey(patternId: string, stopId: string) {
	return JSON.stringify([patternId, stopId]);
}

/* * */

/**
 * Sends at most one callback per subscription per UTC calendar day.
 * Multiple workers may evaluate the same predictions concurrently.
 */
export async function sendArrivalNotifications({ load = loadArrivals, now = Date.now, request = postNotification, subscriptions = goDb.hub.arrivalSubscriptions }: Partial<Dependencies> = {}) {
	//

	//
	// Skip subscriptions that have already used their daily attempt

	const startOfDay = UnixMillisecondsSchema.parse(Math.floor(now() / 86_400_000) * 86_400_000);

	const active = await subscriptions.findMany({
		$or: [{ last_triggered_at: null }, { last_triggered_at: { $lt: startOfDay } }],
		status: 'active',
	});

	if (!active.length) return;

	//
	// Group predictions by pattern and stop, preserving the ETA order from ClickHouse

	const { predictions, timezones } = await load(active);

	const byStop = new Map<string, Candidate[]>();
	const snapshotAt = now();

	for (const row of predictions) {
		const timezone = timezones.get(row.agency_id);
		if (!timezone) continue;

		const candidate = prepareArrival(row, timezone, snapshotAt);
		if (!candidate) continue;

		const key = arrivalKey(row.pattern_id, row.stop_id);
		const candidates = byStop.get(key) ?? [];

		candidates.push(candidate);
		byStop.set(key, candidates);
	}

	//
	// Limit concurrent callbacks and isolate failures to each subscription

	await performInChunks(active, async (chunk) => {
		await Promise.all(chunk.map(async (subscription) => {
			try {
				//
				// Use the current time because earlier batches may have taken several seconds

				const candidates = byStop.get(arrivalKey(subscription.data.pattern_id, subscription.data.stop_id));
				if (!candidates) return;

				const timestamp = now();
				const arrival = matchArrival(subscription.data, candidates, timestamp);
				if (!arrival) return;

				//
				// Only the worker that wins the atomic claim may send the callback.
				// A failed request still consumes the daily attempt.

				const claim = await subscriptions.claimDailyNotification(subscription, timestamp);
				if (!claim) return;

				//
				// The prediction may expire while MongoDB confirms the claim

				const sendAt = now();
				if (arrival.eta_at <= sendAt || sendAt - Math.min(arrival.position_created_at, arrival.refreshed_at) > MAX_AGE_MS) return;

				//
				// Send the matching arrival and the criteria from the claimed subscription

				const body = JSON.stringify({
					arrival,
					data: claim.data,
					event_id: `${claim._id}:${arrival.ride_id}`,
					subscription_id: claim._id,
					timestamp,
					type: 'arrival.notification',
				});

				const status = await request(claim.callback_url, body);

				if (status < 200 || status >= 300) Logger.error({ message: `Arrival callback for ${subscription._id} returned HTTP ${status}` });
			} catch (error) {
				Logger.error({ error, message: `Failed to send arrival notification for ${subscription._id}` });
			}
		}));
	}, 20);

	//
}
