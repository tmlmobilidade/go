/* * */

import { getModuleConfig } from '@tmlmobilidade/go-consts-configs';
import { FastifyService } from '@tmlmobilidade/go-clients-fastify';
import { registerPrometheusMetrics } from '@tmlmobilidade/go-utils-telemetry';

/* * */

(async function () {
	//

	const fastifyService = FastifyService.getInstance({
		module: 'hub',
		origin: getModuleConfig('hub', 'cors_origin'),
		port: getModuleConfig('hub', 'api_port'),
	});

	fastifyService.server.addHook('onRequest', async (request, reply) => {
		reply.header('access-control-allow-origin', '*');
		reply.removeHeader('access-control-allow-credentials');
	});

	await registerPrometheusMetrics(fastifyService.server, {
		name: 'hub_api',
	});

	await fastifyService.start();

	//
})();
