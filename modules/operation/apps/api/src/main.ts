/* * */

import fastifyMultipart from '@fastify/multipart';
import { FastifyService } from '@tmlmobilidade/go-clients-fastify';
import { getModuleConfig } from '@tmlmobilidade/go-consts-configs';

/* * */

(async function () {
	//

	const fastifyService = FastifyService.getInstance({
		bodyLimit: 1024 * 1024 * 1024 * 2, // 2GB
		module: 'plans',
		origin: getModuleConfig('operation', 'cors_origin'),
		port: getModuleConfig('operation', 'api_port'),
	});

	await fastifyService.server.register(fastifyMultipart, {
		limits: { fileSize: 1024 * 1024 * 1024 * 2 },
	});

	await fastifyService.start();

	//
})();
