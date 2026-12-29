// /* * */

// import { GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
// import { Logger } from '@tmlmobilidade/go-utils-telemetry';

// import { buildDatesMap } from './build-dates-map.js';
// import { rebuildCalendarServices } from './rebuild-calendar-services.js';

// /* * */

// export async function prepareCalendarServices(sqlTables: GtfsStrictV30SQLTables) {
// 	//

// 	//
// 	// Classify active GTFS dates using the plan agency's holidays

// 	const dates = buildDatesMap(sqlTables, []);

// 	//
// 	// Rebuild calendar services

// 	const services = await rebuildCalendarServices(dates, sqlTables);

// 	//
// 	// Return calendar services

// 	Logger.info({ message: `Rebuilt ${services.length} poster services.` });
// 	return services;
// }
