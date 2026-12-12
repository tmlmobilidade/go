/* * */

import { Client } from '@stomp/stompjs';

/* * */

//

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

export interface SigaStompClientOptions {
	brokerUrl: URL
	password: string
	username: string
}

/* * */

export function createSigaStompClient(stompOptions: SigaStompClientOptions) {
	const stompClient = new Client({
		brokerURL: stompOptions.brokerUrl.href,

		//

		// SAE authenticates this connection through STOMP CONNECT headers.

		connectHeaders: {
			host: '/',
			login: stompOptions.username,
			passcode: stompOptions.password,
		},
		debug: () => {},
		heartbeatIncoming: 10_000,
		heartbeatOutgoing: 10_000,
		reconnectDelay: 5_000,
	});

	return {
		stompClient,

		//

		// Subscribe to both raw message streams for every configured operator.

		sigaSubscriptions: SIGA_OPERATORS.flatMap(sigaOperator => [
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
		]) satisfies SigaSubscription[],
	};
}
