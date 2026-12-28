/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { storageProvider } from '@tmlmobilidade/go-providers-storage';
import { type ExtractionTaskContext, type OperationPostersV1Extraction, OperationPostersV1ExtractionPropertiesSchema } from '@tmlmobilidade/go-types-extractions';
import { type GtfsStrictV30SQLTables, importGtfsToDatabase } from '@tmlmobilidade/go-utils-import-gtfs';
import { zipDirectory } from '@tmlmobilidade/go-utils-zip';

/**
 * This function retrieves the requested plans from database and storage
 * and imports them, and merges them into a single GTFS file.
 * @param context The extraction task context containing metadata and output path information.
 * @param extraction The operation posters extraction object containing the extraction ID and properties.
 */
export async function step2(context: ExtractionTaskContext, extraction: OperationPostersV1Extraction, step1ZipPath: string): Promise<string> {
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
			path: step1ZipPath,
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
