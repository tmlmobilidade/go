/* * */

import { handleCamVehicleStateMessage } from './handlers/handle-cam-vehicle-state-message.js';
import { handleCamVehicleTelemetryMessage } from './handlers/handle-cam-vehicle-telemetry-message.js';
import { handleHfStateMessage } from './handlers/handle-hf-state-message.js';
import { handleHfTelemetryMessage } from './handlers/handle-hf-telemetry-message.js';
import { handleRodoesteVehicleStateMessage } from './handlers/handle-rodoeste-vehicle-state-message.js';
import { handleRodoesteVehicleTelemetryMessage } from './handlers/handle-rodoeste-vehicle-telemetry-message.js';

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

	// {
	// 	destination: '/exchange/vehicle.telemetry.op.2',
	// 	onMessage: handleRodoesteVehicleTelemetryMessage,
	// 	operatorId: 2,
	// 	subscriptionType: 'vehicle_telemetry',
	// },
	// {
	// 	destination: '/exchange/vehicle.state.op.2',
	// 	onMessage: handleRodoesteVehicleStateMessage,
	// 	operatorId: 2,
	// 	subscriptionType: 'vehicle_state',
	// },

	//
	// For operator 3 (CAM)

	// {
	// 	destination: '/exchange/vehicle.telemetry.op.3',
	// 	onMessage: handleCamVehicleTelemetryMessage,
	// 	operatorId: 3,
	// 	subscriptionType: 'vehicle_telemetry',
	// },
	// {
	// 	destination: '/exchange/vehicle.state.op.3',
	// 	onMessage: handleCamVehicleStateMessage,
	// 	operatorId: 3,
	// 	subscriptionType: 'vehicle_state',
	// },

];
