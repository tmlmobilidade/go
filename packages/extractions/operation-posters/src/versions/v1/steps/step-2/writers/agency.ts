/* * */

import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { GtfsHitouchAgencySchema } from '../../../gtfs-types/agency/agency.js';
import { type OperationPostersV1Context } from '../../context/type.js';

/* * */

export async function exportAgencyFile(stepsContext: OperationPostersV1Context) {
	//

	//
	// Get the agency from the context

	const agency = GtfsHitouchAgencySchema.parse({
		agency_email: '',
		agency_fare_url: 'https://www.carrismetropolitana.pt',
		agency_id: 'tml',
		agency_name: 'Carriço Metropolitano',
		agency_timezone: 'Europe/Lisbon',
		agency_url: 'https://www.carrismetropolitana.pt',
	});

	//
	// Write and flush the agency file

	await stepsContext.step_2.writers.agency.write([agency]);
	await stepsContext.step_2.writers.agency.flush();

	Logger.info({ message: 'Exported agency.txt file.' });
}
