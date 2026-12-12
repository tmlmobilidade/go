/* * */

import { rawDb } from '@tmlmobilidade/go-interfaces-rawdb';
import { RawVehicleEventPtImtSigaCamV1Schema, RawVehicleEventPtImtSigaCamV1VehicleStateSchema, RawVehicleEventPtImtSigaCamV1VehicleTelemetrySchema, RawVehicleEventPtImtSigaHfV1Schema, RawVehicleEventPtImtSigaHfV1VehicleStateSchema, RawVehicleEventPtImtSigaHfV1VehicleTelemetrySchema, RawVehicleEventPtImtSigaRodoesteV1Schema, RawVehicleEventPtImtSigaRodoesteV1VehicleStateSchema, RawVehicleEventPtImtSigaRodoesteV1VehicleTelemetrySchema } from '@tmlmobilidade/go-types-vehicle-events';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';
import { createHash } from 'node:crypto';
import { z, type ZodType } from 'zod';

/* * */

export interface SigaSubscription {
	agencyId: '4R614' | 'GFQYB' | 'REUCE'
	destination: string
	operatorId: 1 | 2 | 3
	stream: 'vehicle_state' | 'vehicle_telemetry'
	version: 'pt-imt-siga-cam-v1' | 'pt-imt-siga-hf-v1' | 'pt-imt-siga-rodoeste-v1'
}

/* * */

type SigaSourceVehicleMessage =
  | z.infer<typeof RawVehicleEventPtImtSigaCamV1VehicleStateSchema>
  | z.infer<typeof RawVehicleEventPtImtSigaCamV1VehicleTelemetrySchema>
  | z.infer<typeof RawVehicleEventPtImtSigaHfV1VehicleStateSchema>
  | z.infer<typeof RawVehicleEventPtImtSigaHfV1VehicleTelemetrySchema>
  | z.infer<typeof RawVehicleEventPtImtSigaRodoesteV1VehicleStateSchema>
  | z.infer<typeof RawVehicleEventPtImtSigaRodoesteV1VehicleTelemetrySchema>;

/* * */

export async function handleSigaMessage(sigaSubscription: SigaSubscription, stompFrameBody: string) {
	//

	//
	// Receive and decode the provider's JSON message.

	let decodedSourceVehicleMessage: unknown;

	try {
		decodedSourceVehicleMessage = JSON.parse(stompFrameBody) as unknown;
	} catch (invalidJsonError) {
		Logger.error({ error: invalidJsonError, message: `SIGA received invalid JSON for ${sigaSubscription.destination}.` });
		return;
	}

	//
	// Validate the message against the schema for its operator and subscription.

	let sourceVehicleMessageSchema: null | ZodType<SigaSourceVehicleMessage> = null;

	switch (sigaSubscription.operatorId) {
		case 1:
			sourceVehicleMessageSchema = sigaSubscription.stream === 'vehicle_state'
				? RawVehicleEventPtImtSigaHfV1VehicleStateSchema
				: RawVehicleEventPtImtSigaHfV1VehicleTelemetrySchema;
			break;
		case 2:
			sourceVehicleMessageSchema = sigaSubscription.stream === 'vehicle_state'
				? RawVehicleEventPtImtSigaCamV1VehicleStateSchema
				: RawVehicleEventPtImtSigaCamV1VehicleTelemetrySchema;
			break;
		case 3:
			sourceVehicleMessageSchema = sigaSubscription.stream === 'vehicle_state'
				? RawVehicleEventPtImtSigaRodoesteV1VehicleStateSchema
				: RawVehicleEventPtImtSigaRodoesteV1VehicleTelemetrySchema;
			break;
	}

	if (!sourceVehicleMessageSchema) {
		Logger.error({ message: `SIGA discarded an invalid ${sigaSubscription.stream} message for operator ${sigaSubscription.operatorId}.` });
		return;
	}

	const validatedSourceVehicleMessage = sourceVehicleMessageSchema.safeParse(decodedSourceVehicleMessage);

	if (!validatedSourceVehicleMessage.success) {
		Logger.error({ message: `SIGA discarded an invalid ${sigaSubscription.stream} message for operator ${sigaSubscription.operatorId}.` });
		return;
	}

	//
	// Create the raw vehicle event.

	const receivedAtUnixMilliseconds = Dates.now('utc').unix_milliseconds;

	const hashableRawVehicleEvent = {
		agency_id: sigaSubscription.agencyId,
		created_at: receivedAtUnixMilliseconds,
		entity_id: String(validatedSourceVehicleMessage.data.vehicle_number),
		payload: {
			vehicle_state: sigaSubscription.stream === 'vehicle_state' ? validatedSourceVehicleMessage.data : null,
			vehicle_telemetry: sigaSubscription.stream === 'vehicle_telemetry' ? validatedSourceVehicleMessage.data : null,
		},
		version: sigaSubscription.version,
	};

	const rawVehicleEventId = createHash('sha256')
		.update(JSON.stringify(hashableRawVehicleEvent))
		.digest('hex');

	const rawVehicleEvent = {
		...hashableRawVehicleEvent,
		_id: rawVehicleEventId,
		received_at: receivedAtUnixMilliseconds,
	};

	//
	// Save the event immediately to its operator-specific collection.

	switch (rawVehicleEvent.version) {
		case 'pt-imt-siga-cam-v1': {
			const validatedRawVehicleEvent = RawVehicleEventPtImtSigaCamV1Schema.safeParse(rawVehicleEvent);
			if (!validatedRawVehicleEvent.success) {
				Logger.error({ message: `SIGA discarded an invalid ${sigaSubscription.stream} message for operator ${sigaSubscription.operatorId}.` });
				return;
			}
			await rawDb.vehicleEvents.ptImtSigaCam.insertOne(validatedRawVehicleEvent.data);
			break;
		}
		case 'pt-imt-siga-hf-v1': {
			const validatedRawVehicleEvent = RawVehicleEventPtImtSigaHfV1Schema.safeParse(rawVehicleEvent);
			if (!validatedRawVehicleEvent.success) {
				Logger.error({ message: `SIGA discarded an invalid ${sigaSubscription.stream} message for operator ${sigaSubscription.operatorId}.` });
				return;
			}
			await rawDb.vehicleEvents.ptImtSigaHf.insertOne(validatedRawVehicleEvent.data);
			break;
		}
		case 'pt-imt-siga-rodoeste-v1': {
			const validatedRawVehicleEvent = RawVehicleEventPtImtSigaRodoesteV1Schema.safeParse(rawVehicleEvent);
			if (!validatedRawVehicleEvent.success) {
				Logger.error({ message: `SIGA discarded an invalid ${sigaSubscription.stream} message for operator ${sigaSubscription.operatorId}.` });
				return;
			}
			await rawDb.vehicleEvents.ptImtSigaRodoeste.insertOne(validatedRawVehicleEvent.data);
			break;
		}
	}
}
