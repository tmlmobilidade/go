/* * */

import { authProvider } from '@tmlmobilidade/go-providers-auth';
import { ExtractionTaskContext, ExtractionTaskResult, OfferGtfsV30Extraction, OfferGtfsV30ExtractionPropertiesSchema } from '@tmlmobilidade/go-types-extractions';
import { filterPermissionResourceValues } from '@tmlmobilidade/go-types-permissions';
import { CsvWriter } from '@tmlmobilidade/writers';

import { exportGtfsV29 } from '../v29/main.js';
import { getStopsLocationFilter } from '../v29/utils/get-stops-location-filter.js';

/**
 * Exports a GTFS strict v30 feed.
 */
export async function extractOfferGtfsV30(context: ExtractionTaskContext, extraction: OfferGtfsV30Extraction): Promise<ExtractionTaskResult> {
	const validatedProperties = OfferGtfsV30ExtractionPropertiesSchema.parse(extraction.properties);

	const userPermissions = await authProvider.getPermissionsFromUserId(extraction.created_by);

	validatedProperties.agency_ids = filterPermissionResourceValues<string>({
		action: 'read',
		permissions: userPermissions,
		resourceKey: 'agency_ids',
		scope: 'lines',
		values: validatedProperties.agency_ids,
	});

	await exportGtfsV29({
		_id: extraction._id,
		progress_current: 0,
		progress_total: 0,
		workdir: context.output_path,
	}, {
		agency_ids: validatedProperties.agency_ids,
		calendars_clip_end_date: validatedProperties.calendars_clip_end_date,
		calendars_clip_start_date: validatedProperties.calendars_clip_start_date,
		clip_calendars: true,
		feed_end_date: validatedProperties.feed_end_date,
		feed_start_date: validatedProperties.feed_start_date,
		gtfs_format: 'v30',
		lines_exclude: validatedProperties.lines_exclude,
		lines_include: validatedProperties.lines_include,
		numeric_calendar_codes: validatedProperties.numeric_calendar_codes,
		stop_sequence_start: validatedProperties.stop_sequence_start,
		stops_export_all: validatedProperties.stops_export_all,
		stops_location_filter: getStopsLocationFilter(userPermissions),
		version: new Date().toISOString().replace(/[-:T]/g, '').slice(0, 13),
		workdir: context.output_path,
		writers: {
			agency: new CsvWriter('agency.txt', `${context.output_path}/agency.txt`),
			calendar_dates: new CsvWriter('calendar_dates.txt', `${context.output_path}/calendar_dates.txt`),
			feed_info: new CsvWriter('feed_info.txt', `${context.output_path}/feed_info.txt`),
			routes: new CsvWriter('routes.txt', `${context.output_path}/routes.txt`),
			shapes: new CsvWriter('shapes.txt', `${context.output_path}/shapes.txt`),
			stop_times: new CsvWriter('stop_times.txt', `${context.output_path}/stop_times.txt`),
			stops: new CsvWriter('stops.txt', `${context.output_path}/stops.txt`),
			trips: new CsvWriter('trips.txt', `${context.output_path}/trips.txt`),
		},
	});

	return;
}