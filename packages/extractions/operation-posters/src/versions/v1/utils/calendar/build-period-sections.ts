/* * */

import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { DAY_TYPES } from '../../steps/step-2/day-types.js';
import { type CalendarService, type PosterPeriodSection } from '../../types/interfaces.js';

/**
 * Keep each period's three ordered day types together for both HiTouch writers.
 *
 * @param services - The calendar services to build sections from.
 * @returns The sections.
 */
export function buildPeriodSections(services: CalendarService[]): PosterPeriodSection[] {
	//

	//
	// Initialize sections map

	const sections = new Map<string, PosterPeriodSection>();

	//
	// Add services to sections

	for (const service of services) {
		//
		// Get period and first date

		const period = service.year_period;
		const firstDate = service.dates[0];

		//
		// Initialize section if it doesn't exist yet

		let section = sections.get(period.code);

		if (!section) {
			section = {
				day_types: [...DAY_TYPES].sort((a, b) => a.index - b.index).map(dayType => ({
					...dayType,
					_id: `${period.code}|${dayType._id}`,
					service_ids: [],
				})),
				first_date: firstDate,
				year_period: period,
			};
			sections.set(period.code, section);
		}

		//
		// Update section first date if needed

		if (firstDate < section.first_date) section.first_date = firstDate;

		//
		// Add service to day type

		const dayType = section.day_types.find(child => child.day_type === service.day_type);
		if (!dayType) throw new Error(`Unknown day type ${service.day_type} for service ${service._id}.`);

		dayType.service_ids.push(service._id);
	}

	//
	// Return sorted sections

	const sortedSections = [...sections.values()].sort((a, b) => a.first_date - b.first_date || a.year_period.code.localeCompare(b.year_period.code));
	Logger.info({ message: `Built ${sortedSections.length} period sections for ${services.length} services.` });
	return sortedSections;
}
