/* * */

import { z } from 'zod';

/* * */

export const OfferGtfsV30ExtractionVersionValue = 'offer-gtfs-v30';

export const OfferGtfsV30ExtractionVersionSchema = z.literal(OfferGtfsV30ExtractionVersionValue);

export type OfferGtfsV30ExtractionVersion = z.infer<typeof OfferGtfsV30ExtractionVersionSchema>;