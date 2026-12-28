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
export async function step3(context: ExtractionTaskContext, extraction: OperationPostersV1Extraction, step1ZipPath: string): Promise<string> {
	//

	//
	// Request the Hitouch API and send the GTFS file.
	// Keep a loop to periodically check the status of the request and handle retries if necessary.

	//
	// Once complete, download the processed GTFS file from the Hitouch API and save it to storage

	//
}
