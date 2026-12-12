/* * */

import {
	type RawVehicleEventPtImtSigaCamV1,
	RawVehicleEventPtImtSigaCamV1Schema,
	type RawVehicleEventPtImtSigaHfV1,
	RawVehicleEventPtImtSigaHfV1Schema,
	type RawVehicleEventPtImtSigaRodoesteV1,
	RawVehicleEventPtImtSigaRodoesteV1Schema,
} from '@tmlmobilidade/go-types-vehicle-events';
import { createHash } from 'node:crypto';
import { type ZodType } from 'zod';

import { type SigaSubscription } from './stomp.js';

/* * */

// This internal union keeps routing concise without merging operator schema definitions.
export type RawSigaVehicleEvent =
  | RawVehicleEventPtImtSigaCamV1
  | RawVehicleEventPtImtSigaHfV1
  | RawVehicleEventPtImtSigaRodoesteV1;

/* * */

function getVehicleNumber(input: unknown) {
	if (typeof input !== 'object' || input === null || Array.isArray(input)) return null;

	const vehicleNumber = (input as Record<string, unknown>).vehicle_number;

	return typeof vehicleNumber === 'number' || typeof vehicleNumber === 'string'
		? String(vehicleNumber)
		: null;
}

function createEvent<T extends RawSigaVehicleEvent>(schema: ZodType<T>, subscription: SigaSubscription, input: unknown, receivedAt: number) {
	const entityId = getVehicleNumber(input);
	if (entityId === null) return null;

	const hashable = {
		agency_id: subscription.agencyId,
		created_at: receivedAt,
		entity_id: entityId,
		payload: {
			vehicle_state: subscription.stream === 'vehicle_state' ? input : null,
			vehicle_telemetry: subscription.stream === 'vehicle_telemetry' ? input : null,
		},
		version: subscription.version,
	};
	const _id = createHash('sha256')
		.update(JSON.stringify(hashable))
		.digest('hex');
	// Validate the envelope while retaining the untouched broker message under its stream key.
	const parsed = schema.safeParse({
		...hashable,
		_id,
		received_at: receivedAt,
	});

	return parsed.success ? parsed.data : null;
}

export function createRawSigaEvent(subscription: SigaSubscription, input: unknown, receivedAt: number): null | RawSigaVehicleEvent {
	// Operator identity selects the matching versioned schema and RawDB collection.
	switch (subscription.operatorId) {
		case 1:
			return createEvent(RawVehicleEventPtImtSigaHfV1Schema, subscription, input, receivedAt);
		case 2:
			return createEvent(RawVehicleEventPtImtSigaCamV1Schema, subscription, input, receivedAt);
		case 3:
			return createEvent(RawVehicleEventPtImtSigaRodoesteV1Schema, subscription, input, receivedAt);
	}
}
