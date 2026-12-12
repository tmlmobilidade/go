/* * */

import { Dates } from '@tmlmobilidade/go-utils-dates';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { createRawSigaVehicleEvent } from './raw-event.js';
import { createSigaStompClient } from './stomp.js';
import { camRawVehicleEventWriter, hfRawVehicleEventWriter, rodoesteRawVehicleEventWriter } from './writers.js';

/* * */

/**
 * Validate the required environment variables before opening the persistent connection.
 * @param environmentVariableName The name of the environment variable to validate.
 * @returns The value of the environment variable.
 * @throws An error if the environment variable is not set.
 */
function getRequiredEnvironmentVariable(environmentVariableName: string) {
	const environmentVariableValue = process.env[environmentVariableName];
	if (!environmentVariableValue) throw new Error(`Set ${environmentVariableName}.`);
	return environmentVariableValue;
}

//
// Validate the transport before opening the persistent connection.

const sigaBrokerUrl = new URL(getRequiredEnvironmentVariable('PT_IMT_SIGA_SAE_WS_URL'));
const sigaUsername = getRequiredEnvironmentVariable('PT_IMT_SIGA_SAE_WS_USERNAME');
const sigaPassword = getRequiredEnvironmentVariable('PT_IMT_SIGA_SAE_WS_PASSWORD');

if (sigaBrokerUrl.protocol !== 'wss:') {
	throw new Error('PT_IMT_SIGA_SAE_WS_URL must use WSS.');
}

const { sigaSubscriptions, stompClient } = createSigaStompClient({
	brokerUrl: sigaBrokerUrl,
	password: sigaPassword,
	username: sigaUsername,
});

/**
 * Decode each broker frame before validating it against its operator schema.
 * @param stompFrameBody The body of the frame to decode.
 * @param subscriptionDestination The destination the frame was received from.
 * @returns The decoded frame body or null if it is invalid.
 */
function parseSigaFrameBody(stompFrameBody: string, subscriptionDestination: string) {
	try {
		return JSON.parse(stompFrameBody) as unknown;
	} catch {
		Logger.error({ message: `SIGA received invalid JSON for ${subscriptionDestination}.` });
		return null;
	}
}

/**
 * Validate and queue each message as an independent raw event.
 * @param sigaSubscription The subscription to validate and queue.
 * @param sourceVehicleMessage The provider message to validate and queue.
 * @returns A promise that resolves when the event is validated and queued.
 */
async function persistRawSigaVehicleEvent(sigaSubscription: (typeof sigaSubscriptions)[number], sourceVehicleMessage: unknown) {
	//

	const receivedAtUnixMilliseconds = Dates.now('utc').unix_milliseconds;
	const rawVehicleEvent = createRawSigaVehicleEvent(sigaSubscription, sourceVehicleMessage, receivedAtUnixMilliseconds);

	if (!rawVehicleEvent) {
		Logger.error({ message: `SIGA discarded an invalid ${sigaSubscription.stream} message for operator ${sigaSubscription.operatorId}.` });
		return;
	}

	//
	// Route the raw vehicle event to the BatchWriter for its operator-specific collection.

	try {
		switch (rawVehicleEvent.version) {
			case 'pt-imt-siga-cam-v1':
				await camRawVehicleEventWriter.write(rawVehicleEvent);
				break;
			case 'pt-imt-siga-hf-v1':
				await hfRawVehicleEventWriter.write(rawVehicleEvent);
				break;
			case 'pt-imt-siga-rodoeste-v1':
				await rodoesteRawVehicleEventWriter.write(rawVehicleEvent);
				break;
		}
	} catch (writeError) {
		Logger.error({ error: writeError, message: `SIGA BatchWriter write failed for operator ${sigaSubscription.operatorId}.` });
	}
}

/* * */

stompClient.onConnect = () => {
	//

	//
	// Subscribe to both source streams without joining their messages.

	for (const sigaSubscription of sigaSubscriptions) {
		stompClient.subscribe(sigaSubscription.destination, (stompFrame) => {
			const sourceVehicleMessage = parseSigaFrameBody(stompFrame.body, sigaSubscription.destination);
			if (sourceVehicleMessage === null) return;

			void persistRawSigaVehicleEvent(sigaSubscription, sourceVehicleMessage)
				.catch(processingError => Logger.error({ error: processingError, message: `SIGA failed to process ${sigaSubscription.destination}.` }));
		});
	}

	Logger.info({ message: `SIGA subscribed to state and telemetry streams for operators: ${[...new Set(sigaSubscriptions.map(sigaSubscription => sigaSubscription.operatorId))].join(', ')}.` });
};

/**
 * Close the connection and flush buffered writes when the process is stopping.
 * @returns A promise that resolves when the connection is closed and the buffered writes are flushed.
 */
async function shutdown() {
	await stompClient.deactivate();
	await Promise.all([
		camRawVehicleEventWriter.flush(),
		hfRawVehicleEventWriter.flush(),
		rodoesteRawVehicleEventWriter.flush(),
	]);
}

stompClient.onStompError = (stompFrame) => {
	const stompErrorMessage = stompFrame.headers.message;
	Logger.error({ message: stompErrorMessage ? `SIGA STOMP broker error: ${stompErrorMessage}.` : 'SIGA STOMP broker rejected the connection.' });
	void shutdown().catch(shutdownError => Logger.critical({ error: shutdownError, message: 'SIGA shutdown failed after a STOMP error.' }));
};

stompClient.onWebSocketError = () => {
	Logger.error({ message: 'SIGA WebSocket connection error.' });
};

process.once('SIGINT', () => {
	void shutdown().catch(shutdownError => Logger.critical({ error: shutdownError, message: 'SIGA shutdown failed.' }));
});

process.once('SIGTERM', () => {
	void shutdown().catch(shutdownError => Logger.critical({ error: shutdownError, message: 'SIGA shutdown failed.' }));
});

stompClient.activate();
