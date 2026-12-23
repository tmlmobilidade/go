/* * */

import { z } from 'zod';

/* * */

/**
 * The actions a role can be given on the 'schools' scope.
 * Only 'read', 'update' and 'edit_coordinates' are offered in the roles management screen.
 * The other actions are kept so roles already stored with them still validate.
 */
const SchoolsPermissionActionsValues = [
	// Not used yet
	'create',
	// Not used yet
	'delete',
	// Move a school and its main entrance on the map
	'edit_coordinates',
	// List and view schools
	'read',
	// Not used yet
	'lock',
	// Edit the general details of a school
	'update',
	// Not used yet
	'update_publish_status',
] as const;

export const SchoolsPermissionActionsSchema = z.enum(SchoolsPermissionActionsValues);

export type SchoolsPermissionActions = z.infer<typeof SchoolsPermissionActionsSchema>;
