/* * */

import { type Holiday } from '@tmlmobilidade/go-types-dates';
import { type YearPeriod } from '@tmlmobilidade/go-types-offer';
import { type Plan } from '@tmlmobilidade/go-types-operation';
import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type OperationPostersV1Tables } from '../types/context.js';
import { type GtfsDate, type PosterYearPeriod } from '../types/interfaces.js';

/**
 * Classify the active dates of one plan using its agency's period and holiday calendars.
 *
 * @param serviceDates - The service dates to classify.
 * @param plan - The plan to use for error messages.
 * @param periods - The periods to use for classification. Must be sorted by date.
 * @param holidays - The holidays to use for classification. Must be sorted by date.
 * @returns A map of active dates by service ID, grouped by the plan's period code and the agency's day type.
 */
export function buildDatesMap(serviceDates: OperationPostersV1Tables['calendar_dates'], plan: Pick<Plan, '_id' | 'agency_id'>, periods: Pick<YearPeriod, '_id' | 'dates' | 'name'>[], holidays: Pick<Holiday, 'dates'>[]): Map<OperationalDateInt, GtfsDate> {
	//

	//
	// Prepare periods by date

	const periodsByDate = new Map<OperationalDateInt, PosterYearPeriod[]>();

	//
	// Build periods by date

	for (const period of periods) {
		const yearPeriod = { _id: period._id, name: period.name };
		for (const date of new Set(period.dates)) {
			const matches = periodsByDate.get(date);
			if (matches) matches.push(yearPeriod);
			else periodsByDate.set(date, [yearPeriod]);
		}
	}

	//
	// Prepare holiday dates

	const holidayDates = new Set(holidays.flatMap(holiday => holiday.dates));

	//
	// Build dates map

	const dates = new Map<OperationalDateInt, GtfsDate>();
	for (const [serviceId, activeDates] of Object.entries(serviceDates)) {
		for (const date of activeDates) {
			if (dates.has(date)) continue;
			const matches = periodsByDate.get(date);
			if (matches?.length !== 1) {
				const reason = matches ? `Conflicting year periods (${matches.map(period => period._id).join(', ')})` : 'No year period';
				throw new Error(`${reason} for agency ${plan.agency_id}, plan ${plan._id}, service ${serviceId} on ${date}.`);
			}

			const weekday = Dates.fromOperationalDateInt(date, 'Europe/Lisbon').toFormat('c');
			const dayType = holidayDates.has(date) || weekday === '7' ? '3' : weekday === '6' ? '2' : '1';
			dates.set(date, { day_type: dayType, year_period: matches[0] });
		}
	}

	//
	// Return dates map

	Logger.info({ message: `Built ${dates.size} dates map for plan ${plan._id}.` });
	return dates;
}
