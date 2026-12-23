/* * */

import { z } from 'zod';

/* * */

/**
 * The education cycles a school can offer.
 * Each value is also the name of a boolean field in SchoolSchema.
 */
export const SchoolCycleValues = [
	'pre_school',
	'basic_1',
	'basic_2',
	'basic_3',
	'high_school',
	'professional',
	'special',
	'artistic',
	'university',
	'other',
] as const;

export const SchoolCycleSchema = z.enum(SchoolCycleValues);

export type SchoolCycle = z.infer<typeof SchoolCycleSchema>;
