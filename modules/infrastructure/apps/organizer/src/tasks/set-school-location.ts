/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { locationsProvider } from '@tmlmobilidade/go-providers-locations';
import { Logger, Timer } from '@tmlmobilidade/go-utils-telemetry';

/* * */

// Each school is one heavy PostGIS lookup; keep the batch below the locations database pool size (20).
const BATCH_SIZE = 10;

/**
 * Sets the administrative location (country, primary, secondary, tertiary and neighbourhood)
 * of every school in the database, based on its coordinates.
 * The location always comes from the school point, never from its main entrance.
 */
export async function setSchoolLocationTask() {
	//

	const globalTimer = new Timer();

	//
	// Get School documents from the database in batches, sorted by _id

	let lastId: null | string = null;

	while (true) {
		//

		//
		// Get a batch of schools where _id is greater than the lastId,
		// or all schools if lastId is null, sorted by _id in ascending order

		const findQuery = lastId ? { _id: { $gt: lastId } } : {};

		const schools = await goDb.infrastructure.schools.findMany(findQuery, {
			limit: BATCH_SIZE,
			projection: { _id: 1, latitude: 1, longitude: 1, name: 1 },
			sort: { _id: 1 },
		});

		if (schools.length === 0) break;

		//
		// Update the location for all schools in the batch
		// in parallel using the locationsProvider

		await Promise.all(
			schools.map(async (schoolData) => {
				try {
					//

					const location = await locationsProvider.findLocationByGeo(schoolData.latitude, schoolData.longitude);
					await goDb.infrastructure.schools.updateById(schoolData._id, { location });

					Logger.info({ attributes: { location, school: schoolData }, message: `Location set for School ${schoolData._id} - ${schoolData.name}` });
				} catch (error) {
					Logger.error({ error, message: `[${schoolData._id}] Error setting location` });
				}
			}),
		);

		//
		// Update the lastId to the _id of the last school in the batch

		lastId = schools[schools.length - 1]._id;
	}

	Logger.info({ message: `School locations set in ${globalTimer.get()}` });
}
