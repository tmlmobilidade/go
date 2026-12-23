/* * */
import { LatitudeSchema, LongitudeSchema } from '@tmlmobilidade/go-types-geo';
import { LocationSchema } from '@tmlmobilidade/go-types-locations';
import { BaseDocumentSchema, OperationalDateIntSchema, PublishStatusSchema } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

import { SchoolCycleItemSchema } from './cycle.js';

/* * */

export const SchoolSchema = BaseDocumentSchema.extend({

	//
	// General

	_id: z.string(),
	agency_id: z.string(),
	code: z.string().default(''),
	email: z.string(),
	grouping: z.string(),
	is_deleted: z.boolean().default(false),
	name: z.string(),
	nature: z.enum(['public', 'private']).nullable().default(null),
	publish_status: PublishStatusSchema.default('draft'),
	url: z.union([z.string().url(), z.literal('')]).nullable().default(null),

	//
	// Location

	address: z.string(),
	entrance_latitude: LatitudeSchema.nullable().default(null),
	entrance_longitude: LongitudeSchema.nullable().default(null),
	latitude: LatitudeSchema,
	location: LocationSchema,
	longitude: LongitudeSchema,
	postal_code: z.string(),

	//
	// Education

	cycles: z.array(SchoolCycleItemSchema).default([]),
	period_organization: z.enum(['semester', 'trimester']),

	//
	// Operations

	stops: z.array(z.string()).default([]),
	validation_date: OperationalDateIntSchema.nullable().default(null),

});

export type School = z.infer<typeof SchoolSchema>;
