/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { storageProvider } from '@tmlmobilidade/go-providers-storage';
import { type OperationPostersV1Extraction, OperationPostersV1ExtractionPropertiesSchema } from '@tmlmobilidade/go-types-extractions';
import { type GtfsStrictV30SQLTables, importGtfsToDatabase } from '@tmlmobilidade/go-utils-import-gtfs';
import { zipDirectory } from '@tmlmobilidade/go-utils-zip';

import { type OperationPostersV1Context } from '../context/type.js';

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
	// Import each plan to SQLite and export them as a single GTFS file

	for (const planId of properties.plan_ids) {
		//

		const foundPlan = await goDb.operation.plans.findById(planId);

		if (!foundPlan?.attachments.operation_gtfs_normalized) {
			throw new Error(`Operation GTFS normalized attachment not found for plan ID: ${planId}`);
		}

		const operationFileUrl = await storageProvider.getSignedUrl({
			fileId: foundPlan?.attachments.operation_gtfs_normalized,
		});

		const gtfsSqlTables = await importGtfsToDatabase<GtfsStrictV30SQLTables>({
			source: {
				url: operationFileUrl,
			},
			time_range: {
				date_range: {
					end: foundPlan.active_until,
					start: foundPlan.active_from,
				},
			},
		});

		//
		// Write each file

		// await stepsContext.writers.calendar_dates.write(gtfsSqlTables.calendar_dates);
		// await stepsContext.writers.feed_info.write(gtfsSqlTables.feed_info);
		// await stepsContext.writers.plans.write(gtfsSqlTables.plans);
		// await stepsContext.writers.routes.write(gtfsSqlTables.routes);
		// await stepsContext.writers.shapes.write(gtfsSqlTables.shapes);
		// await stepsContext.writers.stop_times.write(gtfsSqlTables.stop_times);
		// await stepsContext.writers.stops.write(gtfsSqlTables.stops);
		// await stepsContext.writers.trips.write(gtfsSqlTables.trips);

		//
	}

	//
	// Zip the contents of the working directory into a single GTFS zip file

	const gtfsZipPath = `${stepsContext.step_1.workdir.path}/gtfs.zip`;

	await zipDirectory(stepsContext.step_1.workdir.path, gtfsZipPath);

	return gtfsZipPath;

	//
}
