/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { type Filter } from '@tmlmobilidade/go-clients-mongo';
import { type SchoolsListFilters, SchoolsListFiltersSchema, type SchoolsListItem, SchoolsListItemSchema } from '@tmlmobilidade/go-infrastructure-pckg-types';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type School } from '@tmlmobilidade/go-types-infrastructure';

/**
 * Returns the Schools matching the given filters.
 * The route middleware already ensures the user can read schools.
 * Only the fields needed by the list view are returned (see SchoolsListItemSchema).
 * The free-text search is applied on the client, so it is not part of these filters.
 * Responds with 400 if the filters are invalid, or 200 with the matching schools (possibly empty).
 * @param request The request object containing the filters in the body
 * @param reply The reply object
 */
export async function listSchoolsHandler(request: FastifyRequest<{ Body: SchoolsListFilters }>, reply: FastifyReply<SchoolsListItem[]>) {
	//

	//
	// Validate the filters.
	// An empty body is valid and means "no filters", as every filter is optional.

	const validatedFilters = SchoolsListFiltersSchema.safeParse(request.body ?? {});

	if (!validatedFilters.success) {
		return sendErrorApiResponse(reply, {
			error: validatedFilters.error,
			status_code: '400',
		});
	}

	const filters = validatedFilters.data;

	//
	// Build the query.
	// A filter that was sent is always applied, so an empty list matches no school (as in the stops list).
	// A filter that was omitted is not applied, which lets the filter options be built from every school.

	const query: Filter<School> = {
		// The location filter matches the secondary administrative division (the municipality in Portugal).
		// The frontend sends OSM ids as strings, but they are stored as numbers in the location.
		...(filters.location_secondary_ids && { 'location.secondary.osm_id': { $in: filters.location_secondary_ids.map(Number) } }),
		// The grouping filter matches the school grouping name exactly.
		...(filters.groupings && { grouping: { $in: filters.groupings } }),
		// Each cycle is a boolean field on the school, so a school matches if it offers any of the selected cycles.
		// Mongo rejects an empty $or, so selecting no cycle is expressed as an $in that matches nothing.
		...(filters.cycles && (filters.cycles.length ? { $or: filters.cycles.map(cycle => ({ [cycle]: true })) } : { _id: { $in: [] } })),
	};

	//
	// Fetch the schools, projecting only the list item fields.
	// The projection is built from SchoolsListItemSchema, so adding a field to the list item
	// is enough to have it returned here. Schools are sorted by name for a stable list order.

	const foundSchools = await goDb.infrastructure.schools.findMany(query, {
		projection: Object.fromEntries(Object.keys(SchoolsListItemSchema.shape).map(key => [key, 1])),
		sort: { name: 1 },
	});

	//
	// Parse and return the result.
	// Parsing fails loudly if any stored school does not match the list item schema.

	return sendSuccessApiResponse(reply, SchoolsListItemSchema.array().parse(foundSchools));
}
