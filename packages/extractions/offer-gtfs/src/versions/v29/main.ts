/* * */

import { exportAgencyFile, exportCalendarDates, exportCalendarMap, exportFareAttributes, exportFareForRoute, exportRoute, exportShape, exportStop, exportStopTimesForPattern, exportTripsForPattern, exportZoning } from '@/versions/v29/exports/index.js';
import { patternDirectionMapper } from '@tmlmobilidade/go-types-offer';
import { type ExportProgress, type GtfsV29ExportConfig } from '@/versions/v29/types.js';
import { rewriteServiceIds, rewriteTripIds } from '@/versions/v29/utils/rewrite-service-ids.js';
import { ServiceRegistry } from '@/versions/v29/utils/service-registry.js';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { createOfferTranslator } from '@tmlmobilidade/go-utils-offer';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';
import fs from 'node:fs';

import { exportFeedInfoFile } from './exports/feedInfo.js';
import { fetchAllEvents } from './fetchers/events.js';
import { fetchAllFares } from './fetchers/fare.js';
import { fetchAllHolidays } from './fetchers/holidays.js';
import { fetchAllTypologies } from './fetchers/typology.js';
import { fetchAllYearPeriods } from './fetchers/year-periods.js';
import { fetchAllZones } from './fetchers/zone.js';

/* * */

/**
 * Clears all CSV files in the export directory to ensure fresh export
 * @param exportConfig - The export configuration with workdir path
 */
async function clearExportFiles(exportConfig: GtfsV29ExportConfig) {
	try {
		if (fs.existsSync(exportConfig.workdir)) {
			const files = fs.readdirSync(exportConfig.workdir);
			for (const file of files) {
				if (file.endsWith('.txt') || file.endsWith('.csv')) {
					fs.unlinkSync(`${exportConfig.workdir}/${file}`);
				}
			}
			Logger.info({ message: 'Cleared existing CSV files' });
		}
	} catch (error) {
		Logger.error({ error, message: 'Error clearing export files' });
		// Don't throw - continue with export even if cleanup fails
	}
}

/* * */

/**
 * Updates export progress in the database
 * @param exportDocument - The export document to update
 * @param updates - The updates to apply
 */
async function updateProgress(
	exportDocument: ExportProgress,
	updates: Partial<Pick<ExportProgress, 'progress_current' | 'progress_total'>>,
) {
	try {
		// TODO: Replace with actual database update logic
		// await ExportModel.updateOne({ _id: exportDocument._id }, updates);
		Logger.info({ message: `Progress: ${updates.progress_current || 0}/${updates.progress_total || 0}` });
	} catch (error) {
		Logger.error({ error, message: `Error updating progress for export ${exportDocument._id}` });
		throw new Error(`Error updating progress: ${error}`, { cause: error });
	}
}

/**
 * Main export function for GTFS v29
 * @param progress - The export progress tracking document
 * @param exportConfig - The export configuration options
 */
