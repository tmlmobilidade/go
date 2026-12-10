/* * */

import { createMockWebhookCredentialResolver, hasWebhookPermission } from '@tmlmobilidade/go-providers-webhooks';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { type WebhookServiceAccount } from '@tmlmobilidade/go-types-webhooks';

/* * */

export const arrivalWebhookCredentials = createMockWebhookCredentialResolver(
	() => process.env.WEBHOOK_MOCK_CREDENTIALS ?? '{"api_keys":[],"service_accounts":[]}',
);

export const arrivalSubscriptionPermission = PermissionCatalog.all.arrival_alerts;

export type ArrivalSubscriptionAction = keyof typeof arrivalSubscriptionPermission.actions;

/** Arrival patterns include the agency whose access must be checked. */
export function canAccessArrivalPattern(account: null | WebhookServiceAccount, action: ArrivalSubscriptionAction, patternId: string): boolean {
	const agencyId = /^\[([^[\]]+)\]/.exec(patternId)?.[1];
	return !!agencyId && hasWebhookPermission(account, arrivalSubscriptionPermission.scope, action, { key: 'agency_ids', value: agencyId });
}
