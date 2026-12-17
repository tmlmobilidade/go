/* * */

import { type GtfsSQLTables } from '@tmlmobilidade/go-utils-import-gtfs';

/* * */

/**
 * Counts the lines of a plan. In GO, a line is identified by its route_short_name,
 * and one line can have several routes (one per direction or variant),
 * so routes with the same route_short_name count as a single line.
 * @param gtfs The GTFS tables imported by importPlanGtfs.
 * @returns The number of distinct lines with service in the plan's date range.
 * @throws An error if the routes table is missing.
 */
export function countLines(gtfs: GtfsSQLTables): number {
	//

	if (!gtfs.routes) {
		throw new Error('Cannot calculate lines: the GTFS routes table is missing.');
	}

	//
	// The importer only keeps routes with trips in the plan's date range,
	// so routes without service in that period are not counted.

	const [result] = gtfs.routes.query<{ line_count: number }>(
		'SELECT COUNT(DISTINCT route_short_name) AS line_count FROM routes',
	);

	return result.line_count;
}
