/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type PlanStop } from '@tmlmobilidade/go-operation-pckg-types';
import { storageProvider } from '@tmlmobilidade/go-providers-storage';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { Files } from '@tmlmobilidade/go-utils-files';
import { readRemoteZipTextFile } from '@tmlmobilidade/go-utils-zip';

/**
 * List stops from the same normalized GTFS used for poster exports.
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
	// Fetch the attachment associated with the plan

	if (!planData.attachments.operation_gtfs_normalized) {
		return sendErrorApiResponse(reply, {
			error: 'Operation GTFS normalized attachment not found',
			status_code: '404',
		});
	}

	const foundAttachmentData = await storageProvider.findById(planData.attachments.operation_gtfs_normalized);

	if (!foundAttachmentData?.url) {
		return sendErrorApiResponse(reply, {
			error: 'Plan operation GTFS normalized attachment not found',
			status_code: '404',
		});
	}

	const csv = await readRemoteZipTextFile(foundAttachmentData.url, foundAttachmentData.size, 'stops.txt');
	const rows = await Files.parseCsv<PlanStop>(csv, { delimiter: ',' });
	const stops = rows.filter(row => row.stop_id).map(row => ({ stop_id: row.stop_id, stop_name: row.stop_name }));
	return sendSuccessApiResponse(reply, stops);

	//
}
