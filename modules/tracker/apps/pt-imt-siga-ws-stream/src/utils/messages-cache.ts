/* * */

import { type RawVehicleEventPtImtSigaCamV1PayloadVehicleState, type RawVehicleEventPtImtSigaCamV1PayloadVehicleTelemetry, type RawVehicleEventPtImtSigaHfV1PayloadVehicleState, type RawVehicleEventPtImtSigaHfV1PayloadVehicleTelemetry, type RawVehicleEventPtImtSigaRodoesteV1PayloadVehicleState, type RawVehicleEventPtImtSigaRodoesteV1PayloadVehicleTelemetry } from '@tmlmobilidade/go-types-vehicle-events';

/**
 * The cache itself, a map per operator and message type
 * keyed by vehicle IDs to their message.
 */
export const messagesCache = {
	cachedCamVehicleStateMessages: new Map<number, RawVehicleEventPtImtSigaCamV1PayloadVehicleState>(),
	cachedCamVehicleTelemetryMessages: new Map<number, RawVehicleEventPtImtSigaCamV1PayloadVehicleTelemetry>(),
	cachedHfVehicleStateMessages: new Map<number, RawVehicleEventPtImtSigaHfV1PayloadVehicleState>(),
	cachedHfVehicleTelemetryMessages: new Map<number, RawVehicleEventPtImtSigaHfV1PayloadVehicleTelemetry>(),
	cachedRodoesteVehicleStateMessages: new Map<number, RawVehicleEventPtImtSigaRodoesteV1PayloadVehicleState>(),
	cachedRodoesteVehicleTelemetryMessages: new Map<number, RawVehicleEventPtImtSigaRodoesteV1PayloadVehicleTelemetry>(),
};
