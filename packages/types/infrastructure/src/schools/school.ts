/* * */
import { LatitudeSchema, LongitudeSchema } from '@tmlmobilidade/go-types-geo';
import { LocationSchema } from '@tmlmobilidade/go-types-locations';
import { BaseDocumentSchema, OperationalDateIntSchema, PublishStatusSchema } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

/* * */

/**
 * A school, in the infrastructure module.
 * Schools were imported from CM and are kept in GO so they can be shown on the map,
 * linked to stops and validated by the staff.
 */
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
	// One boolean per education cycle the school offers (see SchoolCycleValues).

	artistic: z.boolean().default(false),
	basic_1: z.boolean().default(false),
	basic_2: z.boolean().default(false),
	basic_3: z.boolean().default(false),
	high_school: z.boolean().default(false),
	other: z.boolean().default(false),
	period_organization: z.enum(['semester', 'trimester']),
	pre_school: z.boolean().default(false),
	professional: z.boolean().default(false),
	special: z.boolean().default(false),
	university: z.boolean().default(false),

	//
	// Operations

	/** IDs of the stops that serve the school. */
	stops: z.array(z.string()).default([]),
	/** The date the school data was last validated, or null if it never was. */
	validation_date: OperationalDateIntSchema.nullable().default(null),

});

export type School = z.infer<typeof SchoolSchema>;
