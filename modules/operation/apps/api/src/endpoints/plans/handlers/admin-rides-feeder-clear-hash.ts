/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type Plan } from '@tmlmobilidade/go-types-operation';
import { hasPermissionResource } from '@tmlmobilidade/go-types-permissions';

/**
 * Resets the saved processing hashes for a plan by ID.
 * @param request Fastify request containing plan ID in params
 * @param reply Fastify reply
 */
export async function adminRidesFeederClearHashHandler(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply<Plan>) {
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
	// Check permissions and lock status

	const hasPermissionAdmin = hasPermissionResource(request.permissions, {
		requiredPermission: {
			action: 'admin',
			scope: 'plans',
		},
		requiredValue: planData.agency_id,
		resourceKey: 'agency_ids',
	});

	if (!hasPermissionAdmin) {
		return sendErrorApiResponse(reply, {
			error: 'You are not authorized to admin this plan.',
			status_code: '403',
		});
	}

	if (planData.is_locked) {
		return sendErrorApiResponse(reply, {
			error: 'Cannot admin for a locked plan.',
			status_code: '409',
		});
	}

	//
	// Clear the saved processing hashes without changing any other plan data

	const plansCollection = await goDb.operation.plans.getCollection();

	const updateResult = await plansCollection.updateOne(
		{ _id: request.params.id, is_locked: { $ne: true } },
		{
			$set: {
				'apps.organizer.last_hash': null,
				'apps.rides_feeder.last_hash': null,
			},
		},
	);

	if (!updateResult.matchedCount) {
		const latestPlan = await goDb.operation.plans.findById(request.params.id);

		return sendErrorApiResponse(reply, {
			error: latestPlan ? 'Cannot reset processing checkpoints for a locked plan.' : `Plan with ID ${request.params.id} not found`,
			status_code: latestPlan ? '409' : '404',
		});
	}

	const updatedPlan = await goDb.operation.plans.findById(request.params.id);

	//
	// Return the success response

	return sendSuccessApiResponse(reply, updatedPlan);
}
