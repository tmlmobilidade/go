interface UserOrganization {
	organization_id: string
}

/**
 * Keep users assigned to the selected organizations.
 * An inactive filter, or a selection with nothing checked, keeps the full list.
 */
export function filterUsersByOrganization<T extends UserOrganization>(users: T[] | undefined, organizationIds: string[], active: boolean): T[] | undefined {
	if (!users || !active || organizationIds.length === 0) return users;
	const selected = new Set(organizationIds);
	return users.filter(user => selected.has(user.organization_id));
}
