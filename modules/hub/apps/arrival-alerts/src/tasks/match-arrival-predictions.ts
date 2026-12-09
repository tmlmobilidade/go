/* * */

import { type ArrivalDelivery, type ArrivalSubscription } from '@tmlmobilidade/go-types-hub';
import { createHash } from 'node:crypto';

/* * */

export interface LiveArrivalPrediction {
	agency_id: string
	gps_observed_at: null | number
	pattern_id: string
	predicted_arrival: number
	prediction_refreshed_at: number
	ride_id: string
	stop_id: string
	stop_sequence: number
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const matchKey = ({ agency_id: agencyId, pattern_id: patternId, stop_id: stopId }: Pick<LiveArrivalPrediction, 'agency_id' | 'pattern_id' | 'stop_id'>) =>
	JSON.stringify([agencyId, patternId, stopId]);

/** Select the earliest eligible stop visit for each subscription and dated ride. */
export function matchArrivalPredictions(
	subscriptions: ArrivalSubscription[],
	predictions: LiveArrivalPrediction[],
	now: number,
	gpsMaxAgeMs: number,
): ArrivalDelivery[] {
	const rulesByStop = new Map<string, ArrivalSubscription[]>();
	for (const rule of subscriptions) {
		if (rule.state !== 'active') continue;
		const key = matchKey(rule);
		const rules = rulesByStop.get(key) ?? [];
		rules.push(rule);
		rulesByStop.set(key, rules);
	}

	const formatters = new Map<string, Intl.DateTimeFormat>();
	const matches = new Map<string, ArrivalDelivery>();
	const oldest = now - gpsMaxAgeMs;
	const ordered = [...predictions].sort((a, b) => {
		const byArrival = a.predicted_arrival - b.predicted_arrival;
		return byArrival || a.ride_id.localeCompare(b.ride_id) || a.stop_sequence - b.stop_sequence;
	});

	for (const prediction of ordered) {
		const { gps_observed_at: observedAt, predicted_arrival: arrival, prediction_refreshed_at: refreshedAt } = prediction;
		if (observedAt === null || observedAt < oldest || observedAt > refreshedAt || refreshedAt > now || arrival <= now) continue;

		for (const rule of rulesByStop.get(matchKey(prediction)) ?? []) {
			if (arrival - now > rule.lead_time_seconds * 1_000) continue;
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
				...prediction,
				_id: eventId,
				created_at: now,
				destination_id: rule.destination_id,
				expires_at: arrival,
				gps_observed_at: observedAt,
				next_attempt_at: now,
				status: 'pending',
				subscription_id: rule._id,
			});
		}
	}
	return [...matches.values()];
}
