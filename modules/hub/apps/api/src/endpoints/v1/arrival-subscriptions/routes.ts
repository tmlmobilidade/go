/* * */

import { FastifyService } from '@tmlmobilidade/go-clients-fastify';

import { createArrivalSubscriptionHandler } from './handlers/create-arrival-subscription.js';

/* * */

const NAMESPACE = '/v1/arrival-subscriptions';

/* * */

const server = FastifyService.getInstance().server;

server.register(
	(instance, opts, next) => {
		//

		instance.post('/', createArrivalSubscriptionHandler);

		next();
	},
	{ prefix: NAMESPACE },
);
