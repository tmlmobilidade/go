/* * */

import { z } from 'zod';

import { ArrivalAlertsPermissionActionsSchema } from './actions.js';
import { ArrivalAlertsPermissionResourcesSchema } from './resources.js';
import { ArrivalAlertsPermissionScopeSchema } from './scope.js';

/* * */

export const ArrivalAlertsPermissionSchema = z.object({
	action: ArrivalAlertsPermissionActionsSchema,
	resources: ArrivalAlertsPermissionResourcesSchema.prefault({}),
	scope: ArrivalAlertsPermissionScopeSchema,
});

export type ArrivalAlertsPermission = z.infer<typeof ArrivalAlertsPermissionSchema>;
