/* * */

import { RawVehicleEventPtCimbalV1Schema } from '@tmlmobilidade/go-types-vehicle-events';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { parseFeed, parseFeedResponse } from '../src/parse-feed.js';

/* * */

const header = { GtfsRealtimeVersion: '2.0', Timestamp: 1796903433, incrementality: 0 };
const position = {
	Id: '8107_1_15_2026-12-10 11:00:00_65|7|15|0|529|11:00',
	IsDeleted: false,
	Vehicle: {
		CurrentStatus: 2,
		Position: { Bearing: 0, Latitude: 37.9386, Longitude: -7.601, Odometer: 0, Speed: 0 },
		StopId: '_933',
		Timestamp: 1796903351,
		Trip: { RouteId: '15', StartDate: '', TripId: '65_7_15_0_529_11:00' },
		Vehicle: { Id: '8107', Label: '8107' },
	},
};
const receivedAt = RawVehicleEventPtCimbalV1Schema.shape.received_at.parse(1796903435000);

/* * */

test('reads CIMBAL JSON vehicle positions and keeps the event ID across repeat polls', async () => {
	const { events, skipped } = await parseFeedResponse(Response.json({ Entities: [position], Header: header }), receivedAt);
	assert.equal(skipped, 0);
	assert.equal(events.length, 1);

	const event = RawVehicleEventPtCimbalV1Schema.parse(events[0]);
	assert.equal(event.agency_id, 'UMJRB');
	assert.equal(event.created_at, 1796903351000);
	assert.equal(event.entity_id, position.Id);
	assert.deepEqual(event.payload, { header, vehicle: position.Vehicle });

	const repolled = parseFeed({ Entities: [position], Header: { ...header, Timestamp: 1796903443 } }, receivedAt);
	assert.equal(repolled.events[0]?._id, event._id);
});

test('reads a GTFS-Realtime protobuf response with a vehicle and a deleted entity', async (t) => {
	const proto = await readFile(new URL('../../../../../assets/gtfs/gtfs-realtime.proto', import.meta.url), 'utf8');
	t.mock.method(globalThis, 'fetch', async () => new Response(proto));

	const bytes = Buffer.from('Cg0KAzIuMBAAGImk6tgGEkgKBDgxMDciQAoXChM2NV83XzE1XzBfNTI5XzExOjAwGgASDw0gwRdCFWQ788AtAAAAACACKLej6tgGOgRfOTMzQgYKBDgxMDcSCAoEODExNxAB', 'base64');
	const response = new Response(bytes, { headers: { 'Content-Type': 'application/octet-stream' } });
	const { events, skipped } = await parseFeedResponse(response, receivedAt);

	assert.equal(skipped, 1);
	assert.equal(events.length, 1);
	const event = RawVehicleEventPtCimbalV1Schema.parse(events[0]);
	assert.equal(event.agency_id, 'UMJRB');
	assert.equal(event.created_at, 1796903351000);
	assert.equal(event.payload.vehicle.CurrentStatus, 2);
	assert.equal(event.payload.vehicle.Trip.TripId, position.Vehicle.Trip.TripId);
	assert.equal(event.payload.vehicle.Vehicle.Id, '8107');
	assert.equal(event.payload.vehicle.StopId, '_933');
	assert.equal(event.payload.vehicle.Position.Speed, 0);
});

test('uses the feed timestamp when needed and skips deleted or invalid positions', () => {
	const { events, skipped } = parseFeed({
		Entities: [
			{ ...position, Vehicle: { ...position.Vehicle, Timestamp: null } },
			{ ...position, IsDeleted: true },
			{ ...position, Vehicle: null },
			{ ...position, Vehicle: { ...position.Vehicle, Position: { Latitude: 99, Longitude: -7.601 } } },
		],
		Header: header,
	}, receivedAt);

	assert.equal(skipped, 3);
	assert.equal(events.length, 1);
	assert.equal(events[0]?.created_at, 1796903433000);
});
