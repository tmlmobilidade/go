'use client';

import { IconEqual, IconEqualNot } from '@tabler/icons-react';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { Checkbox, DeleteButton, MultiSelect, Section, StandardFormController, Surface, TextInput, useStandardFormWatch } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import styles from '../VehiclesDetail/styles.module.css';

import { useVehiclesAgenciesData } from '../../shared/use-vehicles-agencies-data';
import { useVehiclesDetailFormContext } from '../VehiclesDetailForm.context';

/* * */

export function VehiclesDetailFlags({ index }: { index: number }) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('vehicles', { keyPrefix: 'detail.VehiclesDetailFlags' });

	const { capabilities, form } = useVehiclesDetailFormContext();

	const vehicleId = useStandardFormWatch({ control: form.control, name: '_id' });

	const isHarmonized = useStandardFormWatch({ control: form.control, name: `flags.${index}.is_harmonized` });

	const { options: agenciesOptions } = useVehiclesAgenciesData({
		permissions: { actions: [PermissionCatalog.all.vehicles.actions.read, PermissionCatalog.all.vehicles.actions.update], scope: PermissionCatalog.all.vehicles.scope },
	});

	//
	// B. Handle actions

	const handleDeleteFlagItem = () => {
		const latestValues = form.getValues('flags');
		form.setValue('flags', latestValues?.filter((_, i) => i !== index) ?? [], { shouldDirty: true });
	};

	//
	// C. Render components

	return (
		<Surface variant="bordered">
			<Section gap="sm" padding="sm">
				<div className={styles.row}>
					<StandardFormController
						control={form.control}
						name={`flags.${index}.agency_ids`}
						render={({ field, fieldState }) => (
							<MultiSelect
								data={agenciesOptions}
								disabled={isHarmonized}
								error={fieldState.error?.message}
								label={t('fields.agency_ids.label')}
								onChange={field.onChange}
								placeholder={field.value?.length ? undefined : t('fields.agency_ids.placeholder')}
								readOnly={!capabilities.editEnabled}
								value={field.value ?? []}
								w="100%"
							/>
						)}
					/>

					<StandardFormController
						control={form.control}
						name={`flags.${index}.vehicle_id`}
						render={({ field, fieldState }) => (
							<TextInput
								ref={field.ref}
								disabled={isHarmonized}
								error={fieldState.error?.message}
								label={t('fields.vehicle_id.label')}
								leftSection={vehicleId && field.value === vehicleId ? <IconEqual color="var(--color-status-success-primary)" /> : <IconEqualNot color="var(--color-status-danger-primary)" />}
								onBlur={field.onBlur}
								onChange={field.onChange}
								placeholder={t('fields.vehicle_id.placeholder')}
								readOnly={!capabilities.editEnabled}
								value={field.value ?? ''}
								w="100%"
							/>
						)}
					/>
				</div>
				<Section alignItems="center" flexDirection="row" gap="sm" justifyContent="space-between" padding="none">
					<StandardFormController
						control={form.control}
						name={`flags.${index}.is_harmonized`}
						render={({ field }) => (
							<Checkbox
								checked={field.value ?? false}
								disabled={!capabilities.editEnabled}
								label={t('fields.is_harmonized.label')}
								onChange={event => field.onChange(event.currentTarget.checked)}
							/>
						)}
					/>
					{capabilities.editEnabled && <DeleteButton isDisabled={isHarmonized} onDelete={handleDeleteFlagItem} />}
				</Section>
			</Section>
		</Surface>
	);
}
