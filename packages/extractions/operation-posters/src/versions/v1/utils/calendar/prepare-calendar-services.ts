/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type Plan } from '@tmlmobilidade/go-types-operation';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type OperationPostersV1Tables } from '../../steps/context/type.js';
import { type CalendarService } from '../../types/interfaces.js';
import { buildDatesMap } from './build-dates-map.js';
import { rebuildCalendarServices } from './rebuild-calendar-services.js';

/* * */

export async function prepareCalendarServices(sqlTables: OperationPostersV1Tables, plan: Plan): Promise<CalendarService[]> {
	//

	//
	// Classify active GTFS dates using the plan agency's holidays

	const holidays = await goDb.dates.holidays.findMany({ agency_ids: { $in: [plan.agency_id] } });
	const dates = buildDatesMap(sqlTables, plan, holidays);

	//
	// Rebuild calendar services

	const services = await rebuildCalendarServices(dates, sqlTables);

	//
	// Return calendar services

	Logger.info({ message: `Rebuilt ${services.length} poster services for plan ${plan._id}.` });
	return services;
}
