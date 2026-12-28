/* * */

import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchDayTypesExt } from '../../../gtfs-types/day-types-ext/day-types-ext.js';
import { type OperationPostersV1Context } from '../../context/type.js';
import { type PosterPeriodSection } from '../../../types/interfaces.js';
import { yieldToEventLoop } from '../../../utils/yield-to-event-loop.js';

/* * */

export async function exportDayTypesFile(stepsContext: OperationPostersV1Context, sections: PosterPeriodSection[]) {
	//

	//
	// Export day types file

	let exportedRows = 0;

	for (const { day_types: dayTypes, year_period: period } of sections) {
		for (const dayType of dayTypes) {
			const dayTypeExt: GtfsHitouchDayTypesExt = {
				day_type_id: dayType._id,
				friday: '',
				monday: '',
				name: `${period.name} | ${dayType.name}`,
				saturday: '',
				sequence_number: exportedRows + 1,
				sunday: '',
				thursday: '',
				tuesday: '',
				wednesday: '',
			};

			await stepsContext.step_2.writers.day_types_ext.write(dayTypeExt);
			await yieldToEventLoop(++exportedRows);
		}
	}

	//
	// Flush the day types file

	await stepsContext.step_2.writers.day_types_ext.flush();

	Logger.info({ message: 'Exported day_typesExt.txt file.' });
}
