/* * */

import { z } from 'zod';

import { ExtractionBaseCreateSchema } from '../../../../shared/base-create.js';
import { OfferGtfsV30ExtractionPropertiesSchema } from './properties.js';
import { OfferGtfsV30ExtractionVersionSchema } from './version.js';

/* * */

export const OfferGtfsV30ExtractionCreateSchema = ExtractionBaseCreateSchema.extend({
	properties: OfferGtfsV30ExtractionPropertiesSchema,
	version: OfferGtfsV30ExtractionVersionSchema,
});

export type OfferGtfsV30ExtractionCreate = z.infer<typeof OfferGtfsV30ExtractionCreateSchema>;