/* * */

import { OperationalDateIntSchema } from '@tmlmobilidade/go-types-shared';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchCalendarDates } from '../../../gtfs-types/calendar-dates/calendar-dates.js';
import { type OperationPostersV1Context } from '../../context/type.js';
import { type CalendarService } from '../../../types/interfaces.js';
import { yieldToEventLoop } from '../../../utils/yield-to-event-loop.js';

/* * */

export async function exportCalendarDatesFile(stepsContext: OperationPostersV1Context, services: readonly CalendarService[]) {
	//

	//
	// Activate each rebuilt service's operating dates

	let exportedDates = 0;

	//
	// Export the calendar dates

	for (const service of services) {
		for (const date of service.dates) {
			const calendarDate: GtfsHitouchCalendarDates = {
				date: OperationalDateIntSchema.parse(date),
				exception_type: '1',
				service_id: service._id,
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
