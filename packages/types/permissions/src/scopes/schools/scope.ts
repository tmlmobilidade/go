/* * */

import { z } from 'zod';

/* * */

/**
 * The permission scope for schools, in the infrastructure module.
 */
export const SchoolsPermissionScopeSchema = z.literal('schools');

export type SchoolsPermissionScope = z.infer<typeof SchoolsPermissionScopeSchema>;
