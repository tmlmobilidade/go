/* * */

import { type FastifyReply, type FastifyRequest, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { type AggregationPipeline } from '@tmlmobilidade/go-clients-mongo';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type PostersPlansListItem } from '@tmlmobilidade/go-operation-pckg-types';
import { getPlanTemporalStatus } from '@tmlmobilidade/go-operation-pckg-utils';
import { filterPermissionResourceValues } from '@tmlmobilidade/go-types-permissions';

/**
 * Retrieves all plans.
 * @param request Fastify request
 * @param reply Fastify reply
 */
export async function listPostersPlansHandler(request: FastifyRequest<{ Body: undefined }>, reply: FastifyReply<PostersPlansListItem[]>) {
	//

	//
	// Get all distinct agency IDs from the database

	const distinctAgencyIds = await goDb.operation.plans.distinct('agency_id');

	//
	// Apply permission filters to the request body

	const allowedAgencyIds = filterPermissionResourceValues<string>({
		action: 'read',
		permissions: request.permissions,
		resourceKey: 'agency_ids',
		scope: 'plans',
		values: distinctAgencyIds,
	});

	//
	// Build aggregation pipeline

	const pipeline: AggregationPipeline<PostersPlansListItem> = [
		{
			$match: {
				...{ agency_id: { $in: allowedAgencyIds ?? [] } },
			},
		},
		{ $sort: { active_from: -1 } },
	];

	const aggregationResult = await goDb.operation.plans.aggregate(pipeline);

	//
	// Check overlaps before filtering so hidden plans still trigger the warning.
	// Validity dates are inclusive, including plans sharing a boundary date.

	const resultsWithTemporalStatus = aggregationResult.map((result: PostersPlansListItem) => {
		//

		//
		// Calculate overlaps

		const hasOverlap = aggregationResult.some((other) => {
			// Skip plans with the same id or from different agency
			if (other._id === result._id || other.agency_id !== result.agency_id) return false;
			// Check if the other plan has overlapping dates
			return other.active_from <= result.active_until && other.active_until >= result.active_from;
		});

		return {
			...result,
			has_overlapping_plans: hasOverlap,
			temporal_status: getPlanTemporalStatus(result.active_from, result.active_until),
		};
	});

	//
	// Send the response

	return sendSuccessApiResponse(reply, resultsWithTemporalStatus);
}
