'use client';

import { filterPermissionResourceValues, PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { Collapsible, MultiSelect, Section, StandardFormController, TextInput, useAgenciesData, useMePermissions, useStandardFormWatch } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { useVehiclesCreateFormContext } from '../VehiclesCreateForm.context';

/* * */

export function VehiclesCreateFlags() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('default', { keyPrefix: 'vehicles.create.VehiclesCreateFlags' });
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
				<Section key={index} alignItems="center" flexDirection="row" gap="sm">
					<Section gap="sm" padding="none">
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
									w="100%"
									withAsterisk
								/>
							)}
						/>
					</Section>
				</Section>
			))}
		</Collapsible>
	);
}
