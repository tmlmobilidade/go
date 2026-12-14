/* * */

import { type GtfsStrictV30Routes } from '@tmlmobilidade/go-types-gtfs-strict';
import { streamCsvFile } from '@tmlmobilidade/go-utils-exec';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';
import path from 'node:path';

import { type NormalizePlansTaskContext } from '../context/init-context.js';

/* * */

type PlanSummaryRoute = Pick<GtfsStrictV30Routes, 'route_id' | 'route_long_name' | 'route_short_name'>;

/**
 * Reads the route IDs and names from routes.txt for the plan summary.
 */
export async function getPlanSummaryRoutes(context: NormalizePlansTaskContext): Promise<PlanSummaryRoute[]> {
	//

	const routes: PlanSummaryRoute[] = [];

	await streamCsvFile<PlanSummaryRoute>(path.join(context.paths.extracted_dir_path, 'routes.txt'), async (row) => {
		routes.push({
			route_id: row.route_id,
			route_long_name: row.route_long_name,
			route_short_name: row.route_short_name,
		});
	});

	Logger.info({ message: `Found ${routes.length} routes for plan ${context.data.plan._id}.` });

	return routes;
}
