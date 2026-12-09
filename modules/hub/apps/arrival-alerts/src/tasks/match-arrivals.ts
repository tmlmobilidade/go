/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { labDb } from '@tmlmobilidade/go-interfaces-labdb';
import { type ArrivalDelivery } from '@tmlmobilidade/go-types-hub';
import { sqlPath } from '@tmlmobilidade/go-utils-sql';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type LiveArrivalPrediction, matchArrivalPredictions } from './match-arrival-predictions.js';

/* * */

export async function matchArrivals(gpsMaxAgeMs: number): Promise<void> {
	const subscriptions = await goDb.hub.arrivalSubscriptions.findMany({ state: 'active' });
	if (!subscriptions.length) return;

	const stopsByAgency = new Map<string, Set<string>>();
	let maxLeadTimeMs = 0;
	for (const subscription of subscriptions) {
		const stops = stopsByAgency.get(subscription.agency_id) ?? new Set<string>();
		stops.add(subscription.stop_id);
		stopsByAgency.set(subscription.agency_id, stops);
		maxLeadTimeMs = Math.max(maxLeadTimeMs, subscription.lead_time_seconds * 1_000);
	}
	const stops = [...stopsByAgency].flatMap(([agencyId, ids]) => [...ids].map(stopId => ({ agencyId, stopId })));
	const now = Date.now();
	const predictions = await labDb.queryFromFile<LiveArrivalPrediction>(sqlPath('hub', 'arrival-alerts/select-live-predictions.sql'), {
		agency_ids: stops.map(stop => stop.agencyId),
		latest_arrival_ms: now + maxLeadTimeMs,
		now_ms: now,
		oldest_gps_ms: now - gpsMaxAgeMs,
		stop_ids: stops.map(stop => stop.stopId),
	});

	const bySubscription = new Map<string, ArrivalDelivery[]>();
	for (const delivery of matchArrivalPredictions(subscriptions, predictions, Date.now(), gpsMaxAgeMs)) {
		const matches = bySubscription.get(delivery.subscription_id) ?? [];
		matches.push(delivery);
		bySubscription.set(delivery.subscription_id, matches);
	}

	let recorded = 0;
	for (const [subscriptionId, matches] of bySubscription) {
		recorded += await goDb.hub.recordArrivalDeliveries(subscriptionId, matches);
	}
	if (recorded) Logger.info({ attributes: { recorded }, message: 'Arrival alert matches recorded' });
}
