/* * */

import { Client } from '@stomp/stompjs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { handleSigaMessage, type SigaSubscription } from './handle-siga-message.js';

/* * */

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

//
// Validate the transport before opening the persistent connection.

const SIGA_OPERATORS = [
	{ agencyId: 'REUCE', operatorId: 1, version: 'pt-imt-siga-hf-v1' },
	{ agencyId: 'GFQYB', operatorId: 2, version: 'pt-imt-siga-cam-v1' },
	{ agencyId: '4R614', operatorId: 3, version: 'pt-imt-siga-rodoeste-v1' },
] as const;

const sigaSubscriptions = SIGA_OPERATORS.flatMap(sigaOperator => [
	{
		agencyId: sigaOperator.agencyId,
		destination: `/exchange/vehicle.telemetry.op.${sigaOperator.operatorId}`,
		operatorId: sigaOperator.operatorId,
		stream: 'vehicle_telemetry' as const,
		version: sigaOperator.version,
	},
	{
		agencyId: sigaOperator.agencyId,
		destination: `/exchange/vehicle.state.op.${sigaOperator.operatorId}`,
		operatorId: sigaOperator.operatorId,
		stream: 'vehicle_state' as const,
		version: sigaOperator.version,
	},
]) satisfies SigaSubscription[];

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

stompClient.onStompError = (stompFrame) => {
	const stompErrorMessage = stompFrame.headers.message;
	Logger.error({ message: stompErrorMessage ? `SIGA STOMP broker error: ${stompErrorMessage}.` : 'SIGA STOMP broker rejected the connection.' });
	void stompClient.deactivate().catch(shutdownError => Logger.critical({ error: shutdownError, message: 'SIGA shutdown failed after a STOMP error.' }));
};

stompClient.onWebSocketError = () => {
	Logger.error({ message: 'SIGA WebSocket connection error.' });
};

process.once('SIGINT', () => {
	void stompClient.deactivate().catch(shutdownError => Logger.critical({ error: shutdownError, message: 'SIGA shutdown failed.' }));
});

process.once('SIGTERM', () => {
	void stompClient.deactivate().catch(shutdownError => Logger.critical({ error: shutdownError, message: 'SIGA shutdown failed.' }));
});

stompClient.activate();
