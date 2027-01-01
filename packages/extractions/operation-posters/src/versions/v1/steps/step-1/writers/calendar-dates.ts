/* * */

import { type Plan } from '@tmlmobilidade/go-types-operation';
import { getQualifiedServiceId } from '@tmlmobilidade/go-utils-gtfs-export';
import { type GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchCalendarDates, GtfsHitouchCalendarDatesSchema } from '../../../gtfs-types/calendar-dates/calendar-dates.js';
import { type OperationPostersV1Context } from '../../context/type.js';

/* * */

export async function writeStep1CalendarDatesFile(stepsContext: OperationPostersV1Context, planData: Plan, sqlTables: GtfsStrictV30SQLTables) {
	//

	for (const [serviceId, calendarDatesList] of Object.entries(sqlTables.calendar_dates)) {
		for (const calendarDate of calendarDatesList.sort()) {
			const parsedCalendarDatesRow: GtfsHitouchCalendarDates = {
				date: calendarDate,
				exception_type: '1',
				service_id: getQualifiedServiceId(planData._id, planData.agency_id, serviceId),
			};
			const validatedCalendarDatesRow = GtfsHitouchCalendarDatesSchema.parse(parsedCalendarDatesRow);
			await stepsContext.step_1.writers.calendar_dates.write(validatedCalendarDatesRow);
		}
	}

	await stepsContext.step_1.writers.calendar_dates.flush();

	Logger.info({ message: 'Exported calendar_dates.txt file.' });
}
