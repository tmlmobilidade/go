/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type Plan } from '@tmlmobilidade/go-types-operation';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type OperationPostersV1Tables } from '../types/context.js';
import { type CalendarService } from '../types/interfaces.js';
import { buildDatesMap } from './build-dates-map.js';
import { rebuildCalendarServices } from './rebuild-calendar-services.js';

/* * */

export async function prepareCalendarServices(sqlTables: OperationPostersV1Tables, plan: Plan): Promise<CalendarService[]> {
	//

	//
	// Get query and period codes

	const query = { agency_ids: { $in: [plan.agency_id] } };
	const periodCodes = sqlTables._db.databaseInstance
		.prepare<[], string>('SELECT DISTINCT TRIM(period) FROM calendar_dates')
		.pluck()
		.all();

	//
	// Get holidays and periods

	const holidays = await goDb.dates.holidays.findMany(query);
	const periods = await goDb.offer.yearPeriods.findMany({ ...query, code: { $in: periodCodes } });

	//
	// Build dates map

	const dates = buildDatesMap(sqlTables.calendar_dates, plan, periods, holidays);

	//
	// Rebuild calendar services

	const services = await rebuildCalendarServices(dates, sqlTables);

	//
	// Return calendar services

	Logger.info({ message: `Rebuilt ${services.length} poster services for plan ${plan._id}.` });
	return services;
}
