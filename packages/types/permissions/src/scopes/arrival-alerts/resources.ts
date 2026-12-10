/* * */

import { z } from 'zod';

/* * */

export const ArrivalAlertsPermissionResourcesSchema = z.object({
	agency_ids: z.array(z.string()).default([]),
});

export type ArrivalAlertsPermissionResources = z.infer<typeof ArrivalAlertsPermissionResourcesSchema>;
