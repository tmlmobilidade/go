'use client';

import { ErrorDisplay, MultiSelect, Section } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { useVehiclesListExportContext } from '../VehiclesListExport.context';

/* * */

export function VehiclesListExportBody() {
	const { t } = useTranslation('vehicles', { keyPrefix: 'list.VehiclesListExportBody' });
	const { actions, data, flags } = useVehiclesListExportContext();

	return (
		<Section gap="md">
			<MultiSelect
				data={data.agencyOptions}
				disabled={flags.isLoading}
				label={t('agencies')}
				nothingFoundMessage={t('no_agencies_found')}
				onChange={actions.setAgencyIds}
				placeholder={t('select_agencies')}
				value={data.properties.agency_ids}
			/>
			{flags.error && <ErrorDisplay message={flags.error} />}
		</Section>
	);
}
