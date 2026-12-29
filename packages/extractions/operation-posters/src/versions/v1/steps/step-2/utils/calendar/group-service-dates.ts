// /* * */

// import { Logger } from '@tmlmobilidade/go-utils-telemetry';

// import { type DateGroup } from '../../types.js';

// /* * */

// export function groupServiceDates(serviceIds: Set<string>, datesByService: ReadonlyMap<string, ReadonlyMap<string, DateGroup>>): DateGroup[] {
// 	//

// 	//
// 	// Prepare date groups for each period and day type

// 	const groups = new Map<string, DateGroup>();

// 	//
// 	// Merge the source services' dates within each period and day type

// 	for (const serviceId of serviceIds) {
// 		const serviceGroups = datesByService.get(serviceId);
// 		if (!serviceGroups) throw new Error(`No active calendar dates for service_id ${serviceId}.`);

// 		for (const [key, serviceGroup] of serviceGroups) {
// 			let group = groups.get(key);
// 			if (!group) {
// 				group = { ...serviceGroup, dates: new Set() };
// 				groups.set(key, group);
// 			}
// 			for (const date of serviceGroup.dates) group.dates.add(date);
// 		}
// 	}

// 	//
// 	// Return date groups

// 	const dateGroups = [...groups.values()];

// 	if (dateGroups.length >= 5)
// 		Logger.info({ message: `Grouped ${dateGroups.length} date groups for ${serviceIds.size} services.` });

// 	return dateGroups;
// }
