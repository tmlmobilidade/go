/* * */

import { LanguageTagSchema } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

import { GtfsTernarySchema } from '../shared/ternary.js';

/* * */

export const GtfsAgencySchema = z.object({
	agency_email: z.string().nullish().default(''),
	agency_fare_url: z.string().nullish().default(''),
	agency_id: z.string(),
	agency_lang: LanguageTagSchema.nullish().default('pt'),
	agency_name: z.string(),
	agency_phone: z.string().nullish().default(''),
	agency_timezone: z.string(),
	agency_url: z.string().nullish().default(''),
	cemv_support: GtfsTernarySchema.default('0'),
});

/**
 * Represents an agency in the GTFS format.
 * An agency is a group of transit services that are operated by a single entity.
 * It includes information such as the agency ID, name, phone, email, and URL.
 */
export type GtfsAgency = z.infer<typeof GtfsAgencySchema>;
