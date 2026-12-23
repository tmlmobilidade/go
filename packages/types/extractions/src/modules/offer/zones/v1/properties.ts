/* * */

import { z } from 'zod';

/* * */

/** The active Zones list filters. */
export const OfferZonesV1ExtractionPropertiesSchema = z.object({

	agency_ids: z
		.array(z.string().min(1))
		.min(1),

});

export type OfferZonesV1ExtractionProperties = z.infer<typeof OfferZonesV1ExtractionPropertiesSchema>;
