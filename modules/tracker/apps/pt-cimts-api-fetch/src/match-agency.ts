/* * */

import { type Ride } from '@tmlmobilidade/go-types-operation';
import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { type PtCimtsAgencyId, PtCimtsAgencyIdSchema } from '@tmlmobilidade/go-types-vehicle-events';
import { type Dates } from '@tmlmobilidade/go-utils-dates';

/* * */

export type CandidateRide = Pick<Ride, 'agency_id' | 'operational_date' | 'start_time_scheduled' | 'trip_id'>;

export type RideMatch = { serviceDate: OperationalDateInt } | { window: Dates['std_window'] };

/* * */

export function matchAgency(match: RideMatch, ridesForTrip: CandidateRide[]): 'ambiguous' | 'unmatched' | PtCimtsAgencyId {
	//

	let agencyId: PtCimtsAgencyId | undefined;

	//
	// Apply the event's service date or time window to each candidate ride.

	for (const ride of ridesForTrip) {
		const matches = 'serviceDate' in match
			? ride.operational_date === match.serviceDate
			: ride.start_time_scheduled >= match.window.start && ride.start_time_scheduled <= match.window.end;

		if (!matches) continue;

		const candidate = PtCimtsAgencyIdSchema.safeParse(ride.agency_id);

		if (!candidate.success) continue;

		//
		// Multiple rides from the same agency still resolve to one agency.

		if (agencyId && candidate.data !== agencyId) return 'ambiguous';

		agencyId = candidate.data;
	}

	return agencyId ?? 'unmatched';

	//
}
