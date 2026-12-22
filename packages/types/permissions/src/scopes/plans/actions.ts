/* * */

import { z } from 'zod';

/* * */

const PlansPermissionActionsValues = [
	'create',
	'delete',
	'read',
	'lock',
	'update',
	'update_feed_info_dates',
	'update_gtfs_plan',
	'read_apex_file',
	'update_apex_file',
	'delete_apex_file',
	'send_apex_notification',
	'generate_pdf_posters',
	'admin',
] as const;

export const PlansPermissionActionsSchema = z.enum(PlansPermissionActionsValues);

export type PlansPermissionActions = z.infer<typeof PlansPermissionActionsSchema>;
