/* * */

import { z } from 'zod';

/* * */

const ArrivalAlertsPermissionActionsValues = ['create', 'read', 'update', 'delete'] as const;

export const ArrivalAlertsPermissionActionsSchema = z.enum(ArrivalAlertsPermissionActionsValues);

export type ArrivalAlertsPermissionActions = z.infer<typeof ArrivalAlertsPermissionActionsSchema>;
