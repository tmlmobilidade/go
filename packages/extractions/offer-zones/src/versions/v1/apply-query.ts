/* * */

import { authProvider } from '@tmlmobilidade/go-providers-auth';
import { type OfferZonesV1Extraction, OfferZonesV1ExtractionPropertiesSchema } from '@tmlmobilidade/go-types-extractions';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';

import { buildZonesExtractionPipeline } from './query.js';

/**
 * Builds the permitted query for a v1 zones extraction.
 * @param extraction The extraction to build the query for.
 * @returns The aggregation pipeline restricted to the user's agency access.
 */
export async function buildZonesExtractionQuery(extraction: OfferZonesV1Extraction) {
	//

	//
	// Validate properties and permissions

	const validatedProperties = OfferZonesV1ExtractionPropertiesSchema.parse(extraction.properties);

	// Use the creator's current permissions, not the ones they had when the extraction was requested.
	const userPermissions = await authProvider.getPermissionsFromUserId(extraction.created_by);

	// Zones are readable with access to lines (read or update) or to the Zones page,
	// matching the checks used by the Zones API. Packages cannot import from apps,
	// so the checks are repeated here.
	const agencyAccess = PermissionCatalog.getPermissionResourceAccess({
		checks: [
			{ action: PermissionCatalog.all.lines.actions.read, scope: PermissionCatalog.all.lines.scope },
			{ action: PermissionCatalog.all.lines.actions.update, scope: PermissionCatalog.all.lines.scope },
			{ action: PermissionCatalog.all.zones.actions.nav, scope: PermissionCatalog.all.zones.scope },
		],
		permissions: userPermissions,
		resource_key: 'agency_ids',
	});

	if (!agencyAccess.allowAll && !agencyAccess.values.length) throw new Error('User does not have permission to read zones');

	//
	// Restrict the selected operators to the permitted values
	//
	// Empty permission intersections must remain empty: the pipeline uses $in: []
	// to match no zones instead of widening the extraction.

	if (!agencyAccess.allowAll) {
		validatedProperties.agency_ids = validatedProperties.agency_ids.filter(id => agencyAccess.values.includes(id));
	}

	//
	// Prepare the aggregation pipeline

	return buildZonesExtractionPipeline(validatedProperties);
}