export async function exportGtfsV29(progress: ExportProgress, exportConfig: GtfsV29ExportConfig) {
	try {
		//

		Logger.info({ message: '* * *' });
		Logger.info({ message: `* GTFS ${exportConfig.gtfs_format} : NEW EXPORT` });
		Logger.info({ message: `* Agency IDs: ${exportConfig.agency_ids.join(', ')}` });
		Logger.info({ message: `* Version: ${exportConfig.version}` });
		Logger.info({ message: '* * *' });

		// Clear existing CSV files to ensure fresh export
		await clearExportFiles(exportConfig);

		//
		// In order to build stops.txt, shapes.txt and calendar_dates.txt it is necessary
		// to initiate these variables outside all loops that hold the _ids
		// of the objects that are referenced in the other objects (trips, patterns)

		const referencedStopCodes = new Set<string>();
		const referencedFareIds = new Set<string>();
		const exportedShapeIds = new Set<string>();
		const isV30 = exportConfig.gtfs_format === 'v30';

		// Initialize service registry for calendar deduplication
		const serviceRegistry = new ServiceRegistry();

		// Define export date range
		const exportStartDate = Dates.fromOperationalDateInt(exportConfig.calendars_clip_start_date, 'Europe/Lisbon');
		const exportEndDate = Dates.fromOperationalDateInt(exportConfig.calendars_clip_end_date, 'Europe/Lisbon');

		//
		// 1.
		// Export Agency and Feed Info
		// These are single-record files that describe the dataset

		await updateProgress(progress, { progress_current: 1, progress_total: 7 });

		const allAgenciesData = await Promise.all(
			exportConfig.agency_ids.map(async (id) => {
				const agencyData = await goDb.core.agencies.findById(id);
				if (!agencyData) throw new Error(`Agency with ID ${id} not found`);
				return agencyData;
			}),
		);

		for (const agencyData of allAgenciesData) {
			await exportAgencyFile(agencyData, exportConfig);
		}
		Logger.success('Exported agency.txt');

		await exportFeedInfoFile(allAgenciesData[0], exportConfig);
		Logger.success('Exported feed_info.txt');

		const agenciesMap = new Map(allAgenciesData.map(a => [a._id, a]));
		const agencyTranslators = new Map(await Promise.all(allAgenciesData.map(async agency => [
			agency._id,
			await createOfferTranslator(agency.primary_language),
		] as const)));

		//
		// 2.
		// Prepare to process lines
		// Retrieve only the lines that match the requested export options,
		// or all of them for the given agency if 'lines_include' and 'lines_exclude' are empty.

		await updateProgress(progress, { progress_current: 2, progress_total: 7 });

		// Build the base filter for the agency
		const linesFilter: { _id?: { $in?: string[], $nin?: string[] }, agency_id?: { $in: string[] } } = {
			agency_id: { $in: exportConfig.agency_ids },
		};

		// Apply include/exclude filters
		if (exportConfig.lines_include.length > 0) {
			// If lines_include is specified, only include those lines
			linesFilter._id = { $in: exportConfig.lines_include };
		} else if (exportConfig.lines_exclude.length > 0) {
			// If lines_exclude is specified, exclude those lines
			linesFilter._id = { $nin: exportConfig.lines_exclude };
		}

		const allLinesData = await goDb.offer.lines.findMany(linesFilter, { sort: { code: 1 } });

		await updateProgress(progress, { progress_current: 0, progress_total: allLinesData.length });

		Logger.info({ message: `Processing ${allLinesData.length} lines...` });

		//
		// Fetch data that will be needed for multiple lines/patterns to avoid redundant fetching inside the loops

		Logger.info({ message: 'Fetching all typologies...' });
		const allTypologiesMap = await fetchAllTypologies();
		Logger.success(`Loaded ${allTypologiesMap.size} typologies`);

		Logger.info({ message: 'Fetching all fares...' });
		const allFaresMap = await fetchAllFares();
		Logger.success(`Loaded ${allFaresMap.size} fares`);

		Logger.info({ message: 'Fetching stops...' });
		const allStopsData = await goDb.infrastructure.stops.findMany({}, { sort: { _id: 1 } });
		const allStopsMap = new Map(allStopsData.map(stop => [String(stop._id), stop]));
		Logger.success(`Loaded ${allStopsMap.size} stops`);

		Logger.info({ message: 'Fetching all zones...' });
		const allZonesMap = await fetchAllZones();
		Logger.success(`Loaded ${allZonesMap.size} zones`);

		Logger.info({ message: 'Fetching all periods...' });
		const allPeriodsMap = await fetchAllYearPeriods();
		Logger.success(`Loaded ${allPeriodsMap.size} periods`);

		Logger.info({ message: 'Fetching all holidays...' });
		const allHolidaysMap = await fetchAllHolidays(exportConfig.agency_ids);
		Logger.success(`Loaded ${allHolidaysMap.size} holidays`);

		Logger.info({ message: 'Fetching all events...' });
		const allEventsMap = await fetchAllEvents(exportConfig.agency_ids);
		Logger.success(`Loaded ${allEventsMap.size} events`);

		// 3.
		// Process each line and its routes/patterns
		// Initiate the main loop that go through all lines
		// and progressively builds the GTFS files

		for (const [lineIndex, lineData] of allLinesData.entries()) {
			//
			const lineAgencyData = agenciesMap.get(lineData.agency_id);
			if (!lineAgencyData) throw new Error(`No agency ${lineData.agency_id} for line ${lineData._id}`);

			// 3.0.
			// Update progress
			await updateProgress(progress, { progress_current: lineIndex + 1 });
			Logger.info({ message: `Processing line ${lineIndex + 1}/${allLinesData.length}: ${lineData.code} - ${lineData.name}` });

			// 3.1.
			// Fetch all routes for this line
			const lineRoutes = await goDb.offer.routes.findMany({ line_id: lineData._id });

			if (lineRoutes.length === 0) {
				Logger.info({ message: `  Skipping line ${lineData.code}: no routes found` });
				// continue;
			}

			// 3.2.
			// Loop on all the routes for this line
			for (const routeData of lineRoutes) {
				const routeId = routeData.code;

				// Fetch all patterns for this route
				const routePatterns = await goDb.offer.patterns.findMany({
					line_id: lineData._id,
					route_id: routeData._id,
				});

				if (routePatterns.length === 0) {
					Logger.info({ message: `  Skipping route ${routeId}: no patterns found` });
					continue;
				}

				// Check if at least one pattern has a valid shape and path
				const hasValidPatterns = routePatterns.some(pattern => pattern.shape?.geojson?.geometry?.coordinates?.length && pattern.path?.length);

				if (!hasValidPatterns) {
					Logger.info({ message: `  Skipping route ${routeId}: no valid patterns with shape and path` });
					continue;
				}

				// Export the route
				await exportRoute(lineAgencyData, lineData, routeData, exportConfig, allTypologiesMap, routePatterns);

				if (!isV30) {
					await exportFareForRoute(lineAgencyData, lineData, routeData, exportConfig, allFaresMap, referencedFareIds);
				}

				for (const patternData of routePatterns) {
					// Skip patterns without shape or path
					if (!patternData.shape?.geojson?.geometry?.coordinates?.length || !patternData.path?.length) {
						Logger.info({ message: `    Skipping pattern ${patternData.code}: missing shape or path` });
						continue;
					}

					const shapeId = isV30
						? `${routeData.code}${patternDirectionMapper.toGtfs(patternData.direction)}`
						: patternData.code;

					if (!exportedShapeIds.has(shapeId)) {
						await exportShape(shapeId, patternData.shape, exportConfig);
						exportedShapeIds.add(shapeId);
					}

					if (!isV30) {
						const typologyData = lineData.typology ? allTypologiesMap.get(lineData.typology) : null;
						await exportZoning(lineAgencyData, lineData, patternData, allStopsMap, allZonesMap, allFaresMap, typologyData || null, exportConfig);
					}

					// Track referenced stops from the pattern path
					if (patternData.path) {
						for (const pathItem of patternData.path) {
							// Track referenced stop
							referencedStopCodes.add(String(pathItem.stop_id));
						}
					}

					const translator = agencyTranslators.get(lineAgencyData._id);
					if (!translator) throw new Error(`No scheduling translator for agency ${lineAgencyData._id}`);

					// Export trips for this pattern (will deduplicate serviceIds across patterns)
					const tripSchedules = await exportTripsForPattern(
						routeData,
						patternData,
						shapeId,
						Array.from(allPeriodsMap.values()).filter(period => period.agency_ids.includes(lineAgencyData._id)),
						Array.from(allHolidaysMap.values()),
						Array.from(allEventsMap.values()),
						exportStartDate,
						exportEndDate,
						serviceRegistry,
						exportConfig,
						lineAgencyData.primary_language,
						translator,
						lineAgencyData._id,
					);

					await exportStopTimesForPattern(allStopsData, patternData, tripSchedules, exportConfig, lineData.agency_id);
				}

				Logger.info({ message: `  Processed route ${routeId} with ${routePatterns.length} patterns` });
			}

			Logger.info({ message: `Processed line ${lineIndex + 1}/${allLinesData.length}` });
		}

		//
		// Step 4: Export stops
		// All stops are restricted to the requesting user's permitted locations.

		await updateProgress(progress, { progress_current: 5, progress_total: 7 });

		const stopsToExport = exportConfig.stops_export_all
			? await goDb.infrastructure.stops.findMany(exportConfig.stops_location_filter, { sort: { _id: 1 } })
			: allStopsData.filter(stop => referencedStopCodes.has(String(stop._id)));

		Logger.info({ message: `Processing ${stopsToExport.length} stops...` });

		// Export each stop
		for (const stopData of stopsToExport) {
			await exportStop(stopData, exportConfig);
		}

		Logger.success(`Exported ${stopsToExport.length} stops to stops.txt`);

		//
		// Step 4.5: Export calendar_dates
		// Export all unique serviceIds and their dates that were collected during pattern processing

		await exportCalendarDates(serviceRegistry, allPeriodsMap, allHolidaysMap, exportConfig);

		//
		// Step 5: Export referenced fare attributes
		// Only export fare attributes for fares that are actually referenced

		await updateProgress(progress, { progress_current: 6, progress_total: 7 });

		if (!isV30) {
			Logger.info({ message: `Exporting ${referencedFareIds.size} fare attributes...` });
			await exportFareAttributes(allAgenciesData[0], exportConfig, allFaresMap, referencedFareIds);
			Logger.success('Exported fare_attributes.txt');
		}

		//
		// Step 6: Flush all writers to ensure data is written to disk

		await exportConfig.writers.agency.flush();
		await exportConfig.writers.routes.flush();
		await exportConfig.writers.fare_rules?.flush();
		await exportConfig.writers.fare_attributes?.flush();
		await exportConfig.writers.shapes.flush();
		await exportConfig.writers.afetacao?.flush();
		await exportConfig.writers.stops.flush();
		await exportConfig.writers.trips.flush();
		await exportConfig.writers.calendar_dates.flush();
		await exportConfig.writers.feed_info.flush();
		await exportConfig.writers.stop_times.flush();

		Logger.success('All files flushed successfully');

		//
		// Step 7: Apply numeric calendar codes (if enabled)
		// Rewrite service_id in trips.txt and calendar_dates.txt, then write calendar_map.txt

		if (!isV30 && exportConfig.numeric_calendar_codes) {
			const numericMapping = serviceRegistry.buildNumericCalendarMapping();

			rewriteServiceIds(`${exportConfig.workdir}/trips.txt`, numericMapping);
			rewriteTripIds(`${exportConfig.workdir}/trips.txt`, numericMapping);
			Logger.success('Rewrote service_id and trip_id in trips.txt to numeric codes');

			rewriteServiceIds(`${exportConfig.workdir}/calendar_dates.txt`, numericMapping);
			Logger.success('Rewrote service_id in calendar_dates.txt to numeric codes');

			rewriteTripIds(`${exportConfig.workdir}/stop_times.txt`, numericMapping);
			Logger.success('Rewrote trip_id in stop_times.txt to numeric codes');

			await exportCalendarMap(numericMapping, exportConfig);
			await exportConfig.writers.calendar_map?.flush();
			Logger.success('Exported calendar_map.txt');
		}

	//
	} catch (error) {
		Logger.error({ error, message: 'Error during GTFS v29 export' });
		throw error;
	}
}
