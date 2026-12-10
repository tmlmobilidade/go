/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type ArrivalSubscription, UpdateArrivalSubscriptionSchema } from '@tmlmobilidade/go-types-hub';

import { getArrivalServiceAccount, getOwnedArrivalSubscription } from '../client-auth.js';

/* * */

/**
 * Pause or resume a subscription owned by the authenticated service account.
 */
export async function updateSubscriptionHandler(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply<ArrivalSubscription>) {
	//
	// Validate the requested subscription state

	const account = getArrivalServiceAccount(request);
	const body = UpdateArrivalSubscriptionSchema.safeParse(request.body);
	if (!body.success) return sendErrorApiResponse(reply, { error: body.error.message, status_code: '400' });

	//
	// Update the subscription and return its public fields

	const owned = await getOwnedArrivalSubscription(request, request.params.id, 'update');
	if (!owned) return sendErrorApiResponse(reply, { error: 'Subscription not found', status_code: '404' });

	const subscription = await goDb.hub.setArrivalSubscriptionState(request.params.id, account._id, body.data.state);
	if (!subscription) return sendErrorApiResponse(reply, { error: 'Subscription not found', status_code: '404' });
	return sendSuccessApiResponse(reply, subscription);
}
