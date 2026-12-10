import assert from 'node:assert/strict';
import test from 'node:test';

import { type StoredArrivalSubscription, CreateArrivalSubscriptionSchema } from '@tmlmobilidade/go-types-hub';

import { type LiveArrivalPrediction, matchArrivalPredictions } from '../src/tasks/match-arrival-predictions.js';

const now = Date.parse('2026-07-06T07:58:00Z');
const subscription: StoredArrivalSubscription = {
	_id: 'cf92b7a9-226c-4c64-bb19-5ee43a6d7f44',
	arrival_window: { end: '10:00', start: '09:00' },
	service_account_id: 'account',
	created_at: now - 60_000,
	match_revision: 0,
	signing_secret: 'whsec_' + Buffer.alloc(32, 1).toString('base64'),
	webhook_url: 'https://receiver.example/events',
	measure: { type: 'lead_time_seconds', value: 300 },
	pattern_id: '[agency]pattern',
	state: 'active',
	stop_id: 'stop',
	timezone: 'Europe/Lisbon',
	weekdays: [1],
};
const prediction: LiveArrivalPrediction = {
	agency_id: 'agency',
	distance_meters: 500,
	gps_observed_at: now - 90_000,
	pattern_id: '[agency]pattern',
	predicted_arrival: Date.parse('2026-07-06T08:03:00Z'),
	prediction_refreshed_at: now - 20_000,
	ride_id: 'ride-1',
	stop_id: 'stop',
	stop_sequence: 4,
};

test('matches each dated ride once, using the local arrival time even before the window opens', () => {
	const events = matchArrivalPredictions([subscription], [
		{ ...prediction, ride_id: 'ride-2' },
		{ ...prediction, stop_sequence: 8 },
		prediction,
		{ ...prediction, ride_id: 'ride-3' },
	], now, 90_000);

	assert.deepEqual(events.map(event => [event.event.data.ride_id, event.event.data.stop_sequence]), [['ride-1', 4], ['ride-2', 4], ['ride-3', 4]]);
	assert.equal(new Set(events.map(event => event._id)).size, 3);
	assert.equal(events[0].expires_at, prediction.predicted_arrival);
	const [later] = matchArrivalPredictions([subscription], [
		{ ...prediction, predicted_arrival: prediction.predicted_arrival - 1_000, stop_sequence: 8 },
	], now, 90_000);
	assert.equal(later._id, events[0]._id);
});

test('excludes stale or missing telemetry, expired arrivals, mismatches and paused rules', () => {
	const misses: LiveArrivalPrediction[] = [
		{ ...prediction, gps_observed_at: now - 90_001 },
		{ ...prediction, gps_observed_at: null },
		{ ...prediction, gps_observed_at: now + 1 },
		{ ...prediction, prediction_refreshed_at: now - 90_001 },
		{ ...prediction, predicted_arrival: now },
		{ ...prediction, predicted_arrival: now + 300_001 },
		{ ...prediction, agency_id: 'other' },
		{ ...prediction, pattern_id: '[agency]other' },
		{ ...prediction, stop_id: 'other' },
	];

	assert.deepEqual(matchArrivalPredictions([subscription], misses, now, 90_000), []);
	assert.deepEqual(matchArrivalPredictions([{ ...subscription, state: 'paused' }], [prediction], now, 90_000), []);
});

test('uses the arrival weekday and excludes the end of the arrival window', () => {
	const midnight = Date.parse('2026-07-05T23:00:00+01:00') + 60 * 60_000;
	const tuesday = Date.parse('2026-07-07T08:00:00+01:00');
	const rule = { ...subscription, arrival_window: { end: '00:01', start: '00:00' } };
	const candidate = { ...prediction, gps_observed_at: midnight - 60_000, predicted_arrival: midnight, prediction_refreshed_at: midnight - 1_000 };

	assert.equal(matchArrivalPredictions([rule], [candidate], midnight - 1_000, 90_000).length, 1);
	assert.deepEqual(matchArrivalPredictions([rule], [{ ...candidate, predicted_arrival: midnight + 60_000 }], midnight - 1_000, 90_000), []);
	assert.deepEqual(matchArrivalPredictions([subscription], [{
		...prediction, gps_observed_at: tuesday - 1, predicted_arrival: tuesday + 60_000, prediction_refreshed_at: tuesday,
	}], tuesday, 90_000), []);
});

test('matches a distance rule at the threshold independently of the ETA lead time', () => {
	const rule = { ...subscription, measure: { type: 'distance_meters' as const, value: 500 } };
	const later = { ...prediction, predicted_arrival: prediction.predicted_arrival + 60_000 };

	assert.equal(matchArrivalPredictions([rule], [later], now, 90_000).length, 1);
	assert.deepEqual(matchArrivalPredictions([subscription], [later], now, 90_000), []);
	assert.deepEqual(matchArrivalPredictions([rule], [{ ...later, distance_meters: 501 }], now, 90_000), []);
	assert.deepEqual(matchArrivalPredictions([rule], [{ ...later, distance_meters: 0 }], now, 90_000), []);
});

test('copies the subscription webhook URL into the delivery record', () => {
	const webhookUrl = 'https://receiver.example/rider-alerts';
	const [event] = matchArrivalPredictions([{ ...subscription, webhook_url: webhookUrl }], [prediction], now, 90_000);

	assert.equal(event.webhook_url, webhookUrl);
});

test('accepts both measures using a qualified pattern ID and rejects invalid inputs', () => {
	const body = {
		arrival_window: subscription.arrival_window,
		measure: subscription.measure,
		pattern_id: '[IA2N9]B_0_1',
		stop_id: subscription.stop_id,
		webhook_url: 'https://receiver.example/events',
		weekdays: subscription.weekdays,
	};
	assert.equal(CreateArrivalSubscriptionSchema.safeParse(body).success, true);
	assert.equal(CreateArrivalSubscriptionSchema.safeParse({ ...body, webhook_url: 'https://receiver.example:8443/events' }).success, true);
	assert.equal(CreateArrivalSubscriptionSchema.safeParse({ ...body, measure: { type: 'distance_meters', value: 500 } }).success, true);
	assert.equal(CreateArrivalSubscriptionSchema.safeParse({ ...body, webhook_url: undefined }).success, false);
	assert.equal(CreateArrivalSubscriptionSchema.safeParse({ ...body, webhook_url: 'http://receiver.example/events' }).success, false);
	assert.equal(CreateArrivalSubscriptionSchema.safeParse({ ...body, pattern_id: 'B_0_1' }).success, false);
	assert.equal(CreateArrivalSubscriptionSchema.safeParse({ ...body, measure: { type: 'lead_time_seconds', value: 3601 } }).success, false);
	assert.equal(CreateArrivalSubscriptionSchema.safeParse({ ...body, measure: { type: 'distance_meters', value: 0 } }).success, false);
	assert.equal(CreateArrivalSubscriptionSchema.safeParse({ ...body, agency_id: 'IA2N9', service_account_id: 'forged-owner', signing_secret: 'forged-secret' }).success, false);
});
