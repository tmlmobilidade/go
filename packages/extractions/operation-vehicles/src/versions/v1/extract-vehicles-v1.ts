/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { authProvider } from '@tmlmobilidade/go-providers-auth';
import { type ExtractionTaskContext, type ExtractionTaskResult, type OperationVehiclesV1Extraction, OperationVehiclesV1ExtractionPropertiesSchema } from '@tmlmobilidade/go-types-extractions';
import { type Vehicle } from '@tmlmobilidade/go-types-operation';
import { filterPermissionResourceValues, hasPermission, PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { stringify } from 'csv-stringify';
import { createWriteStream } from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';

/* * */

const columns = [
	'vehicle_code',
	'vehicle_id',
	'agency_id',
	'vehicle_type',
	'make',
	'model',
	'registration_date',
	'propulsion',
	'emission',
	'total_capacity',
	'bicycles_capacity',
	'car_capacity',
	'wheelchair_accessible',
] satisfies ('agency_id' | 'vehicle_code' | 'vehicle_id' | keyof Vehicle)[];

/**
 * Writes one CSV row per selected vehicle, flag and permitted agency assignment.
 * @param context The worker output directory and attachment name.
 * @param extraction The vehicle list selection to export.
 */
export async function operationVehiclesV1Extraction(context: ExtractionTaskContext, extraction: OperationVehiclesV1Extraction): Promise<ExtractionTaskResult> {
	//

	//
	// Validate the saved selection and recheck the requester's agency access.

	const properties = OperationVehiclesV1ExtractionPropertiesSchema.parse(extraction.properties);
	const permissions = await authProvider.getPermissionsFromUserId(extraction.created_by);
	const readVehicles = { action: PermissionCatalog.all.vehicles.actions.read, scope: PermissionCatalog.all.vehicles.scope };
	if (!hasPermission(permissions, readVehicles)) throw new Error('User does not have permission to read vehicles');

	const agencyIds = filterPermissionResourceValues<string>({
		...readVehicles,
		permissions,
		resourceKey: 'agency_ids',
		values: properties.agency_ids,
	});

	//
	// Vehicle flags store GO agency IDs. The vehicle file uses agency codes.

	const agencies = await goDb.core.agencies.findMany({ _id: { $in: agencyIds } }, { projection: { _id: 1, code: 1 } });
	const agencyCodes = new Map(agencies.map(agency => [agency._id, agency.code]));

	const collection = await goDb.operation.vehicles.getCollection();
	const vehicles = collection.find({
		'_id': { $in: properties.vehicle_codes },
		'flags.agency_ids': { $in: agencyIds },
	}, { sort: { _id: 1 } });

	//
	// Each vehicle can also carry flags for agencies outside the selection.

	await pipeline(
		vehicles,
		async function* (source) {
			for await (const vehicle of source) {
				for (const flag of vehicle.flags) {
					for (const agencyId of flag.agency_ids) {
						const code = agencyCodes.get(agencyId);
						if (code === undefined) continue;
						yield { ...vehicle, agency_id: code, vehicle_code: vehicle._id, vehicle_id: flag.vehicle_id };
					}
				}
			}
		},
		stringify({ columns, header: true }),
		createWriteStream(path.join(context.output_path, `operation-vehicles-v1-${extraction._id}.csv`)),
	);
}
