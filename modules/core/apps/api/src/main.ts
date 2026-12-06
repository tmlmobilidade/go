/* * */

import fastifyMultipart from '@fastify/multipart';
import { FastifyService } from '@tmlmobilidade/go-clients-fastify';
import { getModuleConfig } from '@tmlmobilidade/go-consts-configs';
import { registerPrometheusMetrics } from '@tmlmobilidade/go-utils-telemetry';

/* * */

(async function () {
	//

	const fastifyService = FastifyService.getInstance({
		module: 'core',
		origin: getModuleConfig('core', 'cors_origin'),
		port: getModuleConfig('core', 'api_port'),
	});

	await fastifyService.server.register(fastifyMultipart, {
		limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
	});

	await registerPrometheusMetrics(fastifyService.server, {
		name: 'core_api',
	});

	await fastifyService.start();

	//
})();
