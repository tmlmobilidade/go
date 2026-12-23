/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type School, SchoolSchema } from '@tmlmobilidade/go-types-infrastructure';

/**
 * Returns a School by ID.
 * @param request The request object
 * @param request.params.id The ID of the school
 * @param reply The reply object
 * @returns The school, or 404 if it does not exist
 */
export async function getSchoolHandler(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply<School>) {
	//

	//
	// Get the school from the database

	const foundSchool = await goDb.infrastructure.schools.findById(request.params.id);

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
