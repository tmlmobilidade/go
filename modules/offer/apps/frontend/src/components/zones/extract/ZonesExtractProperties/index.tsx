'use client';

import { OfferZonesV1ExtractionVersionValue } from '@tmlmobilidade/go-types-extractions';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { Grid, MultiSelect, Section, Select, StandardFormController, TextInput } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { useZonesAgenciesData } from '../../shared/use-zones-agencies-data';
import { useZonesExtractFormContext } from '../ZonesExtractForm.context';

/* * */

export function ZonesExtractProperties() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { capabilities, form } = useZonesExtractFormContext();
	const { isLoading: agenciesLoading, options: agenciesOptions } = useZonesAgenciesData({
		permissions: { actions: [PermissionCatalog.all.zones.actions.nav], scope: PermissionCatalog.all.zones.scope },
	});

	//
	// B. Render components

	return (
		<Section gap="md">
			<StandardFormController
				control={form.control}
				name="version"
				render={({ field, fieldState }) => (
					<Select
						clearable={false}
						disabled={!capabilities?.editEnabled}
						error={fieldState.error?.message}
						label={t('default:zones.extract.ZonesExtractProperties.fields.version.label')}
						onChange={field.onChange}
						value={field.value}
						data={[
							{ label: t('shared:extractions.versions.offer-zones-v1.title'), value: OfferZonesV1ExtractionVersionValue },
						]}
					/>
				)}
			/>
			<Grid columns="ab" gap="md">
				<StandardFormController
					control={form.control}
					name="properties.agency_ids"
					render={({ field, fieldState }) => (
						<MultiSelect
							data={agenciesOptions}
							disabled={!capabilities?.editEnabled || agenciesLoading}
							error={fieldState.error?.message}
							label={t('default:zones.extract.ZonesExtractProperties.fields.agency_ids.label')}
							onChange={field.onChange}
							placeholder={t('default:zones.extract.ZonesExtractProperties.placeholder')}
							value={field.value ?? []}
							w="100%"
						/>
					)}
				/>
				<StandardFormController
					control={form.control}
					name="properties.search"
					render={({ field, fieldState }) => (
						<TextInput
							disabled={!capabilities?.editEnabled}
							error={fieldState.error?.message}
							label={t('default:zones.extract.ZonesExtractProperties.fields.search.label')}
							onChange={field.onChange}
							value={field.value ?? ''}
						/>
					)}
				/>
			</Grid>
		</Section>
	);
}
