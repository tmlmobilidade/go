/* * */

import { GtfsHitouchDayTypesExt } from '@/versions/v1/gtfs-types/day-types-ext/day-types-ext.js';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchCalendarAssignmentsExt } from '../../../gtfs-types/calendar-assignments-ext/calendar-assignments-ext.js';
import { type OperationPostersV1Context } from '../../context/type.js';
import { CalendarService, type DayTypeConfig } from '../types.js';
import { buildPeriodSections } from '../utils/calendar/build-period-sections.js';
import { yieldToEventLoop } from '../utils/yield-to-event-loop.js';

/* * */

export const DAY_TYPES: DayTypeConfig[] = [
	{
		_id: 'DT_DU',
		day_type: '1',
		index: 1,
		name: 'Dias Úteis',
	},
	{
		_id: 'DT_SAB',
		day_type: '2',
		index: 2,
		name: 'Sábados',
	},
	{
		_id: 'DT_DOM',
		day_type: '3',
		index: 3,
		name: 'Domingos e Feriados',
	},
];

/* * */

export async function exportCalendarAssignmentAndDayTypesFile(stepsContext: OperationPostersV1Context) {
	//

	//
	// Assign each rebuilt service to its matching day type

	let exportedRows = 0;
	const services: CalendarService[] = [];

	//
	// Build period sections

	const periodSections = buildPeriodSections(services, DAY_TYPES);

	//
	// Export calendar_assignmentsExt.txt file

	for (const section of periodSections) {
		for (const dayType of section.day_types) {
			for (const serviceId of dayType.service_ids) {
				const assignment: GtfsHitouchCalendarAssignmentsExt = {
					day_type_id: dayType._id,
					service_id: serviceId,
				};

				await stepsContext.step_2.writers.calendar_assignments_ext.write(assignment);
				await yieldToEventLoop(++exportedRows);
			}
		}
	}

	//
	// Flush calendar_assignmentsExt.txt when assignments exist

	if (exportedRows) {
		await stepsContext.step_2.writers.calendar_assignments_ext.flush();
	}

	Logger.info({ message: exportedRows ? 'Exported calendar_assignmentsExt.txt file.' : 'Skipped calendar_assignmentsExt.txt file because no assignments were found.' });

	//
	// Export day_typesExt.txt file

	for (const { day_types: dayTypes, year_period: period } of periodSections) {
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
	// Flush day_typesExt.txt file

	if (exportedRows) {
		await stepsContext.step_2.writers.day_types_ext.flush();
	}

	Logger.info({ message: exportedRows ? 'Exported day_typesExt.txt file.' : 'Skipped day_typesExt.txt file because no day types were found.' });
}
