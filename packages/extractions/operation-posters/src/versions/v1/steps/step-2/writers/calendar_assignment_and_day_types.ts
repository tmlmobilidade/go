/* * */

import { GtfsHitouchDayTypesExt } from '@/versions/v1/gtfs-types/day-types-ext/day-types-ext.js';
import { OperationPostersV1ExtractionProperties } from '@tmlmobilidade/go-types-extractions';
import { GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchCalendarAssignmentsExt } from '../../../gtfs-types/calendar-assignments-ext/calendar-assignments-ext.js';
import { type OperationPostersV1Context } from '../../context/type.js';
import { buildDayTypes } from '../utils/build-day-types.js';
import { yieldToEventLoop } from '../utils/yield-to-event-loop.js';

/* * */

export async function exportCalendarAssignmentAndDayTypesFile(stepsContext: OperationPostersV1Context, gtfsSqlTables: GtfsStrictV30SQLTables, properties: OperationPostersV1ExtractionProperties) {
	//

	//
	// Assign each rebuilt service to its matching day type

	let exportedRows = 0;

	//
	// Get the calendar dates from the database

	const calendarDates = gtfsSqlTables.calendar_dates;
	const assignments: GtfsHitouchCalendarAssignmentsExt[] = [];

	//
	// Compare properties dates with calendar dates

	for (const [serviceId, dates] of Object.entries(calendarDates)) {
		for (const [yearDayType, date] of Object.entries(properties.template_dates)) {
			if (!date) {
				continue;
			}

			if (dates.includes(date)) {
				assignments.push({
					day_type_id: yearDayType,
					service_id: serviceId,
				});
			}
		}
	}

	//
	// Export calendar_assignmentsExt.txt file

	for (const assignment of assignments) {
		const calendarAssignmentExt: GtfsHitouchCalendarAssignmentsExt = {
			day_type_id: assignment.day_type_id,
			service_id: assignment.service_id,
		};

		await stepsContext.step_2.writers.calendar_assignments_ext.write(calendarAssignmentExt);
		await yieldToEventLoop(++exportedRows);
	}

	//
	// Flush calendar_assignmentsExt.txt when assignments exist

	if (exportedRows) {
		await stepsContext.step_2.writers.calendar_assignments_ext.flush();
	}

	Logger.info({ message: 'Exported calendar_assignmentsExt.txt file.' });

	//
	// Export day_typesExt.txt file

	console.log('exporting day types...');

	for (const assignment of assignments) {
		//
		// Build day types and periods

		const dayTypeAndPeriod = buildDayTypes(assignment);
		console.log('dayTypeAndPeriod', dayTypeAndPeriod);

		if (!dayTypeAndPeriod) {
			console.log('no day type and period found');
			continue;
		}

		const dayType = dayTypeAndPeriod.dayType;
		const periodType = dayTypeAndPeriod.period;

		console.log('dayType', dayType);
		console.log('periodType', periodType);

		//
		// Export day_typesExt.txt file

		const dayTypeExt: GtfsHitouchDayTypesExt = {
			day_type_id: dayType._id,
			friday: '',
			monday: '',
			name: `${periodType.name} | ${dayType.name}`,
			saturday: '',
			sequence_number: exportedRows + 1,
			sunday: '',
			thursday: '',
			tuesday: '',
			wednesday: '',
		};

		await stepsContext.step_2.writers.day_types_ext.write(dayTypeExt);
	}

	//
	// Flush day_typesExt.txt file

	if (exportedRows) {
		await stepsContext.step_2.writers.day_types_ext.flush();
	}

	Logger.info({ message: 'Exported day_typesExt.txt file.' });
}
