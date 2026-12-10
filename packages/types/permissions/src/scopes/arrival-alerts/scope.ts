/* * */

import { z } from 'zod';

/* * */

export const ArrivalAlertsPermissionScopeSchema = z.literal('arrival_alerts');

export type ArrivalAlertsPermissionScope = z.infer<typeof ArrivalAlertsPermissionScopeSchema>;
