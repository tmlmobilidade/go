'use client';

import { IconFileDownload } from '@tabler/icons-react';
import { Button, CloseButton, Group, Label, Section } from '@tmlmobilidade/ui';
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
		<Section alignItems="center" flexDirection="row" flexWrap="wrap" gap="sm">
			<Group gap="sm" wrap="nowrap">
				<CloseButton ariaLabel={t('close')} onClick={closeVehiclesListExportModal} type="close" />
				<Label size="lg" singleLine>{t('title')}</Label>
			</Group>
			<Button
				aria-live="polite"
				disabled={!flags.canExport}
				icon={<IconFileDownload size={16} />}
				label={exportLabel}
				loading={flags.isLoading}
				ml="auto"
				onClick={actions.exportVehicles}
			/>
		</Section>
	);
}
