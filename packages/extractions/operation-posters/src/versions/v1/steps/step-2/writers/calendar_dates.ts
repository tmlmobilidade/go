/* * */

import { GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchCalendarDates } from '../../../gtfs-types/calendar-dates/calendar-dates.js';
import { type OperationPostersV1Context } from '../../context/type.js';
import { yieldToEventLoop } from '../utils/yield-to-event-loop.js';

/* * */

export async function exportCalendarDatesFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables) {
	//

	//
	// Activate each rebuilt service's operating dates

	let exportedDates = 0;
	//
	// Export the calendar dates

	for (const [serviceId, dates] of Object.entries(sqlTables.calendar_dates)) {
		for (const date of dates) {
			const calendarDate: GtfsHitouchCalendarDates = {
				date: date,
				exception_type: '1',
				service_id: serviceId,
			};

			await stepsContext.step_2.writers.calendar_dates.write(calendarDate);
			await yieldToEventLoop(++exportedDates);
		}
	}

	//
	// Flush calendar_dates.txt

	await stepsContext.step_2.writers.calendar_dates.flush();

	Logger.info({ message: 'Exported calendar_dates.txt file.' });
}
