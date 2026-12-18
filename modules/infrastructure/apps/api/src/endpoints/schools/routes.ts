/* * */

import { authorizationMiddleware, FastifyService } from '@tmlmobilidade/go-clients-fastify';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';

import { getSchoolHandler } from './handlers/get-school.js';
import { listSchoolsHandler } from './handlers/list-schools.js';

/* * */

const NAMESPACE = '/schools';

/* * */

const server = FastifyService.getInstance().server;

server.register(
	(instance, opts, next) => {
		//

		instance.post(
			'/list',
			{ preHandler: authorizationMiddleware(PermissionCatalog.all.schools.scope, [PermissionCatalog.all.schools.actions.read]) },
			listSchoolsHandler,
		);

		instance.get(
			'/get/:id',
			{ preHandler: authorizationMiddleware(PermissionCatalog.all.schools.scope, [PermissionCatalog.all.schools.actions.read]) },
			getSchoolHandler,
		);

		next();

		//
	},
	{ prefix: NAMESPACE },
);
