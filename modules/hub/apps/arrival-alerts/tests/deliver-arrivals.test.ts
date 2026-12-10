import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';

import { type ArrivalDelivery, type ArrivalWebhookDestination } from '@tmlmobilidade/go-types-hub';

import { attemptArrivalDelivery, type WebhookRequest } from '../src/tasks/attempt-arrival-delivery.js';

const now = Date.parse('2026-07-06T08:00:00Z');
const delivery: ArrivalDelivery = {
	_id: 'a'.repeat(64),
	agency_id: 'agency',
	created_at: now,
	destination_id: 'ff500c75-cd0c-4fb9-9091-b0f22174aea4',
	expires_at: now + 60_000,
	gps_observed_at: now - 20_000,
	next_attempt_at: now,
	pattern_id: '[agency]pattern',
	predicted_arrival: now + 60_000,
	prediction_refreshed_at: now - 1_000,
	ride_id: 'dated-ride',
	status: 'pending',
	stop_id: 'stop',
	stop_sequence: 4,
	subscription_id: 'cf92b7a9-226c-4c64-bb19-5ee43a6d7f44',
};
const destination: ArrivalWebhookDestination = {
	_id: delivery.destination_id,
	client_id: 'client',
	created_at: now,
	signing_secret: 'b'.repeat(64),
	url: 'https://receiver.example/events',
};

test('retries an unavailable webhook with a verifiable signature and the same logical event', async () => {
	const captured: WebhookRequest[] = [];
	const temporary = await attemptArrivalDelivery({ ...delivery, attempts: 1 }, destination, async (request) => {
		captured.push(request);
		return 503;
	}, () => now);
	assert.deepEqual(temporary, { next_attempt_at: now + 1_000, status: 'pending' });

	const result = await attemptArrivalDelivery({ ...delivery, attempts: 2 }, destination, async (request) => {
		captured.push(request);
		return 204;
	}, () => now + 1_000);
	assert.deepEqual(result, { status: 'delivered' });

	assert.equal(captured[0].body, captured[1].body);
	assert.deepEqual(JSON.parse(captured[0].body), {
		agency_id: 'agency',
		event_id: delivery._id,
		pattern_id: '[agency]pattern',
		predicted_arrival: delivery.predicted_arrival,
		ride_id: 'dated-ride',
		stop_id: 'stop',
		stop_sequence: 4,
		subscription_id: delivery.subscription_id,
		type: 'arrival.predicted',
	});
	for (const request of captured) {
		const time = request.headers['X-Go-Webhook-Timestamp'];
		const hash = createHmac('sha256', Buffer.from(destination.signing_secret, 'hex')).update(time + '.' + request.body).digest('hex');
		assert.equal(request.headers['X-Go-Webhook-Signature'], 'sha256=' + hash);
	}
	assert.notEqual(captured[0].headers['X-Go-Webhook-Timestamp'], captured[1].headers['X-Go-Webhook-Timestamp']);
});

test('sends and retries at the subscription URL using the provisioned signing secret', async () => {
	const webhookUrl = 'https://receiver.example/arrival-callback?channel=test';
	const sentTo: string[] = [];
	const event = { ...delivery, webhook_url: webhookUrl };

	for (const [attempts, responseCode] of [[1, 503], [2, 204]]) {
		const outcome = await attemptArrivalDelivery({ ...event, attempts }, destination, async (request) => {
			sentTo.push(request.url.href);
			assert.equal('webhook_url' in JSON.parse(request.body), false);
			return responseCode;
		}, () => now);
		assert.equal(outcome.status, responseCode === 503 ? 'pending' : 'delivered');
	}
	assert.deepEqual(sentTo, [webhookUrl, webhookUrl]);
});

test('bounds the request timeout and retry schedule by the captured arrival', async () => {
	const almostExpired = delivery.expires_at - 200;
	const result = await attemptArrivalDelivery({ ...delivery, attempts: 10 }, destination, async (request) => {
		assert.equal(request.timeoutMs, 200);
		return 429;
	}, () => almostExpired);
	assert.deepEqual(result, { next_attempt_at: delivery.expires_at, status: 'pending' });

	const expired = await attemptArrivalDelivery(delivery, destination, async () => assert.fail('Expired event sent'), () => delivery.expires_at);
	assert.deepEqual(expired, { status: 'expired' });
});

test('treats a redirect or a removed destination as a terminal failure', async () => {
	assert.deepEqual(await attemptArrivalDelivery(delivery, destination, async () => 302, () => now), { status: 'failed' });
	assert.deepEqual(await attemptArrivalDelivery(delivery, null, async () => assert.fail('Unknown destination sent'), () => now), { status: 'failed' });
});

test('does not send to private IP literals even when a destination is already stored', async () => {
	for (const url of ['https://127.0.0.1/arrival', 'https://[::ffff:127.0.0.1]/arrival']) {
		assert.deepEqual(await attemptArrivalDelivery({ ...delivery, webhook_url: url }, destination, undefined, () => now), { status: 'failed' });
	}
});
