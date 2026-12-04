/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type PlanStop } from '@tmlmobilidade/go-operation-pckg-types';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';

/**
 * List Infrastructure stops for the plan's agency using their canonical IDs.
 * @param request Fastify request containing plan ID in params
 * @param reply Fastify reply
 */
export async function listPlanStopsHandler(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply<PlanStop[]>) {
	//

	//
	// Get the Plan from the database

	const planData = await goDb.operation.plans.findById(request.params.id);

	if (!planData) {
		return sendErrorApiResponse(reply, {
			error: `Plan with ID ${request.params.id} not found`,
			status_code: '404',
		});
	}

	//
	// Check if the user has permission to read the Plan

	const hasPermissionReadPlan = PermissionCatalog.hasPermissionResource({
		action: PermissionCatalog.all.plans.actions.read,
		permissions: request.permissions,
		resource_key: 'agency_ids',
		scope: PermissionCatalog.all.plans.scope,
		value: planData.agency_id,
	});

	if (!hasPermissionReadPlan) {
		return sendErrorApiResponse(reply, {
			error: 'You are not authorized to perform this action: read plan',
			status_code: '403',
		});
	}

	//
	// List the agency's stops for the picker

	const stops = await goDb.infrastructure.stops.findMany({
		'flags.agency_ids': planData.agency_id,
		'is_deleted': { $ne: true },
	}, { projection: { '_id': 1, 'flags.agency_ids': 1, 'flags.stop_id': 1, 'name': 1 } });

	return sendSuccessApiResponse(reply, stops.map(stop => ({
		flag_stop_ids: stop.flags.filter(flag => flag.agency_ids.includes(planData.agency_id)).map(flag => flag.stop_id),
		stop_id: stop._id,
		stop_name: stop.name,
	})));

	//
}
