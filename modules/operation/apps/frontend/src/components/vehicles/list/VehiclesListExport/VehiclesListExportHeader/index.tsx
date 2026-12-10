'use client';

import { IconFileDownload } from '@tabler/icons-react';
import { Button, Label, Spacer, Toolbar } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { useVehiclesListExportContext } from '../VehiclesListExport.context';
import { closeVehiclesListExportModal } from '../VehiclesListExport.modal';

/* * */

export function VehiclesListExportHeader() {
	const { t } = useTranslation('vehicles', { keyPrefix: 'list.VehiclesListExportHeader' });
	const { actions, data, flags } = useVehiclesListExportContext();

	const exportLabel = flags.isCounting
		? t('counting')
		: t('submit', { count: data.properties.vehicle_codes.length });

	return (
		<Toolbar>
			<Label size="lg">{t('title')}</Label>
			<Spacer />
			<Button disabled={flags.isLoading} label={t('cancel')} onClick={closeVehiclesListExportModal} variant="secondary" />
			<Button
				disabled={!flags.canExport}
				icon={<IconFileDownload size={16} />}
				label={exportLabel}
				loading={flags.isLoading}
				onClick={actions.exportVehicles}
			/>
		</Toolbar>
	);
}
