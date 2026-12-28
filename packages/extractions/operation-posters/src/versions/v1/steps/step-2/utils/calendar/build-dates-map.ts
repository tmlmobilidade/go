/* * */

import { type Holiday } from '@tmlmobilidade/go-types-dates';
import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type DateGroup, type GtfsDate, YearPeriodCMConfig } from '../../types.js';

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

/**
 * Group each service's active calendar dates by its GTFS period code and day type.
 */
export function buildDatesMap(tables: GtfsStrictV30SQLTables, holidays: Pick<Holiday, 'dates'>[]) {
	//

	//
	// Resolve periods per service row and calculate each date's day type.

	const periodsByCode = new Map(YEAR_PERIODS_CM.map(period => [period.code, period]));
	const holidayDates = new Set(holidays.flatMap(holiday => holiday.dates));
	const dayTypes = new Map<OperationalDateInt, GtfsDate['day_type']>();
	const datesByService = new Map<string, Map<string, DateGroup>>();

	//
	// Prepare query

	const rows = tables._db.databaseInstance.prepare<[], { date: OperationalDateInt, period: null | string, service_id: string }>(`
		SELECT service_id, CAST(date AS INTEGER) AS date, TRIM(period) AS period
		FROM calendar_dates
		WHERE exception_type = '1'
	`);

	//
	// Iterate over rows

	for (const { date, period, service_id: serviceId } of rows.iterate()) {
		//
		// Get year period

		const yearPeriod = period && periodsByCode.get(period);
		if (!yearPeriod) throw new Error(`Unknown year period "${period}" for service ${serviceId} on ${date}.`);

		//
		// Get day type

		let dayType = dayTypes.get(date);
		if (!dayType) {
			const weekday = Dates.fromOperationalDateInt(date, 'Europe/Lisbon').toFormat('c');
			dayType = holidayDates.has(date) || weekday === '7' ? '3' : weekday === '6' ? '2' : '1';
			dayTypes.set(date, dayType);
		}

		//
		// Group date by year period and day type

		let groups = datesByService.get(serviceId);
		if (!groups) {
			groups = new Map();
			datesByService.set(serviceId, groups);
		}

		//
		// Add date to group

		const key = `${yearPeriod.code}|${dayType}`;
		const group = groups.get(key);
		if (group) group.dates.add(date);
		else groups.set(key, { dates: new Set([date]), day_type: dayType, year_period: yearPeriod });
	}

	//
	// Return dates by service

	Logger.info({ message: `Grouped active dates for ${datesByService.size} services.` });
	return datesByService;
}
