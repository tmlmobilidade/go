/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { type SchoolsUpdateCoordinatesRequest, SchoolsUpdateCoordinatesRequestSchema } from '@tmlmobilidade/go-infrastructure-pckg-types';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type School, SchoolSchema } from '@tmlmobilidade/go-types-infrastructure';

/**
 * Updates the coordinates of a School and of its main entrance by ID.
 * The route middleware already ensures the user can update schools.
 * @param request The request object containing the school ID in the params and the coordinates in the body
 * @param reply The reply object
 */
export async function updateSchoolCoordinatesHandler(request: FastifyRequest<{ Body: SchoolsUpdateCoordinatesRequest, Params: { id: string } }>, reply: FastifyReply<School>) {
	//

	//
	// Validate the request body

	const validatedRequest = SchoolsUpdateCoordinatesRequestSchema.safeParse(request.body);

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
	// Update the school coordinates and return the updated school

	const updatedSchool = await goDb.infrastructure.schools.updateById(request.params.id, {
		entrance_latitude: validatedRequest.data.entrance_latitude,
		entrance_longitude: validatedRequest.data.entrance_longitude,
		latitude: validatedRequest.data.latitude,
		longitude: validatedRequest.data.longitude,
	});

	return sendSuccessApiResponse(reply, SchoolSchema.parse(updatedSchool));
}
