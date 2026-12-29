import { GtfsHitouchCalendarAssignmentsExt } from '@/versions/v1/gtfs-types/calendar-assignments-ext/calendar-assignments-ext.js';

import { DayTypeConfig, YearPeriodCMConfig } from '../types.js';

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

export const YEAR_PERIODS_CM: YearPeriodCMConfig[] = [
	{
		code: '1',
		name: 'Período Escolar',
	},
	{
		code: '2',
		name: 'Período de Férias Escolares',
	},
	{
		code: '3',
		name: 'Período de Verão',
	},
];

export function buildDayTypes(assignments: GtfsHitouchCalendarAssignmentsExt) {
	//

	//
	// Get the calendar dates from the database

	let dayType: DayTypeConfig;
	let period: YearPeriodCMConfig;

	//
	// identify day types and periods

	for (const yearDayType of Object.values(assignments)) {
		if (yearDayType === 'esc_dom') {
			dayType = { _id: 'DT_DOM', day_type: '3', index: 3, name: 'Domingos e Feriados' };
			period = { code: '1', name: 'Período Escolar' };
			return { dayType, period };
		}
		if (yearDayType === 'esc_du') {
			dayType = { _id: 'DT_DU', day_type: '1', index: 1, name: 'Dias Úteis' };
			period = { code: '1', name: 'Período Escolar' };
			return { dayType, period };
		}
		if (yearDayType === 'esc_sab') {
			dayType = { _id: 'DT_SAB', day_type: '2', index: 2, name: 'Sábados' };
			period = { code: '1', name: 'Período Escolar' };
			return { dayType, period };
		}
		if (yearDayType === 'fer_dom') {
			dayType = { _id: 'DT_DOM', day_type: '3', index: 3, name: 'Domingos e Feriados' };
			period = { code: '2', name: 'Período de Férias Escolares' };
			return { dayType, period };
		}
		if (yearDayType === 'fer_du') {
			dayType = { _id: 'DT_DU', day_type: '1', index: 1, name: 'Dias Úteis' };
			period = { code: '2', name: 'Período de Férias Escolares' };
			return { dayType, period };
		}
		if (yearDayType === 'fer_sab') {
			dayType = { _id: 'DT_SAB', day_type: '2', index: 2, name: 'Sábados' };
			period = { code: '2', name: 'Período de Férias Escolares' };
			return { dayType, period };
		}
		if (yearDayType === 'ver_dom') {
			dayType = { _id: 'DT_DOM', day_type: '3', index: 3, name: 'Domingos e Feriados' };
			period = { code: '3', name: 'Período de Verão' };
			return { dayType, period };
		}
		if (yearDayType === 'ver_du') {
			dayType = { _id: 'DT_DU', day_type: '1', index: 1, name: 'Dias Úteis' };
			period = { code: '3', name: 'Período de Verão' };
			return { dayType, period };
		}
		if (yearDayType === 'ver_sab') {
			dayType = { _id: 'DT_SAB', day_type: '2', index: 2, name: 'Sábados' };
			period = { code: '3', name: 'Período de Verão' };
			return { dayType, period };
		}
	}

	return null;
}
