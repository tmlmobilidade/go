/* * */

import { type HashableRawVehicleEvent, type RawVehicleEventPtImtSigaCamV1, type RawVehicleEventPtImtSigaCamV1PayloadVehicleState, RawVehicleEventPtImtSigaCamV1PayloadVehicleStateSchema, RawVehicleEventPtImtSigaCamV1Schema } from '@tmlmobilidade/go-types-vehicle-events';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { Logger, UptimeMonitor } from '@tmlmobilidade/go-utils-telemetry';
import crypto from 'node:crypto';

import { SIGA_DATE_FORMAT, type WebSocketSubscriptionConfig } from '../configs.js';
import { messagesCache } from '../utils/messages-cache.js';
import { imtSigaCamWriter } from '../utils/writers.js';

/* * */

export async function handleCamStateMessage(config: WebSocketSubscriptionConfig, stompFrameBody: string) {
	//

	//
	// Receive and decode the provider's JSON message.

	let decodedStateMessage: unknown;

	try {
		decodedStateMessage = JSON.parse(stompFrameBody);
	} catch (error) {
		Logger.error({ error, message: `Received an invalid JSON for ${config.destination}.` });
		return;
	}

	//
	// Validate the message against the schema for its operator and subscription.
	// Cache it if valid, for this operator and vehicle.

	let validatedStateMessage: RawVehicleEventPtImtSigaCamV1PayloadVehicleState;

	try {
		validatedStateMessage = RawVehicleEventPtImtSigaCamV1PayloadVehicleStateSchema.parse(decodedStateMessage);
		messagesCache.cachedCamStateMessages.set(validatedStateMessage.vehicle_number, validatedStateMessage);
	} catch (error) {
		Logger.error({ error, message: `Discarded an invalid ${config.subscriptionType} message for operator ${config.operatorId}.` });
		return;
	}

	//
	// Retrieve the latest vehicle telemetry message for this vehicle.
	// Exit if no message is found.

	const cachedTelemetryMessage = messagesCache.cachedCamTelemetryMessages.get(validatedStateMessage.vehicle_number);

	if (!cachedTelemetryMessage) {
		Logger.error({ message: `No vehicle telemetry message found for vehicle ${validatedStateMessage.vehicle_number}.` });
		return;
	}

	//
	// Prepare the timestamp for the raw vehicle event

	const createdAtUnixMilliseconds = Dates
		.fromFormat(cachedTelemetryMessage.last_message_datetime, SIGA_DATE_FORMAT, 'Europe/Lisbon')
		.unix_milliseconds;

	//
	// Setup the payload for the raw vehicle event.

	const hashableRawEvent: HashableRawVehicleEvent<RawVehicleEventPtImtSigaCamV1> = {
		agency_id: 'GFQYB',
		created_at: createdAtUnixMilliseconds,
		entity_id: String(validatedStateMessage.vehicle_number),
		payload: {
			vehicle_state: validatedStateMessage,
			vehicle_telemetry: cachedTelemetryMessage,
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

	await imtSigaCamWriter.write(validatedRawVehicleEvent, {
		writeCallback: () => UptimeMonitor.push('tracker', 'pt-imt-siga-ws-stream'),
	});
}
