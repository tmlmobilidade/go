import assert from 'node:assert/strict';
import test from 'node:test';

import { signWebhook, verifyWebhook } from '../src/signatures.js';

const now = 1_784_000_000_000;
const secret = 'whsec_' + Buffer.alloc(32, 1).toString('base64');
const body = '{"id":"evt_example","data":{"value":1}}';

test('authenticates event ID, timestamp and exact body bytes with Standard Webhooks v1', () => {
	const headers = signWebhook('evt_example', body, secret, now);
	assert.equal(headers['webhook-id'], 'evt_example');
	assert.equal(headers['webhook-timestamp'], '1784000000');
	// Independent HMAC-SHA256 vector for the fixed key and raw message.
	assert.equal(headers['webhook-signature'], 'v1,YCJ1W9PBBGM1UfYyo3xpmlzxEW6iTAi5xMT/9f4dnCc=');
	assert.equal(verifyWebhook(body, headers, secret, { now }), true);
	assert.equal(verifyWebhook(body + ' ', headers, secret, { now }), false);
	assert.equal(verifyWebhook(body, { ...headers, 'webhook-id': 'evt_changed' }, secret, { now }), false);
	assert.equal(verifyWebhook(body, { ...headers, 'webhook-timestamp': '1784000001' }, secret, { now }), false);
	assert.equal(verifyWebhook(body, headers, secret, { now: now + 301_000 }), false);
	assert.equal(verifyWebhook(body, headers, secret, { now: now - 301_000 }), false);
	assert.equal(verifyWebhook(body, headers, secret, { now, toleranceSeconds: 0 }), false);
	assert.equal(verifyWebhook(body, { ...headers, 'webhook-signature': 'v2,invalid ' + headers['webhook-signature'] }, secret, { now }), true);
});

test('rejects missing and malformed signature headers without throwing', () => {
	const headers = signWebhook('evt_example', body, secret, now);
	assert.equal(verifyWebhook(body, {}, secret, { now }), false);
	assert.equal(verifyWebhook(body, { ...headers, 'webhook-signature': undefined }, secret, { now }), false);
	assert.equal(verifyWebhook(body, { ...headers, 'webhook-signature': ['forged'] }, secret, { now }), false);
});
