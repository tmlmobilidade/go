/* * */

import { rawDb } from '@tmlmobilidade/go-interfaces-rawdb';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { createRawSigaVehicleEvent } from './raw-event.js';
import { type SigaSubscription } from './stomp.js';

/* * */

export async function handleSigaMessage(sigaSubscription: SigaSubscription, stompFrameBody: string) {
	//

	//
	// Receive and decode the provider's JSON message.

	let sourceVehicleMessage: unknown;

	try {
		sourceVehicleMessage = JSON.parse(stompFrameBody) as unknown;
	} catch (invalidJsonError) {
		Logger.error({ error: invalidJsonError, message: `SIGA received invalid JSON for ${sigaSubscription.destination}.` });
		return;
	}

	//
	// Transform the unmodified provider message into the operator-specific RawDB envelope.

	const receivedAtUnixMilliseconds = Dates.now('utc').unix_milliseconds;
	const rawVehicleEvent = createRawSigaVehicleEvent(sigaSubscription, sourceVehicleMessage, receivedAtUnixMilliseconds);

	if (!rawVehicleEvent) {
		Logger.error({ message: `SIGA discarded an invalid ${sigaSubscription.stream} message for operator ${sigaSubscription.operatorId}.` });
		return;
	}

	//
	// Save the event immediately to its operator-specific collection.

	switch (rawVehicleEvent.version) {
		case 'pt-imt-siga-cam-v1':
			await rawDb.vehicleEvents.ptImtSigaCam.insertOne(rawVehicleEvent);
			break;
		case 'pt-imt-siga-hf-v1':
			await rawDb.vehicleEvents.ptImtSigaHf.insertOne(rawVehicleEvent);
			break;
		case 'pt-imt-siga-rodoeste-v1':
			await rawDb.vehicleEvents.ptImtSigaRodoeste.insertOne(rawVehicleEvent);
			break;
	}
}
