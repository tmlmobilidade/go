/* * */

import { authorizationMiddleware, FastifyService } from '@tmlmobilidade/go-clients-fastify';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';

import { getSchoolHandler } from './handlers/get-school.js';
import { listSchoolsHandler } from './handlers/list-schools.js';
import { updateSchoolCoordinatesHandler } from './handlers/update-school-coordinates.js';
import { updateSchoolHandler } from './handlers/update-school.js';

/* * */

const NAMESPACE = '/schools';

/* * */

const server = FastifyService.getInstance().server;

/**
 * Schools endpoints. Listing and viewing require 'read', updating requires 'update' and updating coordinates requires 'edit_coordinates'.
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

		// Update the editable fields of a school by ID
		instance.put(
			'/update/:id',
			{ preHandler: authorizationMiddleware(PermissionCatalog.all.schools.scope, [PermissionCatalog.all.schools.actions.update]) },
			updateSchoolHandler,
		);

		// Update the coordinates of a school and of its main entrance by ID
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
