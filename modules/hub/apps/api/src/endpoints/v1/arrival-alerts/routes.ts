/* * */

import { FastifyService } from '@tmlmobilidade/go-clients-fastify';

import { authenticateArrivalServiceAccount } from './client-auth.js';
import { createSubscriptionHandler } from './handlers/create-subscription.js';
import { deleteSubscriptionHandler } from './handlers/delete-subscription.js';
import { getSubscriptionHandler } from './handlers/get-subscription.js';
import { listSubscriptionsHandler } from './handlers/list-subscriptions.js';
import { updateSubscriptionHandler } from './handlers/update-subscription.js';

/* * */

const NAMESPACE = '/v1/arrival-alerts';

/* * */

const server = FastifyService.getInstance().server;

server.register(
	(instance, opts, next) => {
		//

		instance.get('/subscriptions', { preHandler: authenticateArrivalServiceAccount('read') }, listSubscriptionsHandler);
		instance.get('/subscriptions/:id', { preHandler: authenticateArrivalServiceAccount('read') }, getSubscriptionHandler);
		instance.post('/subscriptions', { preHandler: authenticateArrivalServiceAccount('create') }, createSubscriptionHandler);
		instance.patch('/subscriptions/:id', { preHandler: authenticateArrivalServiceAccount('update') }, updateSubscriptionHandler);
		instance.delete('/subscriptions/:id', { preHandler: authenticateArrivalServiceAccount('delete') }, deleteSubscriptionHandler);

		next();
	},
	{ prefix: NAMESPACE },
);
