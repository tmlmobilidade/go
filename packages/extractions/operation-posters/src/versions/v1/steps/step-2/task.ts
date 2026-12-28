/* * */

import { type OperationPostersV1Extraction, OperationPostersV1ExtractionPropertiesSchema } from '@tmlmobilidade/go-types-extractions';
import { type GtfsStrictV30SQLTables, importGtfsToDatabase } from '@tmlmobilidade/go-utils-import-gtfs';

import { type OperationPostersV1Context } from '../context/type.js';

/**
 * This function retrieves the requested plans from database and storage
 * and imports them, and merges them into a single GTFS file.
 * @param context The extraction task context containing metadata and output path information.
 * @param extraction The operation posters extraction object containing the extraction ID and properties.
 */
export async function step2(extraction: OperationPostersV1Extraction, stepsContext: OperationPostersV1Context): Promise<string> {
	//

	//
	// Parse the extraction properties

	const properties = OperationPostersV1ExtractionPropertiesSchema.parse(extraction.properties);

	//
	// Get unique dates from the extraction properties

	const exampleDates = Object.values(properties.template_dates).filter(date => date !== null);

	//
	// Import each plan to SQLite and export them as a single GTFS file

	const gtfsSqlTables = await importGtfsToDatabase<GtfsStrictV30SQLTables>({
		source: {
			path: stepsContext.step_1.output_zip_path,
		},
		time_range: {
			discrete_dates: exampleDates,
		},
	});

	//
	// Write the contents to a file and transform them into the Hitouch GTFS format

	// ......

	//
	// Zip the contents of the working directory into a single GTFS zip file

	return '';

	//
}
