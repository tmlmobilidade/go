/* * */

import { authorizationMiddleware, FastifyService } from '@tmlmobilidade/go-clients-fastify';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';

import { getSchoolHandler } from './handlers/get-school.js';
import { listSchoolsHandler } from './handlers/list-schools.js';
import { updateSchoolCoordinatesHandler } from './handlers/update-school-coordinates.js';

/* * */

const NAMESPACE = '/schools';

/* * */

const server = FastifyService.getInstance().server;

/**
 * Schools endpoints. Schools can be listed and viewed with the 'read' action
 * on the 'schools' scope, and their coordinates updated with the 'edit_coordinates' action.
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

		// Update the coordinates of a school by ID
		instance.put(
			'/update-coordinates/:id',
			{ preHandler: authorizationMiddleware(PermissionCatalog.all.schools.scope, [PermissionCatalog.all.schools.actions.edit_coordinates]) },
			updateSchoolCoordinatesHandler,
		);

		next();

		//
	},
	{ prefix: NAMESPACE },
);
