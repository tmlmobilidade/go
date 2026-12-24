'use client';

import { Button, ErrorDisplay, Group, Label, MultiSelect, Section } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { useVehiclesListExportContext } from '../VehiclesListExport.context';

/* * */

export function VehiclesListExportBody() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('vehicles', { keyPrefix: 'list.VehiclesListExportBody' });
	const { actions, data, flags } = useVehiclesListExportContext();

	const allSelected = data.agencyOptions.length > 0 && data.properties.agency_ids.length === data.agencyOptions.length;

	//
	// B. Handle actions

	const handleToggleAll = () => {
		actions.setAgencyIds(allSelected ? [] : data.agencyOptions.map(option => option.value));
	};

	//
	// C. Render components

	return (
		<Section gap="sm">
			<Group gap="xs" justify="space-between" w="100%">
				<Label>{t('agencies')}</Label>
				<Button
					disabled={flags.isLoading || !data.agencyOptions.length}
					label={allSelected ? t('clear_selection') : t('select_all')}
					onClick={handleToggleAll}
					variant="transparent"
				/>
			</Group>
			<MultiSelect
				aria-label={t('agencies')}
				data={data.agencyOptions}
				disabled={flags.isLoading}
				nothingFoundMessage={t('no_agencies_found')}
				onChange={actions.setAgencyIds}
				placeholder={data.properties.agency_ids.length ? undefined : t('select_agencies')}
				value={data.properties.agency_ids}
				w="100%"
			/>
			{flags.error && <ErrorDisplay message={flags.error} />}
		</Section>
	);
}
