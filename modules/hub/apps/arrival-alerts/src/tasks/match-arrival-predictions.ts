/* * */

import { type ArrivalDelivery, type ArrivalSubscription } from '@tmlmobilidade/go-types-hub';
import { createHash } from 'node:crypto';

/* * */

export interface LiveArrivalPrediction {
	agency_id: string
	distance_meters: number
	gps_observed_at: null | number
	pattern_id: string
	predicted_arrival: number
	prediction_refreshed_at: number
	ride_id: string
	stop_id: string
	stop_sequence: number
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

type MatchableSubscription = ArrivalSubscription & { destination_id: string };

const matchKey = ({ pattern_id: patternId, stop_id: stopId }: Pick<LiveArrivalPrediction, 'pattern_id' | 'stop_id'>) =>
	JSON.stringify([patternId, stopId]);

/** Select the earliest eligible stop visit for each subscription and dated ride. */
export function matchArrivalPredictions(subscriptions: MatchableSubscription[], predictions: LiveArrivalPrediction[], now: number, gpsMaxAgeMs: number): ArrivalDelivery[] {
	//
	// Index active rules by their pattern and stop

	const rulesByStop = new Map<string, MatchableSubscription[]>();
	for (const rule of subscriptions) {
		if (rule.state !== 'active') continue;
		const key = matchKey(rule);
		const rules = rulesByStop.get(key) ?? [];
		rules.push(rule);
		rulesByStop.set(key, rules);
	}

	//
	// Order predictions so the first eligible visit wins

	const formatters = new Map<string, Intl.DateTimeFormat>();
	const matches = new Map<string, ArrivalDelivery>();
	const oldest = now - gpsMaxAgeMs;
	const ordered = [...predictions].sort((a, b) => {
		const byArrival = a.predicted_arrival - b.predicted_arrival;
		return byArrival || a.ride_id.localeCompare(b.ride_id) || a.stop_sequence - b.stop_sequence;
	});

	for (const prediction of ordered) {
		const { distance_meters: distance, gps_observed_at: observedAt, predicted_arrival: arrival, prediction_refreshed_at: refreshedAt } = prediction;
		if (!prediction.pattern_id.startsWith(`[${prediction.agency_id}]`)) continue;
		if (observedAt === null || observedAt < oldest || observedAt > refreshedAt || refreshedAt > now || arrival <= now) continue;

		for (const rule of rulesByStop.get(matchKey(prediction)) ?? []) {
			const measure = rule.measure;
			const value = measure.type === 'lead_time_seconds' ? (arrival - now) / 1_000 : distance;
			if (!(value > 0 && value <= measure.value)) continue;
			const eventId = createHash('sha256').update(JSON.stringify([rule._id, prediction.ride_id])).digest('hex');
			if (matches.has(eventId)) continue;

			let formatter = formatters.get(rule.timezone);
			if (!formatter) {
				formatter = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', minute: '2-digit', timeZone: rule.timezone, weekday: 'short' });
				formatters.set(rule.timezone, formatter);
			}
			const parts = formatter.formatToParts(arrival);
			const weekday = WEEKDAYS.indexOf(parts.find(part => part.type === 'weekday')?.value ?? '') + 1;
			const localTime = `${parts.find(part => part.type === 'hour')?.value}:${parts.find(part => part.type === 'minute')?.value}`;
			if (!rule.weekdays.includes(weekday) || localTime < rule.arrival_window.start || localTime >= rule.arrival_window.end) continue;

			matches.set(eventId, {
				_id: eventId,
				agency_id: prediction.agency_id,
				created_at: now,
				destination_id: rule.destination_id,
				expires_at: arrival,
				gps_observed_at: observedAt,
				next_attempt_at: now,
				pattern_id: prediction.pattern_id,
				predicted_arrival: arrival,
				prediction_refreshed_at: refreshedAt,
				ride_id: prediction.ride_id,
				status: 'pending',
				stop_id: prediction.stop_id,
				stop_sequence: prediction.stop_sequence,
				subscription_id: rule._id,
				...(rule.webhook_url && { webhook_url: rule.webhook_url }),
			});
		}
	}
	return [...matches.values()];
}
