/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type School, SchoolSchema } from '@tmlmobilidade/go-types-infrastructure';

/**
 * Returns a School by ID, with all of its fields.
 * The route middleware already ensures the user can read schools.
 * Responds with 404 if the school does not exist or was deleted,
 * or 200 with the school.
 * @param request The request object containing the school ID in the params
 * @param reply The reply object
 */
export async function getSchoolHandler(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply<School>) {
	//

	//
	// Get the school from the database.
	// Deleted schools are treated as not found, consistent with the list.

	const foundSchool = await goDb.infrastructure.schools.findOne({ _id: request.params.id, is_deleted: false });

	if (!foundSchool) {
		return sendErrorApiResponse(reply, {
			error: `Can not find school with ID ${request.params.id}`,
			status_code: '404',
		});
	}

	//
	// Parse and return the result

	return sendSuccessApiResponse(reply, SchoolSchema.parse(foundSchool));
}
