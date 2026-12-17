/* * */

import { storageProvider } from '@tmlmobilidade/go-providers-storage';
import { type Plan } from '@tmlmobilidade/go-types-operation';
import { type GtfsSQLTables, importGtfsToDatabase } from '@tmlmobilidade/go-utils-import-gtfs';

/* * */

/**
 * Imports one normalized GTFS into an in-memory SQLite database, limited to the given date range.
 * The importer expands calendar.txt, applies calendar_dates.txt exceptions and keeps only
 * the trips, routes, shapes and stop_times with service in the range.
 * This is the same import used by the rides-feeder.
 * @param fileId The ID of the normalized GTFS attachment.
 * @param startDate The first date to import.
 * @param endDate The last date to import.
 * @returns The imported GTFS tables. The caller must close the connection when done.
 */
export async function importPlanGtfs(fileId: string, startDate: Plan['active_from'], endDate: Plan['active_until']): Promise<GtfsSQLTables> {
	//

	//
	// The importer downloads the GTFS using a signed storage URL.

	const url = await storageProvider.getSignedUrl({ fileId });

	//
	// Import into memory, so no temporary files are left on disk.
	// The date range makes all statistics refer to the plan's active period.

	const gtfs = await importGtfsToDatabase({
		source: { url },
		sqlite_config: { memory: true },
		time_range: {
			date_range: {
				end: endDate,
				start: startDate,
			},
		},
	});

	//
	// The importer drops its staging indexes, so index the columns used by the VKM lookups.
	// Without them, each shape and stop_times lookup scans the whole table.

	gtfs._db.databaseInstance.exec(`
		CREATE INDEX IF NOT EXISTS idx_statistics_shapes_shape_id ON shapes(shape_id);
		CREATE INDEX IF NOT EXISTS idx_statistics_stop_times_trip_id ON stop_times(trip_id);
	`);

	return gtfs;
}
