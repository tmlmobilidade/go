/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';

import { getArrivalServiceAccount, getOwnedArrivalSubscription } from '../client-auth.js';

/* * */

/**
 * Delete a subscription owned by the authenticated service account.
 */
export async function deleteSubscriptionHandler(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply<unknown>) {
	//
	// Delete the subscription using its client and subscription IDs

	const account = getArrivalServiceAccount(request);
	const owned = await getOwnedArrivalSubscription(request, request.params.id, 'delete');
	if (!owned) return sendErrorApiResponse(reply, { error: 'Subscription not found', status_code: '404' });

	const result = await goDb.hub.arrivalSubscriptions.deleteOne({ _id: request.params.id, service_account_id: account._id });
	if (!result.deletedCount) return sendErrorApiResponse(reply, { error: 'Subscription not found', status_code: '404' });
	return reply.status(204).send();
}
