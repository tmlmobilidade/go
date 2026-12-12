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

//
// Keep routing concise without merging operator schema definitions.

export type RawSigaVehicleEvent =
  | RawVehicleEventPtImtSigaCamV1
  | RawVehicleEventPtImtSigaHfV1
  | RawVehicleEventPtImtSigaRodoesteV1;

/* * */

function getVehicleEntityId(sourceVehicleMessage: unknown) {
	if (typeof sourceVehicleMessage !== 'object' || sourceVehicleMessage === null || Array.isArray(sourceVehicleMessage)) return null;

	const sourceVehicleNumber = (sourceVehicleMessage as Record<string, unknown>).vehicle_number;

	return typeof sourceVehicleNumber === 'number' || typeof sourceVehicleNumber === 'string'
		? String(sourceVehicleNumber)
		: null;
}

function createOperatorRawVehicleEvent<TRawVehicleEvent extends RawSigaVehicleEvent>(rawVehicleEventSchema: ZodType<TRawVehicleEvent>, sigaSubscription: SigaSubscription, sourceVehicleMessage: unknown, receivedAtUnixMilliseconds: number) {
	//

	const vehicleEntityId = getVehicleEntityId(sourceVehicleMessage);
	if (vehicleEntityId === null) return null;

	const hashableRawVehicleEvent = {
		agency_id: sigaSubscription.agencyId,
		created_at: receivedAtUnixMilliseconds,
		entity_id: vehicleEntityId,
		payload: {
			vehicle_state: sigaSubscription.stream === 'vehicle_state' ? sourceVehicleMessage : null,
			vehicle_telemetry: sigaSubscription.stream === 'vehicle_telemetry' ? sourceVehicleMessage : null,
		},
		version: sigaSubscription.version,
	};

	const rawVehicleEventId = createHash('sha256')
		.update(JSON.stringify(hashableRawVehicleEvent))
		.digest('hex');

	//
	// Validate the envelope while retaining the untouched broker message under its stream key.

	const parsedRawVehicleEvent = rawVehicleEventSchema.safeParse({
		...hashableRawVehicleEvent,
		_id: rawVehicleEventId,
		received_at: receivedAtUnixMilliseconds,
	});

	return parsedRawVehicleEvent.success ? parsedRawVehicleEvent.data : null;
}

/**
 * Creates a raw Siga vehicle event from a source vehicle message.
 * @param sigaSubscription The Siga subscription configuration.
 * @param sourceVehicleMessage The source vehicle message from the Siga subscription.
 * @param receivedAtUnixMilliseconds The Unix timestamp in milliseconds when the message was received.
 * @returns The raw Siga vehicle event or null if the message is invalid.
 */
export function createRawSigaVehicleEvent(sigaSubscription: SigaSubscription, sourceVehicleMessage: unknown, receivedAtUnixMilliseconds: number): null | RawSigaVehicleEvent {
	switch (sigaSubscription.operatorId) {
		case 1:
			return createOperatorRawVehicleEvent(RawVehicleEventPtImtSigaHfV1Schema, sigaSubscription, sourceVehicleMessage, receivedAtUnixMilliseconds);
		case 2:
			return createOperatorRawVehicleEvent(RawVehicleEventPtImtSigaCamV1Schema, sigaSubscription, sourceVehicleMessage, receivedAtUnixMilliseconds);
		case 3:
			return createOperatorRawVehicleEvent(RawVehicleEventPtImtSigaRodoesteV1Schema, sigaSubscription, sourceVehicleMessage, receivedAtUnixMilliseconds);
	}
}
