/* * */

import { GtfsRtVehicleStopStatusValues } from '@tmlmobilidade/go-types-gtfs-rt';
import { type RawVehicleEventPtCimbalV1, RawVehicleEventPtCimbalV1PayloadSchema, RawVehicleEventPtCimbalV1Schema } from '@tmlmobilidade/go-types-vehicle-events';
import { decodeGtfsRtFeed } from '@tmlmobilidade/gtfs-rt';
import { createHash } from 'node:crypto';
import { z } from 'zod';

/* * */

const FeedSchema = z.object({
	Entities: z.array(z.unknown()),
	Header: RawVehicleEventPtCimbalV1PayloadSchema.shape.header,
});

const EntitySchema = z.object({
	Id: z.string().min(1),
	IsDeleted: z.boolean().optional(),
	Vehicle: RawVehicleEventPtCimbalV1PayloadSchema.shape.vehicle,
});

/* * */

export async function parseFeedResponse(response: Response, receivedAt: RawVehicleEventPtCimbalV1['received_at']) {
	const bytes = await response.arrayBuffer();
	const text = new TextDecoder().decode(bytes);

	// Match a JSON object and its first key. A protobuf feed can start with
	// a newline byte followed by a header length that looks like an opening brace.
	if (/^\s*\{\s*["}]/.test(text)) {
		const data: unknown = JSON.parse(text);
		return parseFeed(data, receivedAt);
	}

	const feed = await decodeGtfsRtFeed(bytes);
	return parseFeed({
		Entities: (feed.entity ?? []).map((entity) => {
			const { vehicle } = entity;
			return {
				Id: entity.id,
				IsDeleted: 'is_deleted' in entity && entity.is_deleted === true,
				Vehicle: vehicle && {
					congestion_level: vehicle.congestion_level,
					CurrentStatus: vehicle.current_status == null ? undefined : GtfsRtVehicleStopStatusValues.indexOf(vehicle.current_status),
					CurrentStopSequence: vehicle.current_stop_sequence,
					occupancy_status: vehicle.occupancy_status,
					Position: vehicle.position && {
						Bearing: vehicle.position.bearing,
						Latitude: vehicle.position.latitude,
						Longitude: vehicle.position.longitude,
						Odometer: vehicle.position.odometer,
						Speed: vehicle.position.speed,
					},
					StopId: vehicle.stop_id,
					Timestamp: vehicle.timestamp,
					Trip: vehicle.trip && {
						DirectionId: vehicle.trip.direction_id,
						RouteId: vehicle.trip.route_id,
						schedule_relationship: vehicle.trip.schedule_relationship,
						StartDate: vehicle.trip.start_date,
						StartTime: vehicle.trip.start_time,
						TripId: vehicle.trip.trip_id,
					},
					Vehicle: vehicle.vehicle && {
						Id: vehicle.vehicle.id,
						Label: vehicle.vehicle.label,
						LicensePlate: vehicle.vehicle.license_plate,
					},
				},
			};
		}),
		Header: {
			GtfsRealtimeVersion: feed.header.gtfs_realtime_version,
			incrementality: feed.header.incrementality,
			Timestamp: feed.header.timestamp,
		},
	}, receivedAt);
}

/* * */

export function parseFeed(data: unknown, receivedAt: RawVehicleEventPtCimbalV1['received_at']) {
	const feed = FeedSchema.parse(data);
	const events: RawVehicleEventPtCimbalV1[] = [];
	let skipped = 0;

	for (const entity of feed.Entities) {
		const parsed = EntitySchema.safeParse(entity);

		if (!parsed.success || parsed.data.IsDeleted) {
			skipped++;
			continue;
		}

		const { Id: entityId, Vehicle: vehicle } = parsed.data;
		const timestamp = vehicle.Timestamp ?? feed.Header.Timestamp;
		const createdAt = RawVehicleEventPtCimbalV1Schema.shape.created_at.safeParse((timestamp ?? 0) * 1_000);

		if (!createdAt.success) {
			skipped++;
			continue;
		}

		// Exclude the feed header and receipt time so repeat polls keep the same ID.
		const id = createHash('sha256')
			.update(JSON.stringify({ created_at: createdAt.data, entity_id: entityId, vehicle }))
			.digest('hex');

		events.push({
			_id: id,
			agency_id: 'UMJRB',
			created_at: createdAt.data,
			entity_id: entityId,
			payload: { header: feed.Header, vehicle },
			received_at: receivedAt,
			version: 'pt-cimbal-v1',
		});
	}

	return { events, skipped };
}
