/* * */

import { Client } from '@stomp/stompjs';

/* * */

// Each SAE operator has its own RawDB schema and version despite sharing this broker.
export const SIGA_OPERATORS = [
	{ agencyId: 'HF', operatorId: 1, version: 'pt-imt-siga-hf-v1' },
	{ agencyId: 'CAM', operatorId: 2, version: 'pt-imt-siga-cam-v1' },
	{ agencyId: 'RODOESTE', operatorId: 3, version: 'pt-imt-siga-rodoeste-v1' },
] as const;

export interface SigaSubscription {
	agencyId: typeof SIGA_OPERATORS[number]['agencyId']
	destination: string
	operatorId: typeof SIGA_OPERATORS[number]['operatorId']
	stream: 'vehicle_state' | 'vehicle_telemetry'
	version: typeof SIGA_OPERATORS[number]['version']
}

export interface SigaStompOptions {
	brokerUrl: URL
	password: string
	username: string
}

/* * */

export function createSigaStompClient(options: SigaStompOptions) {
	const client = new Client({
		brokerURL: options.brokerUrl.href,
		// SAE authenticates this connection through STOMP CONNECT headers.
		connectHeaders: {
			host: '/',
			login: options.username,
			passcode: options.password,
		},
		debug: () => {},
		heartbeatIncoming: 10_000,
		heartbeatOutgoing: 10_000,
		reconnectDelay: 5_000,
	});

	return {
		client,
		// Subscribe to both raw message streams for every configured operator.
		subscriptions: SIGA_OPERATORS.flatMap(operator => [
			{
				agencyId: operator.agencyId,
				destination: `/exchange/vehicle.telemetry.op.${operator.operatorId}`,
				operatorId: operator.operatorId,
				stream: 'vehicle_telemetry' as const,
				version: operator.version,
			},
			{
				agencyId: operator.agencyId,
				destination: `/exchange/vehicle.state.op.${operator.operatorId}`,
				operatorId: operator.operatorId,
				stream: 'vehicle_state' as const,
				version: operator.version,
			},
		]) satisfies SigaSubscription[],
	};
}
