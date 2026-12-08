/* * */

import { type Filter, type WithId } from '@tmlmobilidade/go-clients-mongo';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { ptCimtsVehicleEventCollections } from '@tmlmobilidade/go-interfaces-rawdb';
import { type Ride } from '@tmlmobilidade/go-types-operation';
import { type OperationalDateInt, OperationalDateIntSchema, type UnixMilliseconds, UnixMillisecondsSchema } from '@tmlmobilidade/go-types-shared';
import { type PtCimtsAgencyId, PtCimtsAgencyIdSchema, type RawVehicleEventPtCimtsV1, RawVehicleEventPtCimtsV1PayloadSchema } from '@tmlmobilidade/go-types-vehicle-events';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { runOnInterval } from '@tmlmobilidade/go-utils-exec';
import { Logger, Timer } from '@tmlmobilidade/go-utils-telemetry';
import { decodeGtfsRtFeed } from '@tmlmobilidade/gtfs-rt';
import { createHash } from 'node:crypto';

import { type CandidateRide, matchAgency, type RideMatch } from './match-agency.js';

/* * */

interface MatchableEvent {
	createdAt: UnixMilliseconds
	entityId: string
	match: RideMatch
	payload: RawVehicleEventPtCimtsV1['payload']
}

/* * */

const { PT_CIMTS_VEHICLE_EVENTS_PASSWORD, PT_CIMTS_VEHICLE_EVENTS_URL, PT_CIMTS_VEHICLE_EVENTS_USERNAME } = process.env;

if (!PT_CIMTS_VEHICLE_EVENTS_URL || !PT_CIMTS_VEHICLE_EVENTS_USERNAME || !PT_CIMTS_VEHICLE_EVENTS_PASSWORD) {
	throw new Error('Set PT_CIMTS_VEHICLE_EVENTS_URL, PT_CIMTS_VEHICLE_EVENTS_USERNAME and PT_CIMTS_VEHICLE_EVENTS_PASSWORD.');
}

const feedUrl = new URL(PT_CIMTS_VEHICLE_EVENTS_URL);

if (feedUrl.protocol !== 'https:') throw new Error('The Tâmega e Sousa feed URL must use HTTPS.');

const authorization = `Basic ${Buffer.from(`${PT_CIMTS_VEHICLE_EVENTS_USERNAME}:${PT_CIMTS_VEHICLE_EVENTS_PASSWORD}`).toString('base64')}`;

/* * */

async function findRidesByTrip(events: MatchableEvent[]) {
	//

	//
	// Collect the trip IDs and service dates for a single GoDB query.
	// A shared time range covers events that arrived without a service date.

	const tripIds = new Set<string>();
	const serviceDates = new Set<OperationalDateInt>();
	let window: Dates['std_window'] | undefined;

	for (const { match, payload } of events) {
		tripIds.add(payload.vehicle.trip.trip_id);

		if ('serviceDate' in match) {
			serviceDates.add(match.serviceDate);
		} else if (!window) {
			window = { ...match.window };
		} else {
			if (match.window.start < window.start) window.start = match.window.start;
			if (match.window.end > window.end) window.end = match.window.end;
		}
	}

	const ridesByTrip = new Map<string, CandidateRide[]>();

	if (!tripIds.size) return ridesByTrip;

	//
	// Select candidate rides from the four agencies. The agency match
	// applies each event's exact service date or time window afterward.

	const schedules: Filter<WithId<Ride>>[] = [];

	if (serviceDates.size) schedules.push({ operational_date: { $in: [...serviceDates] } });
	if (window) schedules.push({ start_time_scheduled: { $gte: window.start, $lte: window.end } });

	const collection = await goDb.operation.rides.getCollection();

	const rides = collection.find<CandidateRide>({
		$or: schedules,
		agency_id: { $in: PtCimtsAgencyIdSchema.options },
		trip_id: { $in: [...tripIds] },
	}, { projection: { _id: 0, agency_id: 1, operational_date: 1, start_time_scheduled: 1, trip_id: 1 } });

	//
	// Group candidates by trip ID for the per-event match.

	for await (const ride of rides) {
		const tripRides = ridesByTrip.get(ride.trip_id) ?? [];
		tripRides.push(ride);
		ridesByTrip.set(ride.trip_id, tripRides);
	}

	return ridesByTrip;

	//
}

