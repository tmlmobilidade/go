/* * */

import { rawDb } from '@tmlmobilidade/go-interfaces-rawdb';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { Logger, Timer } from '@tmlmobilidade/go-utils-telemetry';

import { createRawSigaEvent } from './raw-event.js';
import { createSigaStompClient } from './stomp.js';

/* * */

// Read the broker settings from the environment without exposing credentials in logs.
function requiredEnv(name: string) {
	const value = process.env[name];
	if (!value) throw new Error(`Set ${name}.`);
	return value;
}

const brokerUrl = new URL(requiredEnv('PT_IMT_SIGA_SAE_WS_URL'));
const username = requiredEnv('PT_IMT_SIGA_SAE_WS_USERNAME');
const password = requiredEnv('PT_IMT_SIGA_SAE_WS_PASSWORD');

// The broker only supports TLS WebSocket connections.
if (brokerUrl.protocol !== 'wss:') {
	throw new Error('PT_IMT_SIGA_SAE_WS_URL must use WSS.');
}

const { client, subscriptions } = createSigaStompClient({
	brokerUrl,
	password,
	username,
});

/* * */

// Reject malformed frames before they reach the operator-specific raw schemas.
function parseFrameBody(body: string, subscription: string) {
	try {
		return JSON.parse(body) as unknown;
	} catch {
		Logger.error({ message: `SIGA received invalid JSON for ${subscription}.` });
		return null;
	}
}

// Validate and store each broker message as a separate raw event.
async function persistEvent(subscription: (typeof subscriptions)[number], input: unknown) {
	const timer = new Timer();
	const receivedAt = Dates.now('utc').unix_milliseconds;
	const event = createRawSigaEvent(subscription, input, receivedAt);

	if (!event) {
		Logger.error({ message: `SIGA discarded an invalid ${subscription.stream} message for operator ${subscription.operatorId}.` });
		return;
	}

	try {
		// Keep the event schema and MongoDB collection aligned by operator.
		switch (event.version) {
			case 'pt-imt-siga-cam-v1':
				await rawDb.vehicleEvents.ptImtSigaCam.bulkWrite([{
					updateOne: {
						filter: { _id: event._id },
						update: { $setOnInsert: event },
						upsert: true,
					},
				}], { ordered: false });
				break;
			case 'pt-imt-siga-hf-v1':
				await rawDb.vehicleEvents.ptImtSigaHf.bulkWrite([{
					updateOne: {
						filter: { _id: event._id },
						update: { $setOnInsert: event },
						upsert: true,
					},
				}], { ordered: false });
				break;
			case 'pt-imt-siga-rodoeste-v1':
				await rawDb.vehicleEvents.ptImtSigaRodoeste.bulkWrite([{
					updateOne: {
						filter: { _id: event._id },
						update: { $setOnInsert: event },
						upsert: true,
					},
				}], { ordered: false });
				break;
		}
	} catch (error) {
		Logger.error({ error, message: `SIGA RawDB write failed after ${timer.get()} for operator ${subscription.operatorId}.` });
	}
}

/* * */

client.onConnect = () => {
	// State and telemetry remain independent events, preserving each source payload.
	for (const subscription of subscriptions) {
		client.subscribe(subscription.destination, (frame) => {
			const input = parseFrameBody(frame.body, subscription.destination);
			if (input === null) return;

			void persistEvent(subscription, input)
				.catch(error => Logger.error({ error, message: `SIGA failed to process ${subscription.destination}.` }));
		});
	}

	Logger.info({
		message: `SIGA subscribed to state and telemetry streams for operators: ${[...new Set(subscriptions.map(subscription => subscription.operatorId))].join(', ')}.`,
	});
};

// Stop the client after the broker rejects the STOMP connection.
client.onStompError = (frame) => {
	const message = frame.headers.message;
	Logger.error({ message: message ? `SIGA STOMP broker error: ${message}.` : 'SIGA STOMP broker rejected the connection.' });
	void client.deactivate();
};

client.onWebSocketError = () => {
	Logger.error({ message: 'SIGA WebSocket connection error.' });
};

process.once('SIGINT', () => {
	void client.deactivate();
});

process.once('SIGTERM', () => {
	void client.deactivate();
});

client.activate();
