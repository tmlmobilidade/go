/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';

import { getArrivalAlertClient } from '../client-auth.js';

/* * */

/**
 * Delete a subscription owned by the authenticated client.
 */
export async function deleteSubscriptionHandler(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply<unknown>) {
	//
	// Delete the subscription using its client and subscription IDs

	const { client_id: clientId } = getArrivalAlertClient(request);
	const result = await goDb.hub.arrivalSubscriptions.deleteOne({ _id: request.params.id, client_id: clientId });
	if (!result.deletedCount) return sendErrorApiResponse(reply, { error: 'Subscription not found', status_code: '404' });
	return reply.status(204).send();
}
