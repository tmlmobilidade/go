/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { runOnInterval } from '@tmlmobilidade/go-utils-exec';

import { deliverArrivals } from './tasks/deliver-arrivals.js';
import { matchArrivals } from './tasks/match-arrivals.js';

/* * */

function readPositiveMilliseconds(name: string, defaultValue: number): number {
	const value = Number(process.env[name] ?? defaultValue);
	if (!Number.isSafeInteger(value) || value < 1 || value > 2_147_483_647) {
		throw new Error(`${name} must be a positive timer interval in milliseconds`);
	}
	return value;
}

const matchIntervalMs = readPositiveMilliseconds('HUB_ARRIVAL_ALERT_MATCH_INTERVAL_MS', 15_000);
const gpsMaxAgeMs = readPositiveMilliseconds('HUB_ARRIVAL_ALERT_MAX_GPS_AGE_MS', 90_000);

const deliveries = await goDb.hub.arrivalDeliveries.getCollection();
await Promise.all([
	deliveries.createIndex([['status', 1], ['next_attempt_at', 1]]),
	deliveries.createIndex([['status', 1], ['expires_at', 1]]),
]);

await Promise.all([
	runOnInterval(() => matchArrivals(gpsMaxAgeMs), { intervalMs: matchIntervalMs }),
	runOnInterval(deliverArrivals, { intervalMs: '1s' }),
]);
