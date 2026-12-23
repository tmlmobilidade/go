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
 * Schools endpoints, registered under the '/schools' prefix.
 * Every route is protected by the authorization middleware, which rejects the request
 * before the handler runs if the user does not have the required action on the 'schools' scope:
 * - 'read' to list and view schools;
 * - 'edit_coordinates' to move a school and its main entrance on the map.
 * Schools have no permission resources, so these actions apply to every school.
 */
server.register(
	(instance, opts, next) => {
		//

		// List the schools matching the filters in the body.
		// It is a POST so the filters can be sent as a JSON body.
		instance.post(
			'/list',
			{ preHandler: authorizationMiddleware(PermissionCatalog.all.schools.scope, [PermissionCatalog.all.schools.actions.read]) },
			listSchoolsHandler,
		);

		// Get a single school by ID, with all of its fields
		instance.get(
			'/get/:id',
			{ preHandler: authorizationMiddleware(PermissionCatalog.all.schools.scope, [PermissionCatalog.all.schools.actions.read]) },
			getSchoolHandler,
		);

		// Update the coordinates of a school and of its main entrance by ID.
		// The school location (administrative divisions) is resolved again from the new coordinates.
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
