/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { type SchoolsUpdateCoordinatesRequest, SchoolsUpdateCoordinatesRequestSchema } from '@tmlmobilidade/go-infrastructure-pckg-types';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { locationsProvider } from '@tmlmobilidade/go-providers-locations';
import { type School, SchoolSchema } from '@tmlmobilidade/go-types-infrastructure';
import { type Location } from '@tmlmobilidade/go-types-locations';

/**
 * Updates the coordinates of a School and of its main entrance,
 * and resolves the school location from the new school coordinates.
 * @param request The request object
 * @param request.params.id The ID of the school
 * @param request.body The new school and main entrance coordinates
 * @param reply The reply object
 * @returns The updated school, 400 if the body is invalid or no location is found, or 404 if the school does not exist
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
	// Find the location for the new school coordinates (never the entrance)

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
	// Update the school coordinates and location and return the updated school

	const updatedSchool = await goDb.infrastructure.schools.updateById(request.params.id, {
		entrance_latitude: validatedRequest.data.entrance_latitude,
		entrance_longitude: validatedRequest.data.entrance_longitude,
		latitude: validatedRequest.data.latitude,
		location: foundLocation,
		longitude: validatedRequest.data.longitude,
	});

	return sendSuccessApiResponse(reply, SchoolSchema.parse(updatedSchool));
}
