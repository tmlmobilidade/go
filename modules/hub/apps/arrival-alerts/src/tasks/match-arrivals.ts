/* * */

import { arrivalWebhookCredentials, canAccessArrivalPattern, ETA_SHAPE_NODE_CHUNK_METERS } from '@tmlmobilidade/go-hub-pckg-utils';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { labDb } from '@tmlmobilidade/go-interfaces-labdb';
import { type ArrivalDelivery } from '@tmlmobilidade/go-types-hub';
import { sqlPath } from '@tmlmobilidade/go-utils-sql';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type LiveArrivalPrediction, matchArrivalPredictions } from './match-arrival-predictions.js';

/* * */

export async function matchArrivals(gpsMaxAgeMs: number): Promise<void> {
	//
	// Load active subscriptions

	const active = await goDb.hub.arrivalSubscriptions.findMany({ state: 'active' });
	const accounts = new Map(await Promise.all([...new Set(active.map(rule => rule.service_account_id))].map(async id =>
		[id, await arrivalWebhookCredentials.getServiceAccount(id)] as const)));
	const subscriptions = active.filter(rule => canAccessArrivalPattern(accounts.get(rule.service_account_id) ?? null, 'read', rule.pattern_id));
	if (!subscriptions.length) return;

	//
	// Group subscribed stops and determine the prediction horizon

	const stopsByPattern = new Map<string, Set<string>>();
	let maxLeadTimeMs = 0;
	let hasDistanceRules = false;
	for (const subscription of subscriptions) {
		const stops = stopsByPattern.get(subscription.pattern_id) ?? new Set<string>();
		stops.add(subscription.stop_id);
		stopsByPattern.set(subscription.pattern_id, stops);
		if (subscription.measure.type === 'lead_time_seconds') {
			maxLeadTimeMs = Math.max(maxLeadTimeMs, subscription.measure.value * 1_000);
		} else {
			hasDistanceRules = true;
		}
	}
	const stops = [...stopsByPattern].flatMap(([patternId, ids]) => [...ids].map(stopId => ({ patternId, stopId })));
	const now = Date.now();
	const predictions = await labDb.queryFromFile<LiveArrivalPrediction>(sqlPath('hub', 'arrival-alerts/select-live-predictions.sql'), {
		include_distance_rules: Number(hasDistanceRules),
		latest_arrival_ms: now + maxLeadTimeMs,
		now_ms: now,
		oldest_gps_ms: now - gpsMaxAgeMs,
		pattern_ids: stops.map(stop => stop.patternId),
		shape_node_chunk_meters: ETA_SHAPE_NODE_CHUNK_METERS,
		stop_ids: stops.map(stop => stop.stopId),
	});

	//
	// Group eligible deliveries by subscription for recording

	const bySubscription = new Map<string, ArrivalDelivery[]>();
	for (const delivery of matchArrivalPredictions(subscriptions, predictions, Date.now(), gpsMaxAgeMs)) {
		const matches = bySubscription.get(delivery.event.subscription_id) ?? [];
		matches.push(delivery);
		bySubscription.set(delivery.event.subscription_id, matches);
	}

	let recorded = 0;
	for (const [subscriptionId, matches] of bySubscription) {
		recorded += await goDb.hub.recordArrivalDeliveries(subscriptionId, matches);
	}
	if (recorded) Logger.info({ attributes: { recorded }, message: 'Arrival alert matches recorded' });
}
