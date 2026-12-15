import assert from 'node:assert/strict';
import test from 'node:test';

import { enforceAuthRateLimit, hashRateLimitIdentifier, normalizeEmail } from '../src/endpoints/auth/rate-limit.js';

test('normalizes account identifiers before hashing', () => {
	assert.equal(normalizeEmail('  User@Example.COM  '), 'user@example.com');
	assert.equal(hashRateLimitIdentifier('secret'), hashRateLimitIdentifier('secret'));
	assert.notEqual(hashRateLimitIdentifier('secret'), 'secret');
});

test('returns 429 and Retry-After when an account limit is exceeded', async () => {
	const headers = new Map<string, string>();
	const reply = {
		header: (name: string, value: string) => headers.set(name, value),
	};

	const result = await enforceAuthRateLimit(
		'login',
		'192.0.2.1',
		'user@example.com',
		reply as never,
		{
			incrementRateLimit: async key => key.includes(':subject:') ? 11 : 1,
		},
	);

	assert.equal(result?.status_code, '429');
	assert.equal(headers.get('retry-after'), '900');
});

test('returns 503 when Redis is unavailable', async () => {
	const reply = {
		header: () => undefined,
	};

	const result = await enforceAuthRateLimit(
		'recovery',
		'192.0.2.2',
		'user@example.com',
		reply as never,
		{
			incrementRateLimit: async () => {
				throw new Error('Redis unavailable');
			},
		},
	);

	assert.equal(result?.status_code, '503');
});
