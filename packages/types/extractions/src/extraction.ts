/* * */

import { z } from 'zod';

import { DatesAnnotationsV1ExtractionSchema } from './modules/dates/annotations/v1/extraction.js';
import { InfrastructureNodesV1ExtractionSchema } from './modules/infrastructure/nodes/v1/extraction.js';
import { InfrastructureStopsV1ExtractionSchema } from './modules/infrastructure/stops/v1/extraction.js';
import { OfferGtfsV29ExtractionSchema } from './modules/offer/gtfs/v29/extraction.js';
import { OfferZonesV1ExtractionSchema } from './modules/offer/zones/v1/extraction.js';
import { OperationAlertsV1ExtractionSchema } from './modules/operation/alerts/v1/extraction.js';
import { OperationPostersV1ExtractionSchema } from './modules/operation/posters/v1/extraction.js';
import { OperationRidesV1ExtractionSchema } from './modules/operation/rides/v1/extraction.js';
import { OperationRidesV2ExtractionSchema } from './modules/operation/rides/v2/extraction.js';
import { OperationRidesV3ExtractionSchema } from './modules/operation/rides/v3/extraction.js';
import { OperationVehiclesV1ExtractionSchema } from './modules/operation/vehicles/v1/extraction.js';

/* * */

export const ExtractionSchema = z.discriminatedUnion('version', [
	DatesAnnotationsV1ExtractionSchema,
	InfrastructureNodesV1ExtractionSchema,
	InfrastructureStopsV1ExtractionSchema,
	OfferGtfsV29ExtractionSchema,
	OfferZonesV1ExtractionSchema,
	OperationPostersV1ExtractionSchema,
	OperationAlertsV1ExtractionSchema,
	OperationRidesV1ExtractionSchema,
	OperationRidesV2ExtractionSchema,
	OperationRidesV3ExtractionSchema,
	OperationVehiclesV1ExtractionSchema,
]);

export type Extraction = z.infer<typeof ExtractionSchema>;
