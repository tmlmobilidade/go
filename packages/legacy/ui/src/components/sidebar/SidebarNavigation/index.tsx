'use client';

import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { useMemo } from 'react';

import styles from './styles.module.css';

import { useMeContext } from '../../../contexts/Me.context';
import { type SidebarNavigationGroupItemType, sidebarNavigationGroups, type SidebarNavigationGroupType } from '../sidebar-navigation';
import { useSidebarContext } from '../Sidebar.context';
import { SidebarNavigationGroup } from '../SidebarNavigationGroup';

/* * */

export function SidebarNavigation() {
	//

	//
	// A. Setup variables

	const meContext = useMeContext();
	const sidebarContext = useSidebarContext();

	//
	// B. Transform data

	const enabledNavigationGroups: SidebarNavigationGroupType[] = useMemo(() => {
		// Return empty array if user has no permissions
		const permissions = meContext.data.permissions;
		if (!permissions) return [];
		// Filter groups to only include those with enabled items
		return sidebarNavigationGroups
			.map(group => ({
				...group,
				items: group.items.filter((item: SidebarNavigationGroupItemType) => {
					// Return true if item needs no permissions
					if (!item.permissions.length) return true;
					// Check if the user has the required permissions
					return item.permissions.some((permissionObject) => {
						return PermissionCatalog.hasPermission(permissions, permissionObject.scope, permissionObject.action);
					});
				}),
			}))
			.filter((group) => {
				// Filter groups to only include those
				// with at least one enabled item
				return group.items.length;
			});
	}, [meContext.data.permissions]);

	//
	// B. Render components

	return (
		<div
			className={styles.container}
			data-expanded={sidebarContext.presentation.visual_mode !== 'collapsed'}
		>
			{enabledNavigationGroups.map(group => (
				<SidebarNavigationGroup key={group._id} group={group} />
			))}
		</div>
	);
}
