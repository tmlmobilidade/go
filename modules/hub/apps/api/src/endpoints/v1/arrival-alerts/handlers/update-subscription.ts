/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type ArrivalSubscription, UpdateArrivalSubscriptionSchema } from '@tmlmobilidade/go-types-hub';

import { getArrivalAlertClient } from '../client-auth.js';

/* * */

export async function updateSubscriptionHandler(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply<Omit<ArrivalSubscription, 'client_id' | 'match_revision'>>) {
	const { client_id: clientId } = getArrivalAlertClient(request);
	const body = UpdateArrivalSubscriptionSchema.safeParse(request.body);
	if (!body.success) return sendErrorApiResponse(reply, { error: body.error.message, status_code: '400' });

	const subscription = await goDb.hub.setArrivalSubscriptionState(request.params.id, clientId, body.data.state);
	if (!subscription) return sendErrorApiResponse(reply, { error: 'Subscription not found', status_code: '404' });
	return sendSuccessApiResponse(reply, subscription);
}
