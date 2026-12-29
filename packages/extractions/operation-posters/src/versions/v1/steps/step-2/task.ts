/* * */

import { type OperationPostersV1Extraction, OperationPostersV1ExtractionPropertiesSchema } from '@tmlmobilidade/go-types-extractions';
import { type GtfsStrictV30SQLTables, importGtfsToDatabase } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger, Timer } from '@tmlmobilidade/go-utils-telemetry';
import { zipDirectory } from '@tmlmobilidade/go-utils-zip';
import fs from 'node:fs';

import { type OperationPostersV1Context } from '../context/type.js';
import { exportAgencyFile } from './writers/agency.js';
import { exportCalendarAssignmentAndDayTypesFile } from './writers/calendar_assignment_and_day_types.js';
import { exportCalendarDatesFile } from './writers/calendar_dates.js';
import { exportRoutesFile } from './writers/routes.js';
import { exportRoutesToCanvasExtFile } from './writers/routes_to_canvas_ext.js';
import { exportShapesFile } from './writers/shapes.js';
import { exportStopTimesFile } from './writers/stop-times.js';
import { exportStopsFile } from './writers/stops.js';
import { exportStopsToCanvasExtFile } from './writers/stops_to_canvas_ext.js';
import { exportTripsFile } from './writers/trips.js';

/**
 * This function retrieves the requested plans from database and storage
 * and imports them, and merges them into a single GTFS file.
 * @param stepsContext The extraction task stepsContext containing metadata and output path information.
 * @param extraction The operation posters extraction object containing the extraction ID and properties.
 */
export async function step2(extraction: OperationPostersV1Extraction, stepsContext: OperationPostersV1Context) {
	//

	//
	// Setup timers

	const exportTimer = new Timer();

	//
	// Parse the extraction properties

	const properties = OperationPostersV1ExtractionPropertiesSchema.parse(extraction.properties);

	//
	// Get unique dates from the extraction properties

	const exampleDates = Object.values(properties.template_dates).filter(date => date !== null);

	//
	// Import each plan to SQLite and export them as a single GTFS file

	console.log('Importing GTFS...', stepsContext.step_1.output_zip_path);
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

	Logger.info({ message: `Exporting to one HiTouch GTFS...` });

	//
	// Each exporter owns one output file; finish all writes before database cleanup.

	await Promise.allSettled([
		exportAgencyFile(stepsContext),
		exportRoutesFile(stepsContext, gtfsSqlTables),
		exportCalendarDatesFile(stepsContext, gtfsSqlTables),
		exportCalendarAssignmentAndDayTypesFile(stepsContext),
		exportRoutesToCanvasExtFile(stepsContext, gtfsSqlTables, properties),
		exportTripsFile(stepsContext, gtfsSqlTables),
		exportStopTimesFile(stepsContext, gtfsSqlTables),
		exportShapesFile(stepsContext, gtfsSqlTables),
		exportStopsFile(stepsContext, gtfsSqlTables),
		exportStopsToCanvasExtFile(stepsContext, gtfsSqlTables, properties),
	]);

	Logger.info({ message: `Exported files in ${exportTimer.get()} seconds` });

	//
	// Package all exported TXT files into one ZIP archive

	const outputPath = await zipDirectory(stepsContext.step_2.workdir.path, stepsContext.step_2.output_zip_path);

	Logger.info({ message: `Created combined HiTouch ZIP at ${stepsContext.step_2.output_zip_path} (${fs.statSync(stepsContext.step_2.output_zip_path).size} bytes).` });

	//
	// Return the zip file path

	return outputPath;
}
