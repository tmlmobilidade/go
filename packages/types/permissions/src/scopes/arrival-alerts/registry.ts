/* * */

import { z } from 'zod';

import { ArrivalAlertsPermissionActionsSchema } from './actions.js';
import { ArrivalAlertsPermissionScopeSchema } from './scope.js';

/* * */

export const ArrivalAlertsPermissionRegistrySchema = z.object({
	actions: z.array(ArrivalAlertsPermissionActionsSchema),
	scope: ArrivalAlertsPermissionScopeSchema,
});

export type ArrivalAlertsPermissionRegistry = z.infer<typeof ArrivalAlertsPermissionRegistrySchema>;
