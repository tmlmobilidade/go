/* * */

import { Client } from '@stomp/stompjs';
import { Logger, pushUptime } from '@tmlmobilidade/go-utils-telemetry';

import { webSocketSubscriptionConfigs } from './configs.js';

/**
 * Validate the required environment variables before opening the persistent connection.
 * @param environmentVariableName The name of the environment variable to validate.
 * @returns The value of the environment variable.
 * @throws An error if the environment variable is not set.
 */
function getRequiredEnvironmentVariable(environmentVariableName: string) {
	const environmentVariableValue = process.env[environmentVariableName];
	if (!environmentVariableValue) throw new Error(`Missing required environment variable: ${environmentVariableName}.`);
	return environmentVariableValue;
}

/* * */
/* STOMP CLIENT */

const stompBrokerUrl = new URL(getRequiredEnvironmentVariable('PT_IMT_SIGA_SAE_WS_URL'));
const stompUsername = getRequiredEnvironmentVariable('PT_IMT_SIGA_SAE_WS_USERNAME');
const stompPassword = getRequiredEnvironmentVariable('PT_IMT_SIGA_SAE_WS_PASSWORD');

if (stompBrokerUrl.protocol !== 'wss:') {
	throw new Error('PT_IMT_SIGA_SAE_WS_URL must use WSS.');
}

const stompClient = new Client({
	brokerURL: stompBrokerUrl.href,
	connectHeaders: {
		host: '/',
		login: stompUsername,
		passcode: stompPassword,
	},
	debug: () => {},
	heartbeatIncoming: 10_000,
	heartbeatOutgoing: 10_000,
	reconnectDelay: 5_000,
});

/* * */

stompClient.onConnect = () => {
	// Subscribe to both source streams without joining their messages.
	for (const config of webSocketSubscriptionConfigs) {
		stompClient.subscribe(config.destination, stompFrame => config.onMessage(config, stompFrame.body));
	}
	Logger.info({ message: 'Subscribed to state and telemetry streams for SIGA WebSocket.' });
	void pushUptime('tracker', 'pt-imt-siga-ws-stream', { status: 'up' });
};

/**
 * Close the STOMP connection when the process is stopping.
 * @returns A promise that resolves when the connection is closed.
 */
stompClient.onStompError = (stompFrame) => {
	const stompErrorMessage = stompFrame.headers.message;
	Logger.error({ message: stompErrorMessage ? `SIGA STOMP broker error: ${stompErrorMessage}.` : 'SIGA STOMP broker rejected the connection.' });
	void pushUptime('tracker', 'pt-imt-siga-ws-stream', { msg: 'stomp failed', status: 'down' });
	void stompClient.deactivate().catch(shutdownError => Logger.critical({ error: shutdownError, message: 'SIGA shutdown failed after a STOMP error.' }));
};

/**
 * Handle WebSocket connection errors.
 * @returns A promise that resolves when the connection is closed.
 */
stompClient.onWebSocketError = () => {
  console.log(error);
	Logger.error({ message: 'SIGA WebSocket connection error.' });
	void pushUptime('tracker', 'pt-imt-siga-ws-stream', { msg: 'websocket failed', status: 'down' });
};

/**
 * Handle SIGINT signal.
 * @returns A promise that resolves when the connection is closed.
 */
process.once('SIGINT', () => {
	void stompClient.deactivate().catch(shutdownError => Logger.critical({ error: shutdownError, message: 'SIGA shutdown failed.' }));
});

/**
 * Handle SIGTERM signal.
 * @returns A promise that resolves when the connection is closed.
 */
process.once('SIGTERM', () => {
	void stompClient.deactivate().catch(shutdownError => Logger.critical({ error: shutdownError, message: 'SIGA shutdown failed.' }));
});

/* * */

// Activate the STOMP connection.
stompClient.activate();
