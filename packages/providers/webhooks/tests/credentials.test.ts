import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';

import { createMockWebhookCredentialResolver, hasWebhookPermission } from '../src/credentials.js';

test('authenticates a key and resolves the service account current permissions and active state', async () => {
	const config = {
		api_keys: [{ active: true, key_hash: createHash('sha256').update('mock-test-key').digest('hex'), service_account_id: 'sa-test' }],
		service_accounts: [{
			_id: 'sa-test', active: true, name: 'Test integration',
			permissions: [{ action: 'read', resources: { agency_ids: ['IA2N9'] }, scope: 'arrival_alerts' }],
		}],
	};
	const resolver = createMockWebhookCredentialResolver(() => JSON.stringify(config));
	const account = await resolver.authenticate('mock-test-key');
	assert.equal(account?._id, 'sa-test');
	assert.equal(await resolver.authenticate('unknown'), null);
	assert.equal(hasWebhookPermission(account, 'arrival_alerts', 'read', { key: 'agency_ids', value: 'IA2N9' }), true);
	assert.equal(hasWebhookPermission(account, 'arrival_alerts', 'read', { key: 'agency_ids', value: 'other' }), false);
	assert.equal(hasWebhookPermission(account, 'arrival_alerts', 'create'), false);
	config.service_accounts[0].permissions = [];
	assert.equal(hasWebhookPermission(await resolver.getServiceAccount('sa-test'), 'arrival_alerts', 'read'), false);
	config.service_accounts[0].active = false;
	assert.equal(await resolver.authenticate('mock-test-key'), null);
	assert.equal(await resolver.getServiceAccount('sa-test'), null);
});
