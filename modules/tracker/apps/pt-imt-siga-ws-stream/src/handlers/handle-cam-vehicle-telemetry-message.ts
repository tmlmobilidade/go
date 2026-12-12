/* * */

import { imtSigaCamWriter } from '@/utils/writers.js';
import { type HashableRawVehicleEvent, type RawVehicleEventPtImtSigaCamV1, type RawVehicleEventPtImtSigaCamV1PayloadVehicleTelemetry, RawVehicleEventPtImtSigaCamV1PayloadVehicleTelemetrySchema, RawVehicleEventPtImtSigaCamV1Schema } from '@tmlmobilidade/go-types-vehicle-events';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';
import crypto from 'node:crypto';

import { SIGA_DATE_FORMAT, type WebSocketSubscriptionConfig } from '../configs.js';
import { messagesCache } from '../utils/messages-cache.js';

/* * */

export async function handleCamVehicleTelemetryMessage(config: WebSocketSubscriptionConfig, stompFrameBody: string) {
	//

	//
	// Receive and decode the provider's JSON message.

	let decodedSourceVehicleMessage: unknown;

	try {
		decodedSourceVehicleMessage = JSON.parse(stompFrameBody);
	} catch (error) {
		Logger.error({ error, message: `Received an invalid JSON for ${config.destination}.` });
		return;
	}

	//
	// Validate the message against the schema for its operator and subscription.

	let validatedSourceVehicleMessage: RawVehicleEventPtImtSigaCamV1PayloadVehicleTelemetry;

	try {
		validatedSourceVehicleMessage = RawVehicleEventPtImtSigaCamV1PayloadVehicleTelemetrySchema.parse(decodedSourceVehicleMessage);
	} catch (error) {
		Logger.error({ error, message: `Discarded an invalid ${config.subscriptionType} message for operator ${config.operatorId}.` });
		return;
	}

	//
	// Prepare the timestamps for the raw vehicle event
	// and cache the latest messages for this operator and vehicle.

	const createdAtUnixMilliseconds = Dates
		.fromFormat(validatedSourceVehicleMessage.last_message_datetime, SIGA_DATE_FORMAT, 'Europe/Lisbon')
		.unix_milliseconds;

	let cachedVehicleTelemetryMessage = messagesCache.cachedCamVehicleTelemetryMessages.get(validatedSourceVehicleMessage.vehicle_number);

	if (!cachedVehicleTelemetryMessage) {
		messagesCache.cachedCamVehicleTelemetryMessages.set(validatedSourceVehicleMessage.vehicle_number, validatedSourceVehicleMessage);
		cachedVehicleTelemetryMessage = validatedSourceVehicleMessage;
	}

	//
	// Retrieve the latest vehicle telemetry message for this vehicle.
	// Exit if no message is found.

	const cachedVehicleStateMessage = messagesCache.cachedCamVehicleStateMessages.get(validatedSourceVehicleMessage.vehicle_number);

	if (!cachedVehicleStateMessage) {
		Logger.error({ message: `No vehicle state message found for vehicle ${validatedSourceVehicleMessage.vehicle_number}.` });
		return;
	}

	//
	// Setup the payload for the raw vehicle event.

	const hashableRawEvent: HashableRawVehicleEvent<RawVehicleEventPtImtSigaCamV1> = {
		agency_id: 'GFQYB',
		created_at: createdAtUnixMilliseconds,
		entity_id: String(cachedVehicleTelemetryMessage.vehicle_number),
		payload: {
			vehicle_state: cachedVehicleStateMessage,
			vehicle_telemetry: cachedVehicleTelemetryMessage,
		},
		version: 'pt-imt-siga-cam-v1',
	};

	const hashableRawEventId = crypto
		.createHash('sha256')
		.update(JSON.stringify(hashableRawEvent))
		.digest('hex');

	//
	// Validate the final document and write it to the database.

	let validatedRawVehicleEvent: RawVehicleEventPtImtSigaCamV1;

	try {
		validatedRawVehicleEvent = RawVehicleEventPtImtSigaCamV1Schema.parse({
			...hashableRawEvent,
			_id: hashableRawEventId,
			received_at: Dates.now('utc').unix_milliseconds,
		});
	} catch (error) {
		Logger.error({ error, message: `Failed to insert document "${hashableRawEventId}" -> ${error.issues.map(issue => `${issue.path.join('.') || '<root>'}: ${issue.message}`).join('; ')}` });
		return;
	}

	await imtSigaCamWriter.write(validatedRawVehicleEvent);

	//
	// Report the successful insertion of the raw vehicle event.
	// telemetry uptime push
}
