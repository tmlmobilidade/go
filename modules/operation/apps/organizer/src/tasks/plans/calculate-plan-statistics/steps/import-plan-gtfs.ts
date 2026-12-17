/* * */

import { storageProvider } from '@tmlmobilidade/go-providers-storage';
import { type Plan } from '@tmlmobilidade/go-types-operation';
import { type GtfsSQLTables, importGtfsToDatabase } from '@tmlmobilidade/go-utils-import-gtfs';

/* * */

/**
 * Imports one normalized GTFS into an in-memory SQLite database, limited to the given date range.
 * The importer expands calendar.txt, applies calendar_dates.txt exceptions and keeps only
 * the trips, routes, shapes and stop_times with service in the range. The caller must close the connection.
 */
export async function importPlanGtfs(fileId: string, startDate: Plan['active_from'], endDate: Plan['active_until']): Promise<GtfsSQLTables> {
	//
	// The importer downloads the GTFS using the signed storage URL.

	const url = await storageProvider.getSignedUrl({ fileId });

	return importGtfsToDatabase({
		source: { url },
		sqlite_config: { memory: true },
		time_range: {
			date_range: {
				end: endDate,
				start: startDate,
			},
		},
	});
}
