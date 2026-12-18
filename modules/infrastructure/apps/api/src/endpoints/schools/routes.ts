/* * */

import { authorizationMiddleware, FastifyService } from '@tmlmobilidade/go-clients-fastify';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';

import { getSchoolHandler } from './handlers/get-school.js';
import { listSchoolsHandler } from './handlers/list-schools.js';

/* * */

const NAMESPACE = '/schools';

/* * */

const server = FastifyService.getInstance().server;

/**
 * Schools endpoints. These are read-only: schools can be listed and viewed.
 * Every route requires the 'read' action on the 'schools' scope; the handlers
 * then narrow the results to the agencies the user is allowed to read.
 */
server.register(
	(instance, opts, next) => {
		//

		// List the schools matching the filters in the body
		instance.post(
			'/list',
			{ preHandler: authorizationMiddleware(PermissionCatalog.all.schools.scope, [PermissionCatalog.all.schools.actions.read]) },
			listSchoolsHandler,
		);

		// Get a single school by ID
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
