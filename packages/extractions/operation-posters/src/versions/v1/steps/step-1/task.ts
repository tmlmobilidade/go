/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { storageProvider } from '@tmlmobilidade/go-providers-storage';
import { type OperationPostersV1Extraction, OperationPostersV1ExtractionPropertiesSchema } from '@tmlmobilidade/go-types-extractions';
import { type GtfsRoutes, GtfsStops } from '@tmlmobilidade/go-types-gtfs';
import { getQualifiedRouteId } from '@tmlmobilidade/go-utils-gtfs-export';
import { type GtfsStrictV30SQLTables, importGtfsToDatabase } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';
import { zipDirectory } from '@tmlmobilidade/go-utils-zip';

import { type GtfsHitouchRoutes } from '../../gtfs-types/routes/index.js';
import { type GtfsHitouchStops } from '../../gtfs-types/stops/index.js';
import { type OperationPostersV1Context } from '../context/type.js';
import { writeStep1CalendarDatesFile } from './writers/calendar-dates.js';
import { writeStep1RoutesFile } from './writers/routes.js';
import { writeStep1ShapesFile } from './writers/shapes.js';
import { writeStep1StopTimesFile } from './writers/stop-times.js';
import { writeStep1StopsFile } from './writers/stops.js';
import { writeStep1TripsFile } from './writers/trips.js';

/**
 * This function retrieves the requested plans from database and storage
 * and imports them, and merges them into a single GTFS file.
 * @param context The extraction task context containing metadata and output path information.
 * @param extraction The operation posters extraction object containing the extraction ID and properties.
 */
export async function step1(extraction: OperationPostersV1Extraction, stepsContext: OperationPostersV1Context): Promise<string> {
	//

	//
	// Parse the extraction properties

	const properties = OperationPostersV1ExtractionPropertiesSchema.parse(extraction.properties);

	//
	// Find the selected plans and validate them

	const foundPlans = await goDb.operation.plans.findMany({
		_id: { $in: properties.plan_ids },
	});

	if (!foundPlans.length) {
		throw new Error('No selected plans found for the selected plan IDs.');
	}

	//
	// Initiate global variables to keep track of global entities,
	// like Routes and Stops. These should be exported once after
	// all plans have been processed.

	const referencedRoutes: Map<string, GtfsHitouchRoutes> = new Map();
	const referencedStops: Map<string, GtfsHitouchStops> = new Map();

	//
	// Import each plan to SQLite and export them as a single GTFS file

	for (const planData of foundPlans) {
		//

		//
		// Skip if there is no operation GTFS normalized
		// attachment available for this plan

		if (!planData?.attachments.operation_gtfs_normalized) {
			throw new Error(`Operation GTFS normalized attachment not found for plan ID: ${planData._id}`);
		}

		//
		// Retrieve a signed URL for the operation GTFS normalized
		// attachment from the storage provider

		const operationFileUrl = await storageProvider.getSignedUrl({
			fileId: planData?.attachments.operation_gtfs_normalized,
		});

		//
		// Perform the import to SQLite database
		// using the validity dates of the current plan

		const importGtfsResult = await importGtfsToDatabase<GtfsStrictV30SQLTables>({
			source: {
				url: operationFileUrl,
			},
			time_range: {
				date_range: {
					end: planData.active_until,
					start: planData.active_from,
				},
			},
		});

		//
		// Write each file

		await writeStep1CalendarDatesFile(stepsContext, planData, importGtfsResult);
		await writeStep1ShapesFile(stepsContext, planData, importGtfsResult);
		await writeStep1StopTimesFile(stepsContext, planData, importGtfsResult);
		await writeStep1TripsFile(stepsContext, planData, importGtfsResult);

		Logger.info({ message: `Processed GTFS files for plan ${planData._id}.` });

		//
		// Routes and Stops behave a little differently,
		// as only one version of each will be exported.

		for await (const routeItem of importGtfsResult.routes.stream()) {
			const routeData: GtfsRoutes = routeItem;
			const publicRouteId = getQualifiedRouteId(planData.agency_id, routeData.route_id);
			if (!referencedRoutes.has(publicRouteId)) {
				referencedRoutes.set(publicRouteId, {
					...routeData,
					agency_id: planData.agency_id,
				});
			}
		}

		Logger.info({ message: `Added route references for plan ${planData._id}.` });

		for await (const stopItem of importGtfsResult.stops.stream()) {
			const stopData: GtfsStops = stopItem;
			if (!referencedStops.has(stopData.stop_id)) {
				referencedStops.set(stopData.stop_id, stopData);
			}
		}

		Logger.info({ message: `Added stop references for plan ${planData._id}.` });

		//
	}

	//
	// Write the referenced routes and stops to their respective GTFS files

	await writeStep1RoutesFile(stepsContext, Array.from(referencedRoutes.values()));
	await writeStep1StopsFile(stepsContext, Array.from(referencedStops.values()));

	//
	// Zip the contents of the working directory into a single GTFS zip file

	const gtfsZipPath = `${stepsContext.step_1.workdir.path}/gtfs.zip`;

	await zipDirectory(stepsContext.step_1.workdir.path, gtfsZipPath);

	return gtfsZipPath;

	//
}
