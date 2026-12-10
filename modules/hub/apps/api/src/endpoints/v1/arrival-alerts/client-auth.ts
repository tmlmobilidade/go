/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { type ArrivalSubscriptionAction, arrivalSubscriptionPermission, arrivalWebhookCredentials, canAccessArrivalPattern } from '@tmlmobilidade/go-hub-pckg-utils';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { hasWebhookPermission } from '@tmlmobilidade/go-providers-webhooks';
import { type WebhookServiceAccount } from '@tmlmobilidade/go-types-webhooks';

/* * */

const accounts = new WeakMap<FastifyRequest, WebhookServiceAccount>();

/** Authenticate the service account, then check the action required by this route. */
export function authenticateArrivalServiceAccount(action: ArrivalSubscriptionAction) {
	return async (request: FastifyRequest, reply: FastifyReply<unknown>) => {
		const token = /^Bearer ([^\s]+)$/i.exec(request.headers.authorization ?? '')?.[1];
		const account = token ? await arrivalWebhookCredentials.authenticate(token) : null;
		if (!account) return sendErrorApiResponse(reply, { error: 'Invalid API key', status_code: '401' });
		if (!hasWebhookPermission(account, arrivalSubscriptionPermission.scope, action)) {
			return sendErrorApiResponse(reply, { error: 'Insufficient subscription permissions', status_code: '403' });
		}
		accounts.set(request, account);
	};
}

export function getArrivalServiceAccount(request: FastifyRequest): WebhookServiceAccount {
	const account = accounts.get(request);
	if (!account) throw new Error('Service account was not authenticated');
	return account;
}

/** Ownership and agency permissions apply to every detail operation. */
export async function getOwnedArrivalSubscription(request: FastifyRequest, id: string, action: ArrivalSubscriptionAction) {
	const account = getArrivalServiceAccount(request);
	const subscription = await goDb.hub.arrivalSubscriptions.findOne({ _id: id, service_account_id: account._id });
	return subscription && canAccessArrivalPattern(account, action, subscription.pattern_id) ? subscription : null;
}
