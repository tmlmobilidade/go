import assert from 'node:assert/strict';
import test from 'node:test';

import { type WebhookDelivery } from '@tmlmobilidade/go-types-webhooks';

import { attemptWebhookDelivery, type WebhookRequest } from '../src/delivery.js';
import { verifyWebhook } from '../src/signatures.js';

const now = Date.parse('2026-07-06T08:00:00Z');
const delivery: WebhookDelivery = {
	_id: 'a'.repeat(64),
	attempts: 0,
	event: {
		id: 'a'.repeat(64),
		created_at: now,
		data: { example: 'payload' },
		subscription_id: 'cf92b7a9-226c-4c64-bb19-5ee43a6d7f44',
		type: 'example.created',
	},
	expires_at: now + 60_000,
	next_attempt_at: now,
	service_account_id: 'account',
	signing_secret: 'whsec_' + Buffer.alloc(32, 1).toString('base64'),
	status: 'pending',
	webhook_url: 'https://receiver.example/events',
};

test('retries an unavailable webhook with a verifiable signature and the same logical event', async () => {
	const captured: WebhookRequest[] = [];
	const temporary = await attemptWebhookDelivery({ ...delivery, attempts: 1 }, async (request) => {
		captured.push(request);
		return 503;
	}, () => now);
	assert.deepEqual(temporary, { next_attempt_at: now + 1_000, status: 'pending' });

	const result = await attemptWebhookDelivery({ ...delivery, attempts: 2 }, async (request) => {
		captured.push(request);
		return 204;
	}, () => now + 1_000);
	assert.deepEqual(result, { status: 'delivered' });

	assert.equal(captured[0].body, captured[1].body);
	assert.deepEqual(JSON.parse(captured[0].body), delivery.event);
	for (const request of captured) {
		assert.equal(verifyWebhook(request.body, {
			'webhook-id': request.headers['webhook-id'],
			'webhook-signature': request.headers['webhook-signature'],
			'webhook-timestamp': request.headers['webhook-timestamp'],
		}, delivery.signing_secret, { now: now + 1_000 }), true);
	}
	assert.notEqual(captured[0].headers['webhook-timestamp'], captured[1].headers['webhook-timestamp']);
});

test('sends and retries at the subscription URL using the provisioned signing secret', async () => {
	const webhookUrl = 'https://receiver.example/arrival-callback?channel=test';
	const sentTo: string[] = [];
	const event = { ...delivery, webhook_url: webhookUrl };

	for (const [attempts, responseCode] of [[1, 503], [2, 204]]) {
		const outcome = await attemptWebhookDelivery({ ...event, attempts }, async (request) => {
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
	const result = await attemptWebhookDelivery({ ...delivery, attempts: 10 }, async (request) => {
		assert.equal(request.timeoutMs, 200);
		return 429;
	}, () => almostExpired);
	assert.deepEqual(result, { next_attempt_at: delivery.expires_at, status: 'pending' });

	const expired = await attemptWebhookDelivery(delivery, async () => assert.fail('Expired event sent'), () => delivery.expires_at);
	assert.deepEqual(expired, { status: 'expired' });
});

test('treats a redirect as a terminal failure', async () => {
	assert.deepEqual(await attemptWebhookDelivery(delivery, async () => 302, () => now), { status: 'failed' });
});

test('does not send to private IP literals', async () => {
	for (const url of ['https://127.0.0.1/arrival', 'https://[::ffff:127.0.0.1]/arrival']) {
		assert.deepEqual(await attemptWebhookDelivery({ ...delivery, webhook_url: url }, undefined, () => now), { status: 'failed' });
	}
});
