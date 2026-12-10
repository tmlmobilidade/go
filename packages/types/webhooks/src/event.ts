/* * */

import { z } from 'zod';

/* * */

/** Modules narrow type and data to define their own event contract. */
export const WebhookEventSchema = z.strictObject({
	created_at: z.number().int(),
	data: z.record(z.string(), z.unknown()),
	id: z.string().min(1).regex(/^[^.]+$/),
	subscription_id: z.uuid(),
	type: z.string().regex(/^[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)+$/),
});

export type WebhookEvent<TData extends Record<string, unknown> = Record<string, unknown>> =
	Omit<z.infer<typeof WebhookEventSchema>, 'data'> & { data: TData };
