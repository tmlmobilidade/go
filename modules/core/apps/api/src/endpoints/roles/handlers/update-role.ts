/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type Role, type UpdateRoleDto } from '@tmlmobilidade/go-types-core';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';

/**
 * Update a role in the database.
 * @param request The request object
 * @param reply The reply object
 */
export async function updateRoleHandler(request: FastifyRequest<{ Body: UpdateRoleDto, Params: { id: string } }>, reply: FastifyReply<Role>) {
	//

	//
	// Sanitize the permissions provided in the request body

	if (!request.body.permissions) {
		return sendErrorApiResponse(reply, {
			error: 'Permissions are required',
			status_code: '400',
		});
	}

	const sanitizedPermissions = PermissionCatalog.sanitize(request.body.permissions);

	//
	// Update the role in the database with the sanitized permissions and the user who performed the update

	const updatedRole = await goDb.core.roles.updateOne({ _id: request.params.id }, {
		...request.body,
		permissions: sanitizedPermissions,
		updated_by: request.me._id,
	});

	if (!updatedRole) {
		return sendErrorApiResponse(reply, {
			error: 'Role not found',
			status_code: '404',
		});
	}

	return sendSuccessApiResponse(reply, updatedRole);
}
