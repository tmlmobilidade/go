/* * */

import { storageProvider } from '@tmlmobilidade/go-providers-storage';
import { type Plan } from '@tmlmobilidade/go-types-operation';
import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { importGtfsToDatabase } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';
import { Timer } from '@tmlmobilidade/timer';
import fs from 'node:fs';

import { createHitouchZip } from './create-hitouch-zip.js';
import { exportAgencyFile } from './exports/agency.js';
import { exportCalendarAssignmentsExtFile } from './exports/calendar_assignments_ext.js';
import { exportCalendarDatesFile } from './exports/calendar_dates.js';
import { exportDayTypesFile } from './exports/day_types.js';
import { exportRoutesFile } from './exports/routes.js';
import { exportRoutesToCanvasExtFile } from './exports/routes_to_canvas_ext.js';
import { exportShapesFile } from './exports/shapes.js';
import { exportShapesExtFile } from './exports/shapes_ext.js';
import { exportStopTimesFile } from './exports/stop-times.js';
import { exportStopsFile } from './exports/stops.js';
import { exportStopsToCanvasExtFile } from './exports/stops_to_canvas_ext.js';
import { exportTripsFile } from './exports/trips.js';
import { type OperationPostersV1Tables } from './steps/context/type.js';
import { type ExportHitouchConfig, type ExportHitouchOptions } from './steps/step-3/export-hitouch-config.js';
import { type CalendarService } from './types/interfaces.js';
import { buildShapeExtensions } from './utils/build-shape-extensions.js';
import { buildPeriodSections } from './utils/calendar/build-period-sections.js';
import { prepareCalendarServices } from './utils/calendar/prepare-calendar-services.js';
import { initContext } from './utils/init-context.js';
import { mergeGtfsTables } from './utils/merge-gtfs-tables.js';

/* * */

