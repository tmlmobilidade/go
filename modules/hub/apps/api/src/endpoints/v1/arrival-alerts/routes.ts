/* * */

import { FastifyService } from '@tmlmobilidade/go-clients-fastify';

import { authenticateArrivalAlertClient, loadArrivalAlertClients } from './client-auth.js';
import { createDestinationHandler } from './handlers/create-destination.js';
import { createSubscriptionHandler } from './handlers/create-subscription.js';
import { deleteSubscriptionHandler } from './handlers/delete-subscription.js';
import { updateSubscriptionHandler } from './handlers/update-subscription.js';

/* * */

const NAMESPACE = '/v1/arrival-alerts';

/* * */

const server = FastifyService.getInstance().server;
const clients = loadArrivalAlertClients(process.env.HUB_ARRIVAL_ALERT_CLIENTS ?? '[]');

server.register(
	(instance, opts, next) => {
		instance.addHook('preHandler', authenticateArrivalAlertClient(clients));

		instance.post('/destinations', createDestinationHandler);
		instance.post('/subscriptions', createSubscriptionHandler);
		instance.patch('/subscriptions/:id', updateSubscriptionHandler);
		instance.delete('/subscriptions/:id', deleteSubscriptionHandler);

		next();
	},
	{ prefix: NAMESPACE },
);
