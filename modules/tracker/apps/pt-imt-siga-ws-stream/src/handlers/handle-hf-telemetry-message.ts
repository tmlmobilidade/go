/* * */

import { type HashableRawVehicleEvent, type RawVehicleEventPtImtSigaHfV1, type RawVehicleEventPtImtSigaHfV1PayloadVehicleTelemetry, RawVehicleEventPtImtSigaHfV1PayloadVehicleTelemetrySchema, RawVehicleEventPtImtSigaHfV1Schema } from '@tmlmobilidade/go-types-vehicle-events';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { Logger, UptimeMonitor } from '@tmlmobilidade/go-utils-telemetry';
import crypto from 'node:crypto';

import { SIGA_DATE_FORMAT, type WebSocketSubscriptionConfig } from '../configs.js';
import { messagesCache } from '../utils/messages-cache.js';
import { imtSigaHfWriter } from '../utils/writers.js';

/* * */

export async function handleHfTelemetryMessage(config: WebSocketSubscriptionConfig, stompFrameBody: string) {
	//

	//
	// Receive and decode the provider's JSON message.

	let decodedTelemetryMessage: unknown;

	try {
		decodedTelemetryMessage = JSON.parse(stompFrameBody);
	} catch (error) {
		Logger.error({ error, message: `Received an invalid JSON for ${config.destination}.` });
		return;
	}

	//
	// Validate the message against the schema for its operator and subscription.
	// Cache it if valid, for this operator and vehicle.

	let validatedTelemetryMessage: RawVehicleEventPtImtSigaHfV1PayloadVehicleTelemetry;

	try {
		validatedTelemetryMessage = RawVehicleEventPtImtSigaHfV1PayloadVehicleTelemetrySchema.parse(decodedTelemetryMessage);
		messagesCache.cachedHfTelemetryMessages.set(validatedTelemetryMessage.vehicle_number, validatedTelemetryMessage);
	} catch (error) {
		Logger.error({ error, message: `Discarded an invalid ${config.subscriptionType} message for operator ${config.operatorId}.` });
		return;
	}

	//
	// Retrieve the latest vehicle state message for this vehicle.
	// Exit if no message is found.

	const cachedStateMessage = messagesCache.cachedHfStateMessages.get(validatedTelemetryMessage.vehicle_number);

	if (!cachedStateMessage) {
		Logger.error({ message: `No vehicle state message found for vehicle ${validatedTelemetryMessage.vehicle_number}.` });
		return;
	}

	//
	// Setup the payload for the raw vehicle event.

	const createdAtUnixMilliseconds = Dates
		.fromFormat(validatedTelemetryMessage.last_message_datetime, SIGA_DATE_FORMAT, 'Europe/Lisbon')
		.unix_milliseconds;

	const hashableRawEvent: HashableRawVehicleEvent<RawVehicleEventPtImtSigaHfV1> = {
		agency_id: 'REUCE',
		created_at: createdAtUnixMilliseconds,
		entity_id: String(cachedStateMessage.vehicle_number),
		payload: {
			vehicle_state: cachedStateMessage,
			vehicle_telemetry: validatedTelemetryMessage,
		},
		version: 'pt-imt-siga-hf-v1',
	};

	const hashableRawEventId = crypto
		.createHash('sha256')
		.update(JSON.stringify(hashableRawEvent))
		.digest('hex');

	//
	// Validate the final document and write it to the database.

	let validatedRawVehicleEvent: RawVehicleEventPtImtSigaHfV1;

	try {
		validatedRawVehicleEvent = RawVehicleEventPtImtSigaHfV1Schema.parse({
			...hashableRawEvent,
			_id: hashableRawEventId,
			received_at: Dates.now('utc').unix_milliseconds,
		});
	} catch (error) {
		Logger.error({ error, message: `Failed to insert document "${hashableRawEventId}" -> ${error.issues.map(issue => `${issue.path.join('.') || '<root>'}: ${issue.message}`).join('; ')}` });
		return;
	}

	await imtSigaHfWriter.write(validatedRawVehicleEvent, {
		writeCallback: () => UptimeMonitor.push('tracker', 'pt-imt-siga-ws-stream'),
	});
}
