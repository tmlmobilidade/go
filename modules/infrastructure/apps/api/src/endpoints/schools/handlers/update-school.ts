/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { type SchoolsUpdateRequest, SchoolsUpdateRequestSchema } from '@tmlmobilidade/go-infrastructure-pckg-types';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type School, SchoolSchema } from '@tmlmobilidade/go-types-infrastructure';

/**
 * Updates the editable fields of a School.
 * @param request The request object
 * @param request.params.id The ID of the school
 * @param request.body The new values of the editable fields
 * @param reply The reply object
 * @returns The updated school, 400 if the body is invalid or 404 if the school does not exist
 */
export async function updateSchoolHandler(request: FastifyRequest<{ Body: SchoolsUpdateRequest, Params: { id: string } }>, reply: FastifyReply<School>) {
	//

	//
	// Validate the request body

	const validatedRequest = SchoolsUpdateRequestSchema.safeParse(request.body);

	if (!validatedRequest.success) {
		return sendErrorApiResponse(reply, {
			error: validatedRequest.error,
			status_code: '400',
		});
	}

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
	// Update the school and return the updated school

	const updatedSchool = await goDb.infrastructure.schools.updateById(request.params.id, validatedRequest.data);

	return sendSuccessApiResponse(reply, SchoolSchema.parse(updatedSchool));
}
