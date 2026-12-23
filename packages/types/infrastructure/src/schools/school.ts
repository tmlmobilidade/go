/* * */
import { LatitudeSchema, LongitudeSchema } from '@tmlmobilidade/go-types-geo';
import { BaseDocumentSchema, OperationalDateSchema, PublishStatusSchema } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

/* * */

export const SchoolSchema = BaseDocumentSchema.extend({
	_id: z.string(),
	address: z.string(),
	agency_id: z.string(),
	artistic: z.boolean().default(false),
	basic_1: z.boolean().default(false),
	basic_2: z.boolean().default(false),
	basic_3: z.boolean().default(false),
	code: z.string().default(''),
	district_id: z.string(),
	district_name: z.string(),
	email: z.string(),
	entrance_latitude: LatitudeSchema.nullable().default(null),
	entrance_longitude: LongitudeSchema.nullable().default(null),
	grouping: z.string(),
	high_school: z.boolean().default(false),
	is_deleted: z.boolean().default(false),
	latitude: LatitudeSchema.nullable().default(null),
	locality: z.string(),
	longitude: LongitudeSchema.nullable().default(null),
	municipality_id: z.string(),
	municipality_name: z.string(),
	name: z.string(),
	nature: z.enum(['public', 'private']),
	other: z.boolean().default(false),
	parish_name: z.string(),
	period_organization: z.enum(['semester', 'trimester']),
	postal_code: z.string(),
	pre_school: z.boolean().default(false),
	professional: z.boolean().default(false),
	publish_status: PublishStatusSchema.default('draft'),
	region_id: z.string(),
	region_name: z.string(),
	special: z.boolean().default(false),
	stops: z.array(z.string()).default([]),
	university: z.boolean().default(false),
	url: z.union([z.string().url(), z.literal('')]).nullable().default(null),
	validation_date: OperationalDateSchema.nullable().default(null),
});

export type School = z.infer<typeof SchoolSchema>;
