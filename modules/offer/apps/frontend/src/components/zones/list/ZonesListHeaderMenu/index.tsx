'use client';

import { IconFileDownload, IconPlus } from '@tabler/icons-react';
import { hasPermission, PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { ToolbarActions, type ToolbarActionsItemType, useMePermissions } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { openCreateZoneModal } from '../../create/ZoneCreate.modal';
import { openZonesExtractModal } from '../../extract/ZonesExtract.modal';
import { useZonesListData } from '../use-zones-list-data';

/* * */

export function ZonesListHeaderMenu() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { data: mePermissions } = useMePermissions();
	const { data, error, isLoading, isValidating } = useZonesListData();

	//
	// B. Transform data

	const menuActions = useMemo(() => {
		const actions: ToolbarActionsItemType[] = [];

		if (hasPermission(mePermissions, { action: PermissionCatalog.all.zones.actions.create, scope: PermissionCatalog.all.zones.scope })) {
			actions.push({
				icon: <IconPlus />,
				label: t('default:zones.create.title'),
				onClick: openCreateZoneModal,
			});
		}

		if (hasPermission(mePermissions, { action: PermissionCatalog.all.zones.actions.nav, scope: PermissionCatalog.all.zones.scope })) {
			actions.push({
				disabled: isLoading || isValidating || !!error || !data.length,
				icon: <IconFileDownload />,
				label: t('default:zones.list.actions.extract.label'),
				onClick: openZonesExtractModal,
			});
		}

		return actions;
	}, [data.length, error, isLoading, isValidating, mePermissions, t]);

	//
	// C. Render components

	if (!menuActions.length) return null;

	return (
		<ToolbarActions groups={[{ actions: menuActions }]} />
	);
}
