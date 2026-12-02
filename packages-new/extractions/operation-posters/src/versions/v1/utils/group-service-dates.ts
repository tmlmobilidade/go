/* * */

import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type OperationPostersV1Tables } from '../types/context.js';
import { type DateGroup, type GtfsDate } from '../types/interfaces.js';

/* * */

export function groupServiceDates(activeDates: OperationPostersV1Tables['calendar_dates'], serviceIds: Set<string>, dates: ReadonlyMap<OperationalDateInt, GtfsDate>, datesByService: Map<string, DateGroup[]>): DateGroup[] {
	//

	//
	// A. Prepare date groups for each period and day type

	const groups = new Map<string, DateGroup>();

	//
	// B. Classify each source service once per plan calendar, then reuse its date groups

	for (const serviceId of serviceIds) {
		//
		// Get service groups for the service

		let serviceGroups = datesByService.get(serviceId);
		if (!serviceGroups) {
			const serviceDates = new Map<string, DateGroup>();
			for (const date of activeDates[serviceId]) {
				const metadata = dates.get(date);
				if (!metadata) throw new Error(`Date ${date} for service_id ${serviceId} has no generated date metadata.`);
				const key = `${metadata.year_period._id}|${metadata.day_type}`;
				let group = serviceDates.get(key);
				if (!group) {
					group = { ...metadata, dates: new Set() };
					serviceDates.set(key, group);
				}
				group.dates.add(date);
			}
			serviceGroups = [...serviceDates.values()];
			datesByService.set(serviceId, serviceGroups);
		}

		//
		// Add service groups to the date groups

		for (const serviceGroup of serviceGroups) {
			const key = `${serviceGroup.year_period._id}|${serviceGroup.day_type}`;
			let group = groups.get(key);
			if (!group) {
				group = { ...serviceGroup, dates: new Set() };
				groups.set(key, group);
			}
			for (const date of serviceGroup.dates) group.dates.add(date);
		}
	}

	//
	// Return date groups

	const dateGroups = [...groups.values()];
	Logger.info({ message: `Grouped ${dateGroups.length} date groups for ${serviceIds.size} services.` });
	return dateGroups;
}
