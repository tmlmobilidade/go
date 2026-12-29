// /* * */

// import { type OperationPostersV1ExtractionProperties } from '@tmlmobilidade/go-types-extractions';
// import { Logger } from '@tmlmobilidade/go-utils-telemetry';

// import { type CalendarService, type DayTypeConfig, type PosterPeriodSection } from '../../types.js';

// /**
//  * Keep each period's three ordered day types together for both HiTouch writers.
//  *
//  * @param dayTypes - The day types to build sections from.
//  * @returns The sections.
//  */
// export function buildPeriodSections(dayTypes: DayTypeConfig[], properties: OperationPostersV1ExtractionProperties) {
// 	//

// 	//
// 	// Initialize sections map

// 	const sections = new Map<string, PosterPeriodSection>();

// 	// //
// 	// // Add services to sections

// 	// for (const service of Object.values(services)) {
// 	// 	//
// 	// 	// Get period and first date

// 	// 	const firstDate = service.dates[0];

// 	// 	//
// 	// 	// Initialize section if it doesn't exist yet

// 	// 	let section = sections.get(period.code);

// 	// 	if (!section) {
// 	// 		section = {
// 	// 			day_types: [...dayTypes].sort((a, b) => a.index - b.index).map(dayType => ({
// 	// 				...dayType,
// 	// 				_id: `${period.code}|${dayType._id}`,
// 	// 				service_ids: [],
// 	// 			})),
// 	// 			first_date: firstDate,
// 	// 			year_period: period,
// 	// 		};
// 	// 		sections.set(period.code, section);
// 	// 	}

// 	// 	//
// 	// 	// Add service to day type

// 	// 	const dayType = section.day_types.find(child => child.day_type === service.day_type);
// 	// 	if (!dayType) throw new Error(`Unknown day type ${service.day_type} for service ${service._id}.`);

// 	// 	dayType.service_ids.push(service._id);
// 	// }

// 	for (const date of Object.values(properties.template_dates)) {
// 		if (!date) continue;

// 		//
// 		// Get period and first date

// 		const firstDate = date.dates[0];

// 		//
// 		// Initialize section if it doesn't exist yet

// 	//
// 	// Return sorted sections

// 	const sortedSections = [...sections.values()].sort((a, b) => a.first_date - b.first_date || a.year_period.code.localeCompare(b.year_period.code));
// 	Logger.info({ message: `Built ${sortedSections.length} period sections for ${services.length} services.` });
// 	return sortedSections;
// }
