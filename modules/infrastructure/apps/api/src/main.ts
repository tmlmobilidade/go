/* * */

import { FastifyService } from '@tmlmobilidade/go-clients-fastify';
import { getModuleConfig } from '@tmlmobilidade/go-consts-configs';

/* * */

(async function () {
	//

	const fastifyService = FastifyService.getInstance({
		module: 'stops',
		origin: getModuleConfig('infrastructure', 'cors_origin'),
		port: getModuleConfig('infrastructure', 'api_port'),
	});

	await fastifyService.start();

	//
})();