export async function importPlans(plans: Plan[], options?: ExportHitouchOptions & { workdir?: string }): Promise<ExportHitouchConfig> {
	//

	//
	// Setup one output directory for the combined export

	let sqlGtfs: OperationPostersV1Tables | undefined;

	//
	// Validate every plan before importing any GTFS

	if (!plans.length) throw new Error('At least one plan is required for poster export.');

	for (const plan of plans) {
		if (!plan.active_from || !plan.active_until || plan.active_from > plan.active_until) {
			throw new Error(`Plan ${plan._id} has missing or invalid active_from / active_until dates.`);
		}
		if (!plan.attachments.operation_gtfs_normalized) {
			throw new Error(`Plan ${plan._id} has no normalized operation GTFS attachment for poster export.`);
		}
	}

	//
	// Prepare the export configuration

	const runId = plans.map(plan => plan._id).join('-');

	const exportConfig: ExportHitouchConfig = {
		calendar_dates: options?.calendar_dates ?? {
			esc_dom: null,
			esc_du: null,
			esc_sab: null,
			fer_dom: null,
			fer_du: null,
			fer_sab: null,
			ver_dom: null,
			ver_du: null,
			ver_sab: null,
		},
		canvas_profile: options?.canvas_profile ?? 'auto',
		content: options?.content ?? 'all',
		filter_mode: options?.content && options.content !== 'all' ? options.filter_mode ?? 'include' : undefined,
		line_ids: options?.line_ids ?? [],
		output: 'hitouch-posters.zip',
		source_has_calendar: true,
		stop_ids: options?.stop_ids ?? [],
		workdir: options?.workdir ?? `/tmp/hitouch/${runId}`,
	};

	//
	// Setup the output directory and context

	if (fs.existsSync(exportConfig.workdir)) {
		fs.rmSync(exportConfig.workdir, { recursive: true });
	}

	//
	// Initialize the context and collect calendar services and route agencies across plans

	const context = initContext(exportConfig.workdir);
	const agencyByRoute = new Map<string, string>();
	const services: CalendarService[] = [];

	const discreteDates: OperationalDateInt[] = [
		exportConfig.calendar_dates.esc_du,
		exportConfig.calendar_dates.esc_sab,
		exportConfig.calendar_dates.esc_dom,
		exportConfig.calendar_dates.fer_du,
		exportConfig.calendar_dates.fer_sab,
		exportConfig.calendar_dates.fer_dom,
		exportConfig.calendar_dates.ver_du,
		exportConfig.calendar_dates.ver_sab,
		exportConfig.calendar_dates.ver_dom,
	].filter(date => date !== null);

	try {
		for (const plan of plans) {
			//

			//
			// Import the plan's GTFS file to the combined database

			const operationFileUrl = await storageProvider.getSignedUrl({ fileId: plan.attachments.operation_gtfs_normalized ?? undefined });

			const importedGtfs = await importGtfsToDatabase<OperationPostersV1Tables>({
				source: { url: operationFileUrl },
				time_range: { discrete_dates: discreteDates },
			});

			//
			// Merge the GTFS tables with the combined database

			try {
				const planServices = await prepareCalendarServices(importedGtfs, plan);

				// Stop flag IDs belong to the agency that supplied each source route.
				if (exportConfig.content === 'stops') {
					for (const route of importedGtfs.routes.query<{ route_id: string }>('SELECT route_id FROM routes')) {
						agencyByRoute.set(route.route_id, plan.agency_id);
					}
				}
				sqlGtfs = mergeGtfsTables(sqlGtfs, importedGtfs);
				for (const service of planServices) services.push(service);

				Logger.info({ message: `Imported plan ${plan._id} into the combined poster database.` });
			} finally {
				//
				// Cleanup the imported plan's GTFS database

				if (importedGtfs !== sqlGtfs) importedGtfs.cleanup();
			}
		}

		//
		// Export the combined database once

		if (!sqlGtfs) throw new Error('No GTFS database was initialized for poster export.');

		Logger.info({ message: `Exporting ${plans.length} plans to one HiTouch GTFS...` });
		const exportTimer = new Timer();

		const sections = buildPeriodSections(services);
		const shapeExtensions = buildShapeExtensions(sqlGtfs.trips.all());

		const routeIds = await exportRoutesFile(context, sqlGtfs);

		// Each exporter owns one output file; finish all writes before database cleanup.
		const results = await Promise.allSettled([
			exportCalendarDatesFile(context, services),
			exportCalendarAssignmentsExtFile(context, sections),
			exportRoutesToCanvasExtFile(context, sqlGtfs, exportConfig, routeIds),
			exportTripsFile(context, sqlGtfs, routeIds),
			exportStopTimesFile(context, sqlGtfs),
			exportShapesFile(context, sqlGtfs, shapeExtensions),
			exportShapesExtFile(context, sqlGtfs, shapeExtensions),
			exportStopsFile(context, sqlGtfs),
			exportStopsToCanvasExtFile(context, sqlGtfs, exportConfig, agencyByRoute),
			(async () => {
				// Keep writes to the shared agency file in plan order.
				for (const plan of plans) await exportAgencyFile(context, plan);
			})(),
			exportDayTypesFile(context, sections),
		]);

		const failedExport = results.find(result => result.status === 'rejected');
		if (failedExport) throw failedExport.reason;

		Logger.info({ message: `Exported files in ${exportTimer.get()} seconds` });

		//
		// Package all exported TXT files into one ZIP archive

		const outputPath = await createHitouchZip(exportConfig);

		Logger.info({ message: `Created combined HiTouch ZIP at ${outputPath} (${fs.statSync(outputPath).size} bytes).` });

		return exportConfig;
	} catch (error) {
		//
		// Cleanup the context and workdir

		context.workdir.remove();
		throw error;
	} finally {
		//
		// Cleanup the SQL database

		sqlGtfs?.cleanup();
	}
}
