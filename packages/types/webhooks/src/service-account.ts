/* * */

import { PermissionSchema } from '@tmlmobilidade/go-types-permissions';
import { z } from 'zod';

/* * */

export const WebhookServiceAccountSchema = z.strictObject({
	_id: z.string().min(1),
	active: z.boolean(),
	name: z.string().min(1),
	permissions: z.array(PermissionSchema),
});

export const WebhookApiKeySchema = z.strictObject({
	active: z.boolean(),
	key_hash: z.string().regex(/^[0-9a-f]{64}$/),
	service_account_id: z.string().min(1),
});

export type WebhookApiKey = z.infer<typeof WebhookApiKeySchema>;
export type WebhookServiceAccount = z.infer<typeof WebhookServiceAccountSchema>;

/** Replace the mock implementation when managed service accounts become available. */
export interface WebhookCredentialResolver {
	authenticate(apiKey: string): Promise<null | WebhookServiceAccount>
	getServiceAccount(id: string): Promise<null | WebhookServiceAccount>
}
