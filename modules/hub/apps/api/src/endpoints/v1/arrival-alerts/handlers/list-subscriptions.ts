/* * */

import { type FastifyReply, type FastifyRequest, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { canAccessArrivalPattern } from '@tmlmobilidade/go-hub-pckg-utils';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { publicWebhookSubscription } from '@tmlmobilidade/go-providers-webhooks';
import { type ArrivalSubscription } from '@tmlmobilidade/go-types-hub';

import { getArrivalServiceAccount } from '../client-auth.js';

/* * */

/** List owned subscriptions whose patterns remain readable by the service account. */
export async function listSubscriptionsHandler(request: FastifyRequest, reply: FastifyReply<ArrivalSubscription[]>) {
	const account = getArrivalServiceAccount(request);
	const subscriptions = await goDb.hub.arrivalSubscriptions.findMany({ service_account_id: account._id });
	const visible = subscriptions.filter(subscription => canAccessArrivalPattern(account, 'read', subscription.pattern_id));
	return sendSuccessApiResponse(reply.header('cache-control', 'no-store'), visible.map(publicWebhookSubscription));
}
