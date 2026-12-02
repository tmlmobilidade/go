/* * */

import { type DayTypesExt } from '@tmlmobilidade/go-types-gtfs-hitouch';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type OperationPostersV1Context } from '../types/context.js';
import { type PosterPeriodSection } from '../types/interfaces.js';
import { yieldToEventLoop } from '../utils/yield-to-event-loop.js';

/* * */

export async function exportDayTypesFile(context: OperationPostersV1Context, sections: PosterPeriodSection[]) {
	//

	//
	// A. Export day types file

	let exportedRows = 0;

	for (const { day_types: dayTypes, year_period: period } of sections) {
		for (const dayType of dayTypes) {
			const dayTypeExt: DayTypesExt = {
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
			await context.writers.day_types_ext.write(dayTypeExt);
			await yieldToEventLoop(++exportedRows);
		}
	}

	//
	// B. Flush the day types file

	await context.writers.day_types_ext.flush();

	Logger.info({ message: 'Exported day_typesExt.txt file.' });
}
