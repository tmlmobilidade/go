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

	/** The school ID in GO. */
	_id: z.string(),
	/** The agency that operates the area of the school. */
	agency_id: z.string(),
	/** The official school code, when known. */
	code: z.string().default(''),
	/** The school contact email. */
	email: z.string(),
	/** The name of the school grouping (agrupamento) the school belongs to. */
	grouping: z.string(),
	/** Whether the school was deleted. */
	is_deleted: z.boolean().default(false),
	/** The school name. */
	name: z.string(),
	/** Whether the school is public or private, or null when it is not known. */
	nature: z.enum(['public', 'private']).nullable().default(null),
	/** The publish status shown in the detail header; the single status of a school. */
	publish_status: PublishStatusSchema.default('draft'),
	/** The school website, when known. */
	url: z.union([z.string().url(), z.literal('')]).nullable().default(null),

	//
	// Location

	/** The school street address. */
	address: z.string(),
	/** Latitude of the school main entrance, or null if it was not set. */
	entrance_latitude: LatitudeSchema.nullable().default(null),
	/** Longitude of the school main entrance, or null if it was not set. */
	entrance_longitude: LongitudeSchema.nullable().default(null),
	/** Latitude of the school itself. */
	latitude: LatitudeSchema,
	/** The administrative divisions of the school, resolved from its coordinates (as in stops). */
	location: LocationSchema,
	/** Longitude of the school itself. */
	longitude: LongitudeSchema,
	/** The school postal code. */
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
	/** Whether the school year is organized in semesters or trimesters. */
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
