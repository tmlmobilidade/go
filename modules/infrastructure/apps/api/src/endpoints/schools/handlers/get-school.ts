/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type School, SchoolSchema } from '@tmlmobilidade/go-types-infrastructure';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';

/**
 * Returns a School by ID.
 * @param request The request object containing the school ID in the params
 * @param reply The reply object
 */
export async function getSchoolHandler(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply<School>) {
	//

	//
	// Get the school from the database

	const foundSchool = await goDb.infrastructure.schools.findOne({ _id: request.params.id, is_deleted: false });

	if (!foundSchool) {
		return sendErrorApiResponse(reply, {
			error: `Can not find school with ID ${request.params.id}`,
			status_code: '404',
		});
	}

	//
	// Check if the user has permission to read this school

	const hasPermission = PermissionCatalog.hasPermissionResource({
		action: PermissionCatalog.all.schools.actions.read,
		permissions: request.permissions,
		resource_key: 'agency_ids',
		scope: PermissionCatalog.all.schools.scope,
		value: [foundSchool.agency_id],
	});

	if (!hasPermission) {
		return sendErrorApiResponse(reply, {
			error: 'User does not have permission to read this school',
			status_code: '401',
		});
	}

	return sendSuccessApiResponse(reply, SchoolSchema.parse(foundSchool));
}
