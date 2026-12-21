/* * */

import { z } from 'zod';

import { ExtractionBaseSchema } from '../../../../shared/base.js';
import { OfferGtfsV30ExtractionCreateSchema } from './create.js';

/* * */

export const OfferGtfsV30ExtractionSchema = ExtractionBaseSchema
	.merge(OfferGtfsV30ExtractionCreateSchema);

export type OfferGtfsV30Extraction = z.infer<typeof OfferGtfsV30ExtractionSchema>;