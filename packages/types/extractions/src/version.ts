/* * */

import { z } from 'zod';

import { DatesAnnotationsV1ExtractionVersionValue } from './modules/dates/annotations/v1/version.js';
import { InfrastructureNodesV1ExtractionVersionValue } from './modules/infrastructure/nodes/v1/version.js';
import { InfrastructureStopsV1ExtractionVersionValue } from './modules/infrastructure/stops/v1/version.js';
import { OfferGtfsV29ExtractionVersionValue } from './modules/offer/gtfs/v29/version.js';
import { OfferZonesV1ExtractionVersionValue } from './modules/offer/zones/v1/version.js';
import { OperationAlertsV1ExtractionVersionValue } from './modules/operation/alerts/v1/version.js';
import { OperationPostersV1ExtractionVersionValue } from './modules/operation/posters/v1/version.js';
import { OperationRidesV1ExtractionVersionValue } from './modules/operation/rides/v1/version.js';
import { OperationRidesV2ExtractionVersionValue } from './modules/operation/rides/v2/version.js';
import { OperationRidesV3ExtractionVersionValue } from './modules/operation/rides/v3/version.js';
import { OperationVehiclesV1ExtractionVersionValue } from './modules/operation/vehicles/v1/version.js';

/* * */

export const ExtractionVersionValues = [
	DatesAnnotationsV1ExtractionVersionValue,
	InfrastructureNodesV1ExtractionVersionValue,
	InfrastructureStopsV1ExtractionVersionValue,
	OfferGtfsV29ExtractionVersionValue,
	OfferZonesV1ExtractionVersionValue,
	OperationPostersV1ExtractionVersionValue,
	OperationAlertsV1ExtractionVersionValue,
	OperationRidesV1ExtractionVersionValue,
	OperationRidesV2ExtractionVersionValue,
	OperationRidesV3ExtractionVersionValue,
	OperationVehiclesV1ExtractionVersionValue,
] as const;

export const ExtractionVersionSchema = z.enum(ExtractionVersionValues);

export type ExtractionVersion = z.infer<typeof ExtractionVersionSchema>;
