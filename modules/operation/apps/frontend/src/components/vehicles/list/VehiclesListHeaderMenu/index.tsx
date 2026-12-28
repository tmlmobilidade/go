'use client';

import { openVehiclesCreateModal } from '@/components/vehicles/create/VehiclesCreate.modal';
import { openVehiclesImportModal } from '@/components/vehicles/import/VehiclesImport.modal';
import { IconFileDownload, IconPlus, IconUpload } from '@tabler/icons-react';
import { hasPermission, PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { ToolbarActions, type ToolbarActionsItemType, useMePermissions } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useVehiclesListFilterAgency } from '../filters/VehiclesListFilterAgency/use-vehicles-list-filter-agency';
import { openVehiclesListExportModal } from '../VehiclesListExport/VehiclesListExport.modal';

/* * */

export function VehiclesListHeaderMenu() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { data: mePermissions } = useMePermissions();
	const filterAgency = useVehiclesListFilterAgency();

	//
	// B. Transform data

	const menuActions = useMemo(() => {
		const actions: ToolbarActionsItemType[] = [];

		if (hasPermission(mePermissions, {
			action: PermissionCatalog.all.vehicles.actions.create,
			scope: PermissionCatalog.all.vehicles.scope,
		})) {
			actions.push({
				icon: <IconPlus />,
				label: t('vehicles:list.VehiclesListHeaderMenu.create'),
				onClick: openVehiclesCreateModal,
			});
			actions.push({
				icon: <IconUpload />,
				label: t('vehicles:list.VehiclesListHeaderMenu.import'),
				onClick: openVehiclesImportModal,
			});
		}

		if (hasPermission(mePermissions, { action: PermissionCatalog.all.vehicles.actions.read, scope: PermissionCatalog.all.vehicles.scope })) {
			actions.push({
				disabled: !filterAgency.options.length,
				icon: <IconFileDownload />,
				label: t('vehicles:list.VehiclesListHeaderMenu.export'),
				onClick: openVehiclesListExportModal,
			});
		}

		return actions;
	}, [filterAgency.options.length, mePermissions, t]);

	//
	// C. Render components

	return (
		<ToolbarActions groups={[{ actions: menuActions }]} />
	);
}
