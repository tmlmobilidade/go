/* * */

import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchCalendarAssignmentsExt } from '../../../gtfs-types/calendar-assignments-ext/calendar-assignments-ext.js';
import { type OperationPostersV1Context } from '../../context/type.js';
import { type PosterPeriodSection } from '../../../types/interfaces.js';
import { yieldToEventLoop } from '../../../utils/yield-to-event-loop.js';

/* * */

export async function exportCalendarAssignmentsExtFile(stepsContext: OperationPostersV1Context, sections: PosterPeriodSection[]) {
	//

	//
	// Assign each rebuilt service to its matching day type

	let exportedRows = 0;

	//
	// Export calendar_assignmentsExt.txt file

	for (const section of sections) {
		for (const dayType of section.day_types) {
			for (const serviceId of dayType.service_ids) {
				const assignment: GtfsHitouchCalendarAssignmentsExt = { day_type_id: dayType._id, service_id: serviceId };

				await stepsContext.step_2.writers.calendar_assignments_ext.write(assignment);
				await yieldToEventLoop(++exportedRows);
			}
		}
	}

	//
	// Flush calendar_assignmentsExt.txt when assignments exist

	if (exportedRows) {
		await stepsContext.step_2.writers.calendar_assignments_ext.flush();
	}

	Logger.info({ message: exportedRows ? 'Exported calendar_assignmentsExt.txt file.' : 'Skipped calendar_assignmentsExt.txt file because no assignments were found.' });
}
