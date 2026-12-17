/* * */

import { storageProvider } from '@tmlmobilidade/go-providers-storage';
import { type Plan } from '@tmlmobilidade/go-types-operation';
import { type GtfsSQLTables, importGtfsToDatabase } from '@tmlmobilidade/go-utils-import-gtfs';
import fs from 'node:fs';

/* * */

/**
 * Imports one normalized GTFS into a fresh SQLite file, limited to the given date range.
 * The importer expands calendar.txt, applies calendar_dates.txt exceptions and keeps only
 * the trips, routes, shapes and stop_times with service in the range. The caller must close the connection.
 */
export async function importPlanGtfs(fileId: string, databasePath: string, startDate: Plan['active_from'], endDate: Plan['active_until']): Promise<GtfsSQLTables> {
	//
	// The importer downloads the GTFS using the signed storage URL.

	const url = await storageProvider.getSignedUrl({ fileId });

	//
	// Start with a fresh database because the importer appends to existing tables.

	fs.rmSync(databasePath, { force: true });

	return importGtfsToDatabase({
		source: { url },
		sqlite_config: { instancePath: databasePath },
		time_range: {
			date_range: {
				end: endDate,
				start: startDate,
			},
		},
	});
}
