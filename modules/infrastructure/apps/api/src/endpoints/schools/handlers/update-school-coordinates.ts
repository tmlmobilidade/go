/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { type SchoolsUpdateCoordinatesRequest, SchoolsUpdateCoordinatesRequestSchema } from '@tmlmobilidade/go-infrastructure-pckg-types';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { locationsProvider } from '@tmlmobilidade/go-providers-locations';
import { type School, SchoolSchema } from '@tmlmobilidade/go-types-infrastructure';
import { type Location } from '@tmlmobilidade/go-types-locations';

/**
 * Updates the coordinates of a School and of its main entrance by ID,
 * and resolves the school location (administrative divisions) from its new coordinates.
 * The route middleware already ensures the user can edit school coordinates.
 * Responds with 400 if the body is invalid or no location covers the coordinates,
 * 404 if the school does not exist, or 200 with the updated school.
 * @param request The request object containing the school ID in the params and the coordinates in the body
 * @param reply The reply object
 */
export async function updateSchoolCoordinatesHandler(request: FastifyRequest<{ Body: SchoolsUpdateCoordinatesRequest, Params: { id: string } }>, reply: FastifyReply<School>) {
	//

	//
	// Validate the request body.
	// The school coordinates are required; the entrance coordinates may be null,
	// which means the school has no main entrance set (or it is being cleared).

	const validatedRequest = SchoolsUpdateCoordinatesRequestSchema.safeParse(request.body);

	if (!validatedRequest.success) {
		return sendErrorApiResponse(reply, {
			error: validatedRequest.error,
			status_code: '400',
		});
	}

	//
	// Get the school from the database, to return a 404 before doing any other work

	const foundSchool = await goDb.infrastructure.schools.findById(request.params.id);

	if (!foundSchool) {
		return sendErrorApiResponse(reply, {
			error: `Can not find school with ID ${request.params.id}`,
			status_code: '404',
		});
	}

	//
	// Find the location for the new school coordinates.
	// The location always comes from the school point, never from the entrance,
	// and is resolved on every update so it can never be out of date with the coordinates.
	// Coordinates outside the area covered by the locations database are rejected.

	let foundLocation: Location;

	try {
		foundLocation = await locationsProvider.findLocationByGeo(validatedRequest.data.latitude, validatedRequest.data.longitude);
	} catch (error) {
		return sendErrorApiResponse(reply, {
			error: error instanceof Error ? error.message : 'No location found for the given coordinates.',
			status_code: '400',
		});
	}

	//
	// Update the school coordinates and location and return the updated school.
	// All fields are written together so the coordinates and the location never disagree.
	// updateById refuses to change a locked school.

	const updatedSchool = await goDb.infrastructure.schools.updateById(request.params.id, {
		entrance_latitude: validatedRequest.data.entrance_latitude,
		entrance_longitude: validatedRequest.data.entrance_longitude,
		latitude: validatedRequest.data.latitude,
		location: foundLocation,
		longitude: validatedRequest.data.longitude,
	});

	return sendSuccessApiResponse(reply, SchoolSchema.parse(updatedSchool));
}
