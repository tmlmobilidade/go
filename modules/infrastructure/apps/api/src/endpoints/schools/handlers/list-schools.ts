/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { type Filter } from '@tmlmobilidade/go-clients-mongo';
import { type SchoolsListFilters, SchoolsListFiltersSchema, type SchoolsListItem, SchoolsListItemSchema } from '@tmlmobilidade/go-infrastructure-pckg-types';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type School } from '@tmlmobilidade/go-types-infrastructure';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';

/**
 * Returns the Schools matching the given filters, narrowed by the user permissions.
 * Only the fields needed by the list view are returned (see SchoolsListItemSchema).
 * The free-text search is applied on the client, so it is not part of these filters.
 * Responds with 401 if the user cannot read schools of any agency,
 * 400 if the filters are invalid, or 200 with the matching schools (possibly empty).
 * @param request The request object containing the filters in the body
 * @param reply The reply object
 */
export async function listSchoolsHandler(request: FastifyRequest<{ Body: SchoolsListFilters }>, reply: FastifyReply<SchoolsListItem[]>) {
	//

	//
	// Get the agencies the user is allowed to read.
	// The route middleware already ensures the user has the 'read' action,
	// but the permission may be restricted to a subset of agencies.

	const agencyAccess = PermissionCatalog.getPermissionResourceAccess<string>({
		checks: [{ action: PermissionCatalog.all.schools.actions.read, scope: PermissionCatalog.all.schools.scope }],
		permissions: request.permissions,
		resource_key: 'agency_ids',
	});

	if (!agencyAccess.allowAll && !agencyAccess.values.length) {
		return sendErrorApiResponse(reply, {
			error: 'User does not have permission to read schools',
			status_code: '401',
		});
	}

	//
	// Validate the filters.
	// An empty body is valid and means "no filters", as every filter defaults to an empty list.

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
	// Each filter is only applied when it has values, so an empty filter matches every school.
	// Deleted schools are never listed.

	const query: Filter<School> = {
		is_deleted: false,
		// Restrict to the allowed agencies, unless the user can read all of them
		...(agencyAccess.allowAll ? {} : { agency_id: { $in: agencyAccess.values } }),
		...(filters.municipality_ids.length ? { municipality_id: { $in: filters.municipality_ids } } : {}),
		...(filters.groupings.length ? { grouping: { $in: filters.groupings } } : {}),
		// Each cycle is a boolean field on the school, so a school matches if it offers any of the selected cycles
		...(filters.cycles.length ? { $or: filters.cycles.map(cycle => ({ [cycle]: true })) } : {}),
	};

	//
	// Fetch the schools, projecting only the list item fields

	const foundSchools = await goDb.infrastructure.schools.findMany(query, {
		projection: Object.fromEntries(Object.keys(SchoolsListItemSchema.shape).map(key => [key, 1])),
		sort: { name: 1 },
	});

	//
	// Parse and return the result

	return sendSuccessApiResponse(reply, SchoolsListItemSchema.array().parse(foundSchools));
}
