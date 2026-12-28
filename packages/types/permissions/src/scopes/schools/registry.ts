/* * */

import { z } from 'zod';

import { SchoolsPermissionActionsSchema } from './actions.js';
import { SchoolsPermissionScopeSchema } from './scope.js';

/* * */

/**
 * A set of actions on the 'schools' scope, used to ask whether the user has any of them.
 */
export const SchoolsPermissionRegistrySchema = z.object({
	actions: z.array(SchoolsPermissionActionsSchema),
	scope: SchoolsPermissionScopeSchema,
});

export type SchoolsPermissionRegistry = z.infer<typeof SchoolsPermissionRegistrySchema>;
