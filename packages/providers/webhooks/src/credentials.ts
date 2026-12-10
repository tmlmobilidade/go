/* * */

import { type ActionsOf, type Permission, PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { WebhookApiKeySchema, type WebhookCredentialResolver, type WebhookServiceAccount, WebhookServiceAccountSchema } from '@tmlmobilidade/go-types-webhooks';
import { createHash } from 'node:crypto';
import { z } from 'zod';

/* * */

const MockCredentialsSchema = z.strictObject({
	api_keys: z.array(WebhookApiKeySchema),
	service_accounts: z.array(WebhookServiceAccountSchema),
});

/** Development resolver backed by injected configuration, with no default key. */
export function createMockWebhookCredentialResolver(readConfig: () => string): WebhookCredentialResolver {
	function load() {
		const config = MockCredentialsSchema.parse(JSON.parse(readConfig()));
		const accountIds = config.service_accounts.map(account => account._id);
		const keyHashes = config.api_keys.map(key => key.key_hash);
		if (new Set(accountIds).size !== accountIds.length || new Set(keyHashes).size !== keyHashes.length) {
			throw new Error('Duplicate mock webhook account or API key');
		}
		return config;
	}

	return {
		async authenticate(apiKey) {
			const config = load();
			const hash = createHash('sha256').update(apiKey).digest('hex');
			const key = config.api_keys.find(entry => entry.active && entry.key_hash === hash);
			return config.service_accounts.find(account => account.active && account._id === key?.service_account_id) ?? null;
		},
		async getServiceAccount(id) {
			return load().service_accounts.find(account => account.active && account._id === id) ?? null;
		},
	};
}

/** Apply a module's GO permission scope and optional resource restriction. */
export function hasWebhookPermission<S extends Permission['scope']>(
	account: null | WebhookServiceAccount,
	scope: S,
	action: ActionsOf<S>,
	resource?: { key: string, value: string },
): boolean {
	if (!account?.active) return false;
	if (resource) {
		return PermissionCatalog.hasPermissionResource({
			action,
			permissions: account.permissions,
			resource_key: resource.key,
			scope,
			value: resource.value,
		});
	}
	return PermissionCatalog.hasPermission(account.permissions, scope, action);
}
