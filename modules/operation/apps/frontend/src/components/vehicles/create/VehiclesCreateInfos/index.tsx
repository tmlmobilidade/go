'use client';

import { filterPermissionResourceValues, PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { Collapsible, DateInput, Grid, MultiSelect, Section, StandardFormController, TextInput, useAgenciesData, useMePermissions, useStandardFormWatch } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { useVehiclesCreateFormContext } from '../VehiclesCreateForm.context';

/* * */

export function VehiclesCreateInfos() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('default', { keyPrefix: 'vehicles.create.VehiclesCreateInfos' });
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

	const flags = useStandardFormWatch({ control: form.control, name: 'flags' });

	//
	// B. Render components

	return (
		<Collapsible title={t('title')} defaultOpen>
			{flags.map((_, index) => (
				<Section key={index} gap="sm">
					<Grid columns="ab" gap="md">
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
									readOnly={!capabilities.editEnabled}
									value={field.value ? Number(field.value) as OperationalDateInt : null}
									withAsterisk
								/>
							)}
						/>
					</Grid>
					<StandardFormController
						control={form.control}
						name={`flags.${index}.agency_ids`}
						render={({ field, fieldState }) => (
							<MultiSelect
								ref={field.ref}
								data={agenciesOptions}
								disabled={isLoading || !capabilities.editEnabled}
								error={fieldState.error?.message}
								label={t('fields.agency_ids.label')}
								onBlur={field.onBlur}
								onChange={field.onChange}
								value={field.value ?? []}
								w="100%"
								withAsterisk
							/>
						)}
					/>
					<StandardFormController
						control={form.control}
						name={`flags.${index}.vehicle_id`}
						render={({ field, fieldState }) => (
							<TextInput
								ref={field.ref}
								error={fieldState.error?.message}
								label={t('fields.vehicle_id.label')}
								onBlur={field.onBlur}
								onChange={event => field.onChange(event.currentTarget.value)}
								placeholder={t('fields.vehicle_id.placeholder')}
								readOnly={!capabilities.editEnabled}
								value={field.value ?? ''}
								withAsterisk
							/>
						)}
					/>
				</Section>
			))}
		</Collapsible>
	);
}
