/* * */

import { type OperationPostersV1ExtractionProperties } from '@tmlmobilidade/go-types-extractions';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { type GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchCalendarAssignmentsExt } from '../../../gtfs-types/calendar-assignments-ext/calendar-assignments-ext.js';
import { type GtfsHitouchDayTypesExt } from '../../../gtfs-types/day-types-ext/day-types-ext.js';
import { type OperationPostersV1Context } from '../../context/type.js';

/* * */

/**
 * A day type configuration.
 * */
export interface DayTypeConfig {
	day_type_id: string
	name: string
	sequence_number: number
}

export const CALENDAR_ASSIGNMENTS_CONFIG: Record<string, DayTypeConfig> = {
	esc_dom: {
		day_type_id: 'ESC_DOM',
		name: 'Período Escolar - Domingos e Feriados',
		sequence_number: 3,
	},
	esc_du: {
		day_type_id: 'ESC_DU',
		name: 'Período Escolar - Dias Úteis',
		sequence_number: 1,
	},
	esc_sab: {
		day_type_id: 'ESC_SAB',
		name: 'Período Escolar - Sábados',
		sequence_number: 2,
	},
	fer_dom: {
		day_type_id: 'FER_DOM',
		name: 'Férias Escolares - Domingos e Feriados',
		sequence_number: 6,
	},
	fer_du: {
		day_type_id: 'FER_DU',
		name: 'Férias Escolares - Dias Úteis',
		sequence_number: 4,
	},
	fer_sab: {
		day_type_id: 'FER_SAB',
		name: 'Férias Escolares - Sábados',
		sequence_number: 5,
	},
	ver_dom: {
		day_type_id: 'VER_DOM',
		name: 'Verão - Domingos e Feriados',
		sequence_number: 9,
	},
	ver_du: {
		day_type_id: 'VER_DU',
		name: 'Verão - Dias Úteis',
		sequence_number: 7,
	},
	ver_sab: {
		day_type_id: 'VER_SAB',
		name: 'Verão - Sábados',
		sequence_number: 8,
	},
};

/* * */

export async function exportCalendarAssignmentsAndDayTypesFile(stepsContext: OperationPostersV1Context, gtfsSqlTables: GtfsStrictV30SQLTables, properties: OperationPostersV1ExtractionProperties) {
	//

	//
	// Get the calendar dates from the database

	const dayTypesExt: Map<string, GtfsHitouchDayTypesExt> = new Map();
	const calendarAssignmentsExt: GtfsHitouchCalendarAssignmentsExt[] = [];

	// const serviceIdToDayType: Record<string, DayTypeConfig> = {};
	// const serviceIdToYearPeriod: Record<string, YearPeriodCMConfig> = {};

	//
	// Iterate on all calendar dates from the GTFS
	// to build the calendar_assignmentsExt.txt file

	for (const [serviceId, serviceDates] of Object.entries(gtfsSqlTables.calendar_dates)) {
		for (const serviceDate of serviceDates) {
			for (const [yearPeriodDayTypeKey, yearPeriodDayTypeDates] of Object.entries(properties.template_dates)) {
				for (const yearPeriodDayTypeDate of yearPeriodDayTypeDates) {
					// Skip assignment if a date was not selected
					if (!yearPeriodDayTypeDate) continue;
					// Skip assignment if the current service date does not match the template date
					if (yearPeriodDayTypeDate !== serviceDate) continue;
					// Find the matching day type and period config
					const dayTypeConfig = CALENDAR_ASSIGNMENTS_CONFIG[yearPeriodDayTypeKey];
					// Get the weekday for the current service date
					const weekday = Dates.fromOperationalDateInt(serviceDate, 'utc').toFormat('cccc').toLowerCase();
					// Add the day type and period to the day type extension
					dayTypesExt.set(dayTypeConfig.day_type_id, {
						...dayTypeConfig,
						friday: weekday === 'friday' ? '1' : '0',
						monday: weekday === 'monday' ? '1' : '0',
						saturday: weekday === 'saturday' ? '1' : '0',
						sunday: weekday === 'sunday' ? '1' : '0',
						thursday: weekday === 'thursday' ? '1' : '0',
						tuesday: weekday === 'tuesday' ? '1' : '0',
						wednesday: weekday === 'wednesday' ? '1' : '0',
					});
					// Push the calendar assignment to the calendar assignments extension
					calendarAssignmentsExt.push({
						day_type_id: dayTypeConfig.day_type_id,
						service_id: serviceId,
					});
				}
			}
		}
	}

	await stepsContext.step_2.writers.day_types_ext.write(Array.from(dayTypesExt.values()));
	await stepsContext.step_2.writers.day_types_ext.flush();

	await stepsContext.step_2.writers.calendar_assignments_ext.write(calendarAssignmentsExt);
	await stepsContext.step_2.writers.calendar_assignments_ext.flush();

	Logger.info({ message: 'Exported calendar_assignmentsExt.txt and day_typesExt.txt files.' });
}
