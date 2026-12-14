/* * */

import { handleCamStateMessage } from './handlers/handle-cam-state-message.js';
import { handleCamTelemetryMessage } from './handlers/handle-cam-telemetry-message.js';
import { handleHfStateMessage } from './handlers/handle-hf-state-message.js';
import { handleHfTelemetryMessage } from './handlers/handle-hf-telemetry-message.js';
import { handleRodoesteStateMessage } from './handlers/handle-rodoeste-state-message.js';
import { handleRodoesteTelemetryMessage } from './handlers/handle-rodoeste-telemetry-message.js';

/**
 * The date format used by the SIGA WebSocket stream.
 */
export const SIGA_DATE_FORMAT = 'yyyy-MM-dd\'T\'HH:mm:ss';

/**
 * A subscription definition type for the SIGA WebSocket stream.
 */
export interface WebSocketSubscriptionConfig {
	destination: string
	onMessage: (config: WebSocketSubscriptionConfig, stompFrameBody: string) => Promise<void>
	operatorId: 1 | 2 | 3
	subscriptionType: 'vehicle_state' | 'vehicle_telemetry'
}

/**
 * The existing subscriptions made to the SIGA WebSocket stream.
 */
export const webSocketSubscriptionConfigs: WebSocketSubscriptionConfig[] = [

	//
	// For operator 1 (HF)

	{
		destination: '/exchange/vehicle.telemetry.op.1',
		onMessage: handleHfTelemetryMessage,
		operatorId: 1,
		subscriptionType: 'vehicle_telemetry',
	},
	{
		destination: '/exchange/vehicle.state.op.1',
		onMessage: handleHfStateMessage,
		operatorId: 1,
		subscriptionType: 'vehicle_state',
	},

	//
	// For operator 2 (Rodoeste)

	{
		destination: '/exchange/vehicle.telemetry.op.2',
		onMessage: handleRodoesteTelemetryMessage,
		operatorId: 2,
		subscriptionType: 'vehicle_telemetry',
	},
	{
		destination: '/exchange/vehicle.state.op.2',
		onMessage: handleRodoesteStateMessage,
		operatorId: 2,
		subscriptionType: 'vehicle_state',
	},

	//
	// For operator 3 (CAM)

	{
		destination: '/exchange/vehicle.telemetry.op.3',
		onMessage: handleCamTelemetryMessage,
		operatorId: 3,
		subscriptionType: 'vehicle_telemetry',
	},
	{
		destination: '/exchange/vehicle.state.op.3',
		onMessage: handleCamStateMessage,
		operatorId: 3,
		subscriptionType: 'vehicle_state',
	},

];
