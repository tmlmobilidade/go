/* * */

import { handleVehicleStateMessage } from './handlers/handle-hf-vehicle-state-message.js';
import { handleVehicleTelemetryMessage } from './handlers/handle-vehicle-telemetry-message.js';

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
		onMessage: handleVehicleTelemetryMessage,
		operatorId: 1,
		subscriptionType: 'vehicle_telemetry',
	},
	{
		destination: '/exchange/vehicle.state.op.1',
		onMessage: handleVehicleStateMessage,
		operatorId: 1,
		subscriptionType: 'vehicle_state',
	},

	//
	// For operator 2 (CAM)

	{
		destination: '/exchange/vehicle.telemetry.op.2',
		onMessage: handleVehicleTelemetryMessage,
		operatorId: 2,
		subscriptionType: 'vehicle_telemetry',
	},
	{
		destination: '/exchange/vehicle.state.op.2',
		onMessage: handleVehicleStateMessage,
		operatorId: 2,
		subscriptionType: 'vehicle_state',
	},

	//
	// For operator 3 (Rodoeste)

	{
		destination: '/exchange/vehicle.telemetry.op.3',
		onMessage: handleVehicleTelemetryMessage,
		operatorId: 3,
		subscriptionType: 'vehicle_telemetry',
	},
	{
		destination: '/exchange/vehicle.state.op.3',
		onMessage: handleVehicleStateMessage,
		operatorId: 3,
		subscriptionType: 'vehicle_state',
	},

];
