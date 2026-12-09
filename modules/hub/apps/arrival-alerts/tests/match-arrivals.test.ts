import assert from 'node:assert/strict';
import test from 'node:test';

import { type ArrivalSubscription } from '@tmlmobilidade/go-types-hub';

import { type LiveArrivalPrediction, matchArrivalPredictions } from '../src/tasks/match-arrival-predictions.js';

const now = Date.parse('2026-07-06T07:58:00Z');
const subscription: ArrivalSubscription = {
	_id: 'cf92b7a9-226c-4c64-bb19-5ee43a6d7f44',
	agency_id: 'agency',
	arrival_window: { end: '10:00', start: '09:00' },
	client_id: 'client',
	created_at: now - 60_000,
	destination_id: 'ff500c75-cd0c-4fb9-9091-b0f22174aea4',
	lead_time_seconds: 300,
	pattern_id: '[agency]pattern',
	state: 'active',
	stop_id: 'stop',
	timezone: 'Europe/Lisbon',
	weekdays: [1],
};
const prediction: LiveArrivalPrediction = {
	agency_id: 'agency',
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

	assert.deepEqual(events.map(event => [event.ride_id, event.stop_sequence]), [['ride-1', 4], ['ride-2', 4], ['ride-3', 4]]);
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
