/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { publicWebhookSubscription } from '@tmlmobilidade/go-providers-webhooks';
import { type ArrivalSubscription } from '@tmlmobilidade/go-types-hub';

import { getOwnedArrivalSubscription } from '../client-auth.js';

/* * */

/** Return public fields for an owned subscription within the account's network. */
export async function getSubscriptionHandler(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply<ArrivalSubscription>) {
	const subscription = await getOwnedArrivalSubscription(request, request.params.id, 'read');
	if (!subscription) return sendErrorApiResponse(reply, { error: 'Subscription not found', status_code: '404' });
	return sendSuccessApiResponse(reply.header('cache-control', 'no-store'), publicWebhookSubscription(subscription));
}
