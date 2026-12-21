/* * */

import { FastifyService } from '@tmlmobilidade/go-clients-fastify';

import { createArrivalSubscriptionHandler } from './handlers/create-arrival-subscription.js';
import { deleteArrivalSubscriptionHandler } from './handlers/delete-arrival-subscription.js';
import { getArrivalSubscriptionHandler } from './handlers/get-arrival-subscription.js';
import { listArrivalSubscriptionsHandler } from './handlers/list-arrival-subscriptions.js';
import { updateArrivalSubscriptionHandler } from './handlers/update-arrival-subscription.js';

/* * */

const NAMESPACE = '/v1/arrival-subscriptions';

/* * */

const server = FastifyService.getInstance().server;

server.register(
	(instance, opts, next) => {
		//

		instance.get('/', listArrivalSubscriptionsHandler);
		instance.get('/:id', getArrivalSubscriptionHandler);
		instance.post('/', createArrivalSubscriptionHandler);
		instance.patch('/:id', updateArrivalSubscriptionHandler);
		instance.delete('/:id', deleteArrivalSubscriptionHandler);

		next();
	},
	{ prefix: NAMESPACE },
);
