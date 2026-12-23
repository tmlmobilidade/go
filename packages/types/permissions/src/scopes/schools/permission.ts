/* * */

import { z } from 'zod';

import { SchoolsPermissionActionsSchema } from './actions.js';
import { SchoolsPermissionScopeSchema } from './scope.js';

/* * */

/**
 * A single permission on the 'schools' scope, as stored in a role.
 * Schools have no permission resources, so a permission applies to every school.
 */
export const SchoolsPermissionSchema = z.object({
	action: SchoolsPermissionActionsSchema,
	scope: SchoolsPermissionScopeSchema,
});

export type SchoolsPermission = z.infer<typeof SchoolsPermissionSchema>;