/* * */

async function main() {
	//

	const timer = new Timer();

	//
	// Fetch and decode the bundled GTFS-RT Vehicle Positions feed.

	const response = await fetch(feedUrl, {
		headers: { authorization },
		redirect: 'error',
		signal: AbortSignal.timeout(10_000),
	});

	if (!response.ok) throw new Error(`Tâmega e Sousa feed request failed with HTTP ${response.status}.`);

	const feed = await decodeGtfsRtFeed(await response.arrayBuffer());
	const receivedAt = Dates.now('utc').unix_milliseconds;

	//
	// Validate vehicle positions and prepare the service date or time
	// window needed to match each trip to a ride.

	const skipped = { ambiguous: 0, invalid: 0, missingTripId: 0, unmatched: 0 };
	const matchableEvents: MatchableEvent[] = [];

	for (const entity of feed.entity ?? []) {
		if (!entity.vehicle) continue;

		if (!entity.vehicle.trip?.trip_id) {
			skipped.missingTripId++;
			continue;
		}

		const payload = RawVehicleEventPtCimtsV1PayloadSchema.safeParse({ header: feed.header, vehicle: entity.vehicle });
		const timestamp = entity.vehicle.timestamp ?? feed.header.timestamp;
		const createdAt = UnixMillisecondsSchema.safeParse(timestamp * 1_000);
		const startDate = OperationalDateIntSchema.nullish().safeParse(entity.vehicle.trip.start_date);

		if (!entity.id || !payload.success || !createdAt.success || !startDate.success) {
			skipped.invalid++;
			continue;
		}

		matchableEvents.push({
			createdAt: createdAt.data,
			entityId: entity.id,
			match: startDate.data == null
				? { window: Dates.fromUnixMilliseconds(createdAt.data).std_window }
				: { serviceDate: startDate.data },
			payload: payload.data,
		});
	}

	//
	// Resolve the agency from the candidate rides and group the raw
	// documents by their destination collection.

	const ridesByTrip = await findRidesByTrip(matchableEvents);
	const eventsByAgency = new Map<PtCimtsAgencyId, RawVehicleEventPtCimtsV1[]>();

	for (const event of matchableEvents) {
		const agencyId = matchAgency(event.match, ridesByTrip.get(event.payload.vehicle.trip.trip_id) ?? []);

		if (agencyId === 'ambiguous' || agencyId === 'unmatched') {
			skipped[agencyId]++;
			continue;
		}

		//
		// Hash the agency, event time, entity ID, and vehicle payload
		// to deduplicate repeat polls.

		const id = createHash('sha256')
			.update(JSON.stringify({
				agency_id: agencyId,
				created_at: event.createdAt,
				entity_id: event.entityId,
				vehicle: event.payload.vehicle,
			}))
			.digest('hex');

		const agencyEvents = eventsByAgency.get(agencyId) ?? [];

		agencyEvents.push({
			_id: id,
			agency_id: agencyId,
			created_at: event.createdAt,
			entity_id: event.entityId,
			payload: event.payload,
			received_at: receivedAt,
			version: 'pt-cimts-v1',
		});

		eventsByAgency.set(agencyId, agencyEvents);
	}

	//
	// Insert new events into each agency's RawDB collection and preserve
	// the original receipt time when a later poll returns the same event.

	let saved = 0;

	for (const [agencyId, events] of eventsByAgency) {
		try {
			const result = await ptCimtsVehicleEventCollections[agencyId].bulkWrite(events.map(event => ({
				updateOne: {
					filter: { _id: event._id },
					update: { $setOnInsert: event },
					upsert: true,
				},
			})), { ordered: false });

			saved += result.upsertedCount;
		} catch (error) {
			Logger.error({ error, message: `Tâmega e Sousa RawDB write failed for ${agencyId}.` });
		}
	}

	Logger.info({ message: `Tâmega e Sousa saved ${saved} events in ${timer.get()}. Skipped ${skipped.missingTripId} missing trip IDs, ${skipped.unmatched} unmatched, ${skipped.ambiguous} ambiguous, ${skipped.invalid} invalid.` });

	//
}

/* * */

await runOnInterval(main, { intervalMs: '10s' });
