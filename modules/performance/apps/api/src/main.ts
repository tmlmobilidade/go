/* * */

import { getModuleConfig } from '@tmlmobilidade/go-consts-configs';
import { FastifyService } from '@tmlmobilidade/go-clients-fastify';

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
