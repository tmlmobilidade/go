import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { after, test } from 'node:test';

import { FastifyService } from '@tmlmobilidade/go-clients-fastify';
import { MongoDatabaseClient } from '@tmlmobilidade/go-clients-mongo';
import { RedisDatabaseClient } from '@tmlmobilidade/go-clients-redis';
import { mock } from 'node:test';

const patternId = '[IA2N9]B_0_1';
const configuration = {
	api_keys: ['owner', 'other', 'readonly'].map(id => ({
		active: true,
		key_hash: createHash('sha256').update('mock-' + id).digest('hex'),
		service_account_id: id,
	})),
	service_accounts: ['owner', 'other', 'readonly'].map(id => ({
		_id: id,
		active: true,
		name: id,
		permissions: (id === 'readonly' ? ['read'] : ['create', 'read', 'update', 'delete']).map(action => ({
			action, resources: { agency_ids: ['IA2N9'] }, scope: 'arrival_alerts',
		})),
	})),
};
const previousConfig = process.env.WEBHOOK_MOCK_CREDENTIALS;
process.env.WEBHOOK_MOCK_CREDENTIALS = JSON.stringify(configuration);

const documents: Record<string, unknown>[] = [];
function matches(doc: Record<string, unknown>, filter: Record<string, unknown>) {
	return Object.entries(filter).every(([key, value]) => doc[key] === (
		value && typeof value === 'object' && '$eq' in value ? value.$eq : value
	));
}

// Replace transports while running real routes, authentication and schema validation.
mock.method(MongoDatabaseClient, 'getClient', async () => ({
	db: () => ({ collection: (name: string) => ({
		findOne: async (filter: Record<string, unknown>) =>
			name === 'agencies' ? { timezone: 'Europe/Lisbon' } : documents.find(doc => matches(doc, filter)) ?? null,
		find: (filter: Record<string, unknown>) => ({ toArray: async () => documents.filter(doc => matches(doc, filter)) }),
		insertOne: async (doc: Record<string, unknown>) => { documents.push(doc); return { acknowledged: true, insertedId: doc._id }; },
		findOneAndUpdate: async (filter: Record<string, unknown>, update: { $set: object }) => {
			const doc = documents.find(entry => matches(entry, filter));
			return doc ? Object.assign(doc, update.$set) : null;
		},
		deleteOne: async (filter: Record<string, unknown>) => {
			const index = documents.findIndex(doc => matches(doc, filter));
			if (index < 0) return { deletedCount: 0 };
			documents.splice(index, 1);
			return { deletedCount: 1 };
		},
	}) }),
}));
mock.method(RedisDatabaseClient, 'getClient', async () => ({
	get: async () => JSON.stringify([{ _id: patternId, agency_id: 'IA2N9', path: [{ stop_id: 'stop' }] }]),
}));

const server = FastifyService.getInstance({ logger: false }).server;
const ready = import('../../src/endpoints/v1/arrival-alerts/routes.js');
const body = {
	arrival_window: { end: '10:00', start: '09:00' },
	measure: { type: 'distance_meters', value: 500 },
	pattern_id: patternId,
	stop_id: 'stop',
	webhook_url: 'https://receiver.example/events',
	weekdays: [1, 2, 3, 4, 5],
};

function request(method: 'DELETE' | 'GET' | 'PATCH' | 'POST', path = '', payload?: object, key = 'owner') {
	return server.inject({
		headers: { authorization: 'Bearer mock-' + key },
		method, payload, url: '/v1/arrival-alerts/subscriptions' + path,
	});
}

after(async () => {
	await server.close();
	mock.restoreAll();
	if (previousConfig === undefined) delete process.env.WEBHOOK_MOCK_CREDENTIALS;
	else process.env.WEBHOOK_MOCK_CREDENTIALS = previousConfig;
});

test('creates a per-subscription secret and supports an owned public lifecycle', async () => {
	await ready;
	assert.equal((await request('POST', '', body, 'invalid')).statusCode, 401);
	assert.equal((await request('POST', '', body, 'readonly')).statusCode, 403);
	const created = await request('POST', '', body);
	assert.equal(created.statusCode, 201);
	assert.equal(created.headers['cache-control'], 'no-store');
	const subscription = created.json().data;
	assert.match(subscription.signing_secret, /^whsec_/);
	assert.equal(subscription.service_account_id, 'owner');
	const second = (await request('POST', '', { ...body, webhook_url: 'https://second.example/callback' })).json().data;
	assert.notEqual(second.signing_secret, subscription.signing_secret);
	assert.equal((await request('GET')).json().data.length, 2);

	for (const response of [
		await request('GET', '/' + subscription._id),
		await request('PATCH', '/' + subscription._id, { state: 'paused' }),
		await request('PATCH', '/' + subscription._id, { state: 'active' }),
	]) {
		assert.equal(response.statusCode, 200);
		assert.equal(response.json().data.signing_secret, undefined);
		assert.equal(response.json().data.match_revision, undefined);
	}
	assert.equal((await request('GET')).json().data.some((entry: object) => 'signing_secret' in entry), false);
	assert.equal((await request('GET', '/' + subscription._id, undefined, 'other')).statusCode, 404);
	assert.equal((await request('DELETE', '/' + subscription._id, undefined, 'other')).statusCode, 404);
	assert.equal((await request('DELETE', '/' + subscription._id)).statusCode, 204);
});

test('rechecks service account permissions rather than trusting a key permission snapshot', async () => {
	await ready;
	const created = (await request('POST', '', body)).json().data;
	configuration.service_accounts[0].permissions = [];
	process.env.WEBHOOK_MOCK_CREDENTIALS = JSON.stringify(configuration);
	assert.equal((await request('GET', '/' + created._id)).statusCode, 403);
	assert.equal((await request('POST', '', body)).statusCode, 403);
	configuration.service_accounts[0].active = false;
	process.env.WEBHOOK_MOCK_CREDENTIALS = JSON.stringify(configuration);
	assert.equal((await request('GET')).statusCode, 401);
});
