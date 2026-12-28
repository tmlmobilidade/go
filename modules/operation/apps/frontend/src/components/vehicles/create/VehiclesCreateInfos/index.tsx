'use client';

import { filterPermissionResourceValues, PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { DateInput, Label, MultiSelect, Section, StandardFormController, TextInput, useAgenciesData, useMePermissions } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import styles from '../VehiclesCreate/styles.module.css';

import { useVehiclesCreateFormContext } from '../VehiclesCreateForm.context';

/* * */

export function VehiclesCreateInfos() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('vehicles', { keyPrefix: 'create.VehiclesCreateInfos' });
	const { capabilities, form } = useVehiclesCreateFormContext();

	const { data: mePermissions } = useMePermissions();
	const { ids, isLoading, options } = useAgenciesData();

	const allowedAgencyIds = new Set(filterPermissionResourceValues({
		action: PermissionCatalog.all.vehicles.actions.create,
		permissions: mePermissions,
		resourceKey: 'agency_ids',
		scope: PermissionCatalog.all.vehicles.scope,
		values: ids,
	}));
	const agenciesOptions = options.filter(option => allowedAgencyIds.has(option.value));

	//
	// B. Render components

	return (
		<Section gap="sm" padding="none">
			<Label variant="muted" caps>{t('title')}</Label>
			<div className={styles.row}>
				<StandardFormController
					control={form.control}
					name="_id"
					render={({ field, fieldState }) => (
						<TextInput
							ref={field.ref}
							error={fieldState.error?.message}
							label={t('fields._id.label')}
							onBlur={field.onBlur}
							onChange={event => field.onChange(event.currentTarget.value)}
							placeholder={t('fields._id.placeholder')}
							readOnly={!capabilities.editEnabled}
							value={field.value ?? ''}
							withAsterisk
						/>
					)}
				/>
				<StandardFormController
					control={form.control}
					name="registration_date"
					render={({ field, fieldState }) => (
						<DateInput
							ref={field.ref}
							error={fieldState.error?.message}
							label={t('fields.registration_date.label')}
							onBlur={field.onBlur}
							onChange={value => field.onChange(value == null ? '' : String(value))}
							placeholder={t('fields.registration_date.placeholder')}
							readOnly={!capabilities.editEnabled}
							value={field.value ? Number(field.value) as OperationalDateInt : null}
							valueFormat="YYYY-MM-DD"
							withAsterisk
						/>
					)}
				/>
			</div>
			<StandardFormController
				control={form.control}
				name="flags.0.agency_ids"
				render={({ field, fieldState }) => (
					<MultiSelect
						ref={field.ref}
						data={agenciesOptions}
						disabled={isLoading || !capabilities.editEnabled}
						error={fieldState.error?.message}
						label={t('fields.agency_ids.label')}
						onBlur={field.onBlur}
						onChange={field.onChange}
						placeholder={t('fields.agency_ids.placeholder')}
						value={field.value ?? []}
						w="100%"
						withAsterisk
					/>
				)}
			/>
		</Section>
	);
}
