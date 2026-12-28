/* * */

import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchStops, GtfsHitouchStopsSchema } from '../../../gtfs-types/stops/index.js';
import { type OperationPostersV1Context } from '../../context/type.js';

/* * */

export async function writeStep1StopsFile(stepsContext: OperationPostersV1Context, stopsList: GtfsHitouchStops[]) {
	//

	const sortedStopsList = stopsList.sort((a, b) => a.stop_id.localeCompare(b.stop_id));

	for (const stopData of sortedStopsList) {
		const parsedStopRow: GtfsHitouchStops = {
			location_type: stopData.location_type,
			parent_station: stopData.parent_station,
			platform_code: stopData.platform_code,
			stop_code: stopData.stop_code,
			stop_id: stopData.stop_id,
			stop_lat: stopData.stop_lat,
			stop_lon: stopData.stop_lon,
			stop_name: stopData.stop_name,
			wheelchair_boarding: stopData.wheelchair_boarding,
		};
		const validatedStopRow = GtfsHitouchStopsSchema.parse(parsedStopRow);
		await stepsContext.step_1.writers.stops.write(validatedStopRow);
	}

	await stepsContext.step_1.writers.stops.flush();

	Logger.info({ message: 'Exported stops.txt file.' });
}
