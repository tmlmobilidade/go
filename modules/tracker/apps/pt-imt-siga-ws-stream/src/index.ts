/* * */

import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { handleSigaMessage } from './handle-siga-message.js';
import { createSigaStompClient } from './stomp.js';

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

/* * */

stompClient.onConnect = () => {
	//

	//
	// Subscribe to both source streams without joining their messages.

	for (const sigaSubscription of sigaSubscriptions) {
		stompClient.subscribe(sigaSubscription.destination, (stompFrame) => {
			void handleSigaMessage(sigaSubscription, stompFrame.body)
				.catch(processingError => Logger.error({ error: processingError, message: `SIGA failed to process ${sigaSubscription.destination}.` }));
		});
	}

	Logger.info({ message: `SIGA subscribed to state and telemetry streams for operators: ${[...new Set(sigaSubscriptions.map(sigaSubscription => sigaSubscription.operatorId))].join(', ')}.` });
};

/**
 * Close the STOMP connection when the process is stopping.
 * @returns A promise that resolves when the connection is closed.
 */
async function shutdown() {
	await stompClient.deactivate();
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
