/* * */

import { imtSigaRodoesteWriter } from '@/utils/writers.js';
import { type HashableRawVehicleEvent, type RawVehicleEventPtImtSigaRodoesteV1, type RawVehicleEventPtImtSigaRodoesteV1PayloadVehicleState, RawVehicleEventPtImtSigaRodoesteV1PayloadVehicleStateSchema, RawVehicleEventPtImtSigaRodoesteV1Schema } from '@tmlmobilidade/go-types-vehicle-events';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';
import crypto from 'node:crypto';

import { SIGA_DATE_FORMAT, type WebSocketSubscriptionConfig } from '../configs.js';
import { messagesCache } from '../utils/messages-cache.js';

/* * */

export async function handleRodoesteVehicleStateMessage(config: WebSocketSubscriptionConfig, stompFrameBody: string) {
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

	let validatedSourceVehicleMessage: RawVehicleEventPtImtSigaRodoesteV1PayloadVehicleState;

	try {
		validatedSourceVehicleMessage = RawVehicleEventPtImtSigaRodoesteV1PayloadVehicleStateSchema.parse(decodedSourceVehicleMessage);
	} catch (error) {
		Logger.error({ error, message: `Discarded an invalid ${config.subscriptionType} message for operator ${config.operatorId}.` });
		return;
	}

	//
	// Cache the latest messages for this operator and vehicle.

	let cachedVehicleStateMessage = messagesCache.cachedRodoesteVehicleStateMessages.get(validatedSourceVehicleMessage.vehicle_number);

	if (!cachedVehicleStateMessage) {
		messagesCache.cachedRodoesteVehicleStateMessages.set(validatedSourceVehicleMessage.vehicle_number, validatedSourceVehicleMessage);
		cachedVehicleStateMessage = validatedSourceVehicleMessage;
	}

	//
	// Retrieve the latest vehicle telemetry message for this vehicle.
	// Exit if no message is found.

	const cachedVehicleTelemetryMessage = messagesCache.cachedRodoesteVehicleTelemetryMessages.get(validatedSourceVehicleMessage.vehicle_number);

	if (!cachedVehicleTelemetryMessage) {
		Logger.error({ message: `No vehicle telemetry message found for vehicle ${validatedSourceVehicleMessage.vehicle_number}.` });
		return;
	}

	//
	// Prepare the timestamp for the raw vehicle event

	const createdAtUnixMilliseconds = Dates
		.fromFormat(cachedVehicleTelemetryMessage.last_message_datetime, SIGA_DATE_FORMAT, 'Europe/Lisbon')
		.unix_milliseconds;

	//
	// Setup the payload for the raw vehicle event.

	const hashableRawEvent: HashableRawVehicleEvent<RawVehicleEventPtImtSigaRodoesteV1> = {
		agency_id: '4R614',
		created_at: createdAtUnixMilliseconds,
		entity_id: String(cachedVehicleStateMessage.vehicle_number),
		payload: {
			vehicle_state: cachedVehicleStateMessage,
			vehicle_telemetry: cachedVehicleTelemetryMessage,
		},
		version: 'pt-imt-siga-rodoeste-v1',
	};

	const hashableRawEventId = crypto
		.createHash('sha256')
		.update(JSON.stringify(hashableRawEvent))
		.digest('hex');

	//
	// Validate the final document and write it to the database.

	let validatedRawVehicleEvent: RawVehicleEventPtImtSigaRodoesteV1;

	try {
		validatedRawVehicleEvent = RawVehicleEventPtImtSigaRodoesteV1Schema.parse({
			...hashableRawEvent,
			_id: hashableRawEventId,
			received_at: Dates.now('utc').unix_milliseconds,
		});
	} catch (error) {
		Logger.error({ error, message: `Failed to insert document "${hashableRawEventId}" -> ${error.issues.map(issue => `${issue.path.join('.') || '<root>'}: ${issue.message}`).join('; ')}` });
		return;
	}

	await imtSigaRodoesteWriter.write(validatedRawVehicleEvent);

	//
	// Report the successful insertion of the raw vehicle event.
	// telemetry uptime push
}
