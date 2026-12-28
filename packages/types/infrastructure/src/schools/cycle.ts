/* * */

import { z } from 'zod';

/* * */

/**
 * The education cycles a school can offer.
 */
export const SchoolCycleValues = [
	'pre_school',
	'basic_1',
	'basic_2',
	'basic_3',
	'secondary',
	'professional',
	'special',
	'artistic',
	'university',
	'other',
] as const;

export const SchoolCycleSchema = z.enum(SchoolCycleValues);

export type SchoolCycle = z.infer<typeof SchoolCycleSchema>;

/* * */

const SchoolCycleTimeSchema = z.iso.time({ precision: -1 }).nullable().default(null);

/**
 * An education cycle offered by a school and its main entry and exit times (HH:mm).
 */
export const SchoolCycleItemSchema = z.object({
	afternoon_entry: SchoolCycleTimeSchema,
	afternoon_exit: SchoolCycleTimeSchema,
	cycle: SchoolCycleSchema,
	morning_entry: SchoolCycleTimeSchema,
	morning_exit: SchoolCycleTimeSchema,
});

export type SchoolCycleItem = z.infer<typeof SchoolCycleItemSchema>;
