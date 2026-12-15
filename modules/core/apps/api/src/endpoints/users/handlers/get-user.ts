/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { type UsersDetailItemResponse, UsersDetailItemResponseSchema } from '@tmlmobilidade/go-core-pckg-types';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';

/**
 * Retrieve a user by their unique identifier.
 * @param request The request object.
 * @param reply The reply object.
 */
export async function getUserHandler(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply<UsersDetailItemResponse>) {
	//

	//
	// Get the user data

	const foundUser = await goDb.core.users.findById(request.params.id);

	if (!foundUser) {
		return sendErrorApiResponse(reply, {
			error: `User with ID ${request.params.id} not found`,
			status_code: '404',
		});
	}

	const validatedUser = UsersDetailItemResponseSchema.parse(foundUser);

	return sendSuccessApiResponse(reply, validatedUser);
}
