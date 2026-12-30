/* * */

import { FastifyService } from '@tmlmobilidade/go-clients-fastify';
import { getModuleConfig } from '@tmlmobilidade/go-consts-configs';

/* * */

(async function () {
	//

	const fastifyService = FastifyService.getInstance({
		module: 'performance',
		origin: getModuleConfig('performance', 'cors_origin'),
		port: getModuleConfig('performance', 'api_port'),
	});

	await fastifyService.start();

	//
})();
