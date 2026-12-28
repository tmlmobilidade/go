/* * */

import { type OperationPostersV1Extraction, OperationPostersV1ExtractionPropertiesSchema } from '@tmlmobilidade/go-types-extractions';
import { type GtfsStrictV30SQLTables, importGtfsToDatabase } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger, Timer } from '@tmlmobilidade/go-utils-telemetry';
import fs from 'node:fs';

import { CalendarService } from '../../types/interfaces.js';
import { buildPeriodSections } from '../../utils/calendar/build-period-sections.js';
import { type OperationPostersV1Context } from '../context/type.js';
import { createHitouchZip } from './create-hitouch-zip.js';
import { buildShapeExtensions } from './utils/build-shape-extensions.js';
import { exportAgencyFile } from './writers/agency.js';
import { exportCalendarAssignmentsExtFile } from './writers/calendar_assignments_ext.js';
import { exportCalendarDatesFile } from './writers/calendar_dates.js';
import { exportDayTypesFile } from './writers/day_types.js';
import { exportRoutesFile } from './writers/routes.js';
import { exportRoutesToCanvasExtFile } from './writers/routes_to_canvas_ext.js';
import { exportShapesFile } from './writers/shapes.js';
import { exportShapesExtFile } from './writers/shapes_ext.js';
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
export async function step2(extraction: OperationPostersV1Extraction, stepsContext: OperationPostersV1Context): Promise<string> {
	//

	//
	// Setup timers

	const exportTimer = new Timer();

	//
	// Initialize the context and collect calendar services and route agencies across plans

	const services: CalendarService[] = [];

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

	Logger.info({ message: `Exporting to one HiTouch GTFS...` });

	const sections = buildPeriodSections(services);
	const shapeExtensions = buildShapeExtensions(gtfsSqlTables.trips.all());

	//
	// Export the routes into a map of route IDs

	const routeIds = await exportRoutesFile(stepsContext, gtfsSqlTables);

	//
	// Each exporter owns one output file; finish all writes before database cleanup.

	await Promise.allSettled([
		exportCalendarDatesFile(stepsContext, services),
		exportCalendarAssignmentsExtFile(stepsContext, sections),
		exportRoutesToCanvasExtFile(stepsContext, gtfsSqlTables, properties, routeIds),
		exportTripsFile(stepsContext, gtfsSqlTables, routeIds),
		exportStopTimesFile(stepsContext, gtfsSqlTables),
		exportShapesFile(stepsContext, gtfsSqlTables, shapeExtensions),
		exportShapesExtFile(stepsContext, gtfsSqlTables, shapeExtensions),
		exportStopsFile(stepsContext, gtfsSqlTables),
		exportStopsToCanvasExtFile(stepsContext, gtfsSqlTables, properties),
		exportAgencyFile(stepsContext),
		exportDayTypesFile(stepsContext, sections),
	]);

	Logger.info({ message: `Exported files in ${exportTimer.get()} seconds` });

	//
	// Package all exported TXT files into one ZIP archive

	const outputPath = await createHitouchZip(stepsContext);

	Logger.info({ message: `Created combined HiTouch ZIP at ${outputPath} (${fs.statSync(outputPath).size} bytes).` });

	//
	// Return the zip file path

	return outputPath;
}
