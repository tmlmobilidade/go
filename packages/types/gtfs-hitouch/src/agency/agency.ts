/* * */

import { z } from 'zod';

/* * */

/**
 * @deprecated Use the `GtfsHitouchAgencySchema` instead.
 */
export const AgencySchema = z.object({
	agency_email: z.string().optional(),
	agency_fare_url: z.string().optional(),
	agency_id: z.string(),
	agency_lang: z.string().optional(),
	agency_name: z.string(),
	agency_phone: z.string().optional(),
	agency_timezone: z.string(),
	agency_url: z.string().url(),
});

/**
 * @deprecated Use the `GtfsHitouchAgency` instead.
 */
export type Agency = z.output<typeof AgencySchema>;
