'use client';

import { CreateOrganizationSchema, OrganizationTypeSchema } from '@tmlmobilidade/go-types-core';
import { MultiSelect, Section, Select } from '@tmlmobilidade/go-ui-components';
import { Grid, StandardFormController, Switch, TextInput } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { useOrganizationsAgenciesData } from '../../shared/use-organizations-agencies-data';
import { useOrganizationsCreateFormContext } from '../OrganizationsCreateForm.context';

/* * */

export function OrganizationsCreateBasicInfo() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { capabilities, form } = useOrganizationsCreateFormContext();

	const { error: agenciesError, isLoading: agenciesLoading, options: agenciesOptions } = useOrganizationsAgenciesData();

	//
	// B. Render components

	return (
		<Section gap="md">
			<Grid columns="a" gap="xl">

				<StandardFormController
					control={form.control}
					name="long_name"
					render={({ field, fieldState }) => (
						<TextInput
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('default:organizations.create.SectionBasicInfo.fields.long_name.label')}
							maxLength={CreateOrganizationSchema.shape.long_name.maxLength}
							onBlur={field.onBlur}
							onChange={e => field.onChange(e.currentTarget.value)}
							placeholder={t('default:organizations.create.SectionBasicInfo.fields.long_name.placeholder')}
							value={field.value ?? ''}
							data-autofocus
							withAsterisk
						/>
					)}
				/>

				<StandardFormController
					control={form.control}
					name="short_name"
					render={({ field, fieldState }) => (
						<TextInput
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('default:organizations.create.SectionBasicInfo.fields.short_name.label')}
							maxLength={CreateOrganizationSchema.shape.short_name.maxLength}
							onBlur={field.onBlur}
							onChange={e => field.onChange(e.currentTarget.value)}
							placeholder={t('default:organizations.create.SectionBasicInfo.fields.short_name.placeholder')}
							value={field.value ?? ''}
							withAsterisk
						/>
					)}
				/>

				<StandardFormController
					control={form.control}
					name="organization_type"
					render={({ field, fieldState }) => (
						<Select
							data={OrganizationTypeSchema.options.map(value => ({ label: t(`organizations:shared.types.${value}`), value }))}
							error={fieldState.error?.message}
							label={t('organizations:create.OrganizationsCreateBasicInfo.organization_type')}
							onChange={field.onChange}
							readOnly={!capabilities.editEnabled}
							value={field.value ?? 'other'}
						/>
					)}
				/>

				<StandardFormController
					control={form.control}
					name="agency_ids"
					render={({ field, fieldState }) => (
						<MultiSelect
							data={agenciesOptions}
							disabled={agenciesLoading}
							error={fieldState.error?.message ?? agenciesError}
							label={t('default:organizations.create.SectionBasicInfo.fields.agency_ids.label')}
							onBlur={field.onBlur}
							onChange={field.onChange}
							placeholder={t('default:organizations.create.SectionBasicInfo.fields.agency_ids.placeholder')}
							readOnly={!capabilities.editEnabled}
							value={field.value ?? []}
						/>
					)}
				/>

				<StandardFormController
					control={form.control}
					name="open_data.enabled"
					render={({ field, fieldState }) => (
						<Switch
							checked={field.value ?? false}
							error={fieldState.error?.message}
							label={t('default:organizations.create.SectionBasicInfo.fields.open_data_enabled.label')}
							onChange={field.onChange}
							readOnly={!capabilities.editEnabled}
						/>
					)}
				/>

			</Grid>
		</Section>
	);
}
