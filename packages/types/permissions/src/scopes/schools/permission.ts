/* * */

import { z } from 'zod';

import { SchoolsPermissionActionsSchema } from './actions.js';
import { SchoolsPermissionScopeSchema } from './scope.js';

/* * */

export const SchoolsPermissionSchema = z.object({
	action: SchoolsPermissionActionsSchema,
	scope: SchoolsPermissionScopeSchema,
});

export type SchoolsPermission = z.infer<typeof SchoolsPermissionSchema>;
