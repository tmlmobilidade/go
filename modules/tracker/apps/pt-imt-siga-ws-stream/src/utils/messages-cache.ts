/* * */

import { type RawVehicleEventPtImtSigaCamV1PayloadVehicleState, type RawVehicleEventPtImtSigaCamV1PayloadVehicleTelemetry, type RawVehicleEventPtImtSigaHfV1PayloadVehicleState, type RawVehicleEventPtImtSigaHfV1PayloadVehicleTelemetry, type RawVehicleEventPtImtSigaRodoesteV1PayloadVehicleState, type RawVehicleEventPtImtSigaRodoesteV1PayloadVehicleTelemetry } from '@tmlmobilidade/go-types-vehicle-events';

/**
 * The cache itself, a map per operator and message type
 * keyed by vehicle IDs to their message.
 */
export const messagesCache = {
	cachedCamStateMessages: new Map<number, RawVehicleEventPtImtSigaCamV1PayloadVehicleState>(),
	cachedCamTelemetryMessages: new Map<number, RawVehicleEventPtImtSigaCamV1PayloadVehicleTelemetry>(),
	cachedHfStateMessages: new Map<number, RawVehicleEventPtImtSigaHfV1PayloadVehicleState>(),
	cachedHfTelemetryMessages: new Map<number, RawVehicleEventPtImtSigaHfV1PayloadVehicleTelemetry>(),
	cachedRodoesteStateMessages: new Map<number, RawVehicleEventPtImtSigaRodoesteV1PayloadVehicleState>(),
	cachedRodoesteTelemetryMessages: new Map<number, RawVehicleEventPtImtSigaRodoesteV1PayloadVehicleTelemetry>(),
};
