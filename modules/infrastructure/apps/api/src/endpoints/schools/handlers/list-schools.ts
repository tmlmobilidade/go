/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { type Filter } from '@tmlmobilidade/go-clients-mongo';
import { type SchoolsListFilters, SchoolsListFiltersSchema, type SchoolsListItem, SchoolsListItemSchema } from '@tmlmobilidade/go-infrastructure-pckg-types';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type School } from '@tmlmobilidade/go-types-operation';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';

/**
 * Returns the Schools matching the given filters, narrowed by the user permissions.
 * @param request The request object containing the filters in the body
 * @param reply The reply object
 */
export async function listSchoolsHandler(request: FastifyRequest<{ Body: SchoolsListFilters }>, reply: FastifyReply<SchoolsListItem[]>) {
	//

	//
	// Get the agencies the user is allowed to read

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
	// Validate the filters

	const validatedFilters = SchoolsListFiltersSchema.safeParse(request.body ?? {});

	if (!validatedFilters.success) {
		return sendErrorApiResponse(reply, {
			error: validatedFilters.error,
			status_code: '400',
		});
	}

	const filters = validatedFilters.data;

	//
	// Build the query. The search text is escaped so it is matched literally.

	const query: Filter<School> = {
		is_deleted: false,
		...(agencyAccess.allowAll ? {} : { agency_id: { $in: agencyAccess.values } }),
		...(filters.search ? { name: { $options: 'i', $regex: filters.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') } } : {}),
		...(filters.municipality_ids.length ? { municipality_id: { $in: filters.municipality_ids } } : {}),
		...(filters.groupings.length ? { grouping: { $in: filters.groupings } } : {}),
		...(filters.cycles.length ? { $or: filters.cycles.map(cycle => ({ [cycle]: true })) } : {}),
	};

	const foundSchools = await goDb.operation.schools.findMany(query, {
		projection: Object.fromEntries(Object.keys(SchoolsListItemSchema.shape).map(key => [key, 1])),
		sort: { name: 1 },
	});

	return sendSuccessApiResponse(reply, SchoolsListItemSchema.array().parse(foundSchools));
}
