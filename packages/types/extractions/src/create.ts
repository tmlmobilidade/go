/* * */

import { z } from 'zod';

import { DatesAnnotationsV1ExtractionCreateSchema } from './modules/dates/annotations/v1/create.js';
import { InfrastructureNodesV1ExtractionCreateSchema } from './modules/infrastructure/nodes/v1/create.js';
import { InfrastructureStopsV1ExtractionCreateSchema } from './modules/infrastructure/stops/v1/create.js';
import { OfferGtfsV29ExtractionCreateSchema } from './modules/offer/gtfs/v29/create.js';
import { OfferZonesV1ExtractionCreateSchema } from './modules/offer/zones/v1/create.js';
import { OperationAlertsV1ExtractionCreateSchema } from './modules/operation/alerts/v1/create.js';
import { OperationPostersV1ExtractionCreateSchema } from './modules/operation/posters/v1/create.js';
import { OperationRidesV1ExtractionCreateSchema } from './modules/operation/rides/v1/create.js';
import { OperationRidesV2ExtractionCreateSchema } from './modules/operation/rides/v2/create.js';
import { OperationRidesV3ExtractionCreateSchema } from './modules/operation/rides/v3/create.js';
import { OperationVehiclesV1ExtractionCreateSchema } from './modules/operation/vehicles/v1/create.js';

/* * */

export const ExtractionCreateSchema = z.discriminatedUnion('version', [
	DatesAnnotationsV1ExtractionCreateSchema,
	InfrastructureNodesV1ExtractionCreateSchema,
	InfrastructureStopsV1ExtractionCreateSchema,
	OfferGtfsV29ExtractionCreateSchema,
	OfferZonesV1ExtractionCreateSchema,
	OperationPostersV1ExtractionCreateSchema,
	OperationAlertsV1ExtractionCreateSchema,
	OperationRidesV1ExtractionCreateSchema,
	OperationRidesV2ExtractionCreateSchema,
	OperationRidesV3ExtractionCreateSchema,
	OperationVehiclesV1ExtractionCreateSchema,
]);

export type ExtractionCreate = z.infer<typeof ExtractionCreateSchema>;
