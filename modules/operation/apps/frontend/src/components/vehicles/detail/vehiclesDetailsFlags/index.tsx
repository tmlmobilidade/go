'use client';

import { IconEqual, IconEqualNot } from '@tabler/icons-react';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { Checkbox, DeleteButton, MultiSelect, Section, StandardFormController, Surface, TextInput, useStandardFormWatch } from '@tmlmobilidade/ui';
import { useState } from 'react';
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

	// A longer operator code may start with the vehicle ID. Let the user finish typing.
	const [isEditingCode, setIsEditingCode] = useState(false);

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
			<Section alignItems="center" flexDirection="row" gap="sm" padding="sm">
				<div className={styles.row}>
					<StandardFormController
						control={form.control}
						name={`flags.${index}.agency_ids`}
						render={({ field, fieldState }) => (
							<MultiSelect
								data={agenciesOptions}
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
						render={({ field, fieldState }) => {
							const matchesVehicleId = !!vehicleId && field.value === vehicleId;

							return (
								<Section gap="xs" padding="none">
									<TextInput
										ref={field.ref}
										error={fieldState.error?.message}
										label={t('fields.vehicle_id.label')}
										leftSection={matchesVehicleId ? <IconEqual color="var(--color-status-success-primary)" /> : <IconEqualNot color="var(--color-status-danger-primary)" />}
										onChange={field.onChange}
										onFocus={() => setIsEditingCode(!matchesVehicleId)}
										placeholder={t('fields.vehicle_id.placeholder')}
										readOnly={!capabilities.editEnabled || (matchesVehicleId && !isEditingCode)}
										value={field.value ?? ''}
										w="100%"
										onBlur={() => {
											setIsEditingCode(false);
											field.onBlur();
										}}
									/>
									<Checkbox
										checked={matchesVehicleId}
										disabled={!capabilities.editEnabled || !vehicleId}
										label={t('fields.vehicle_id.use_vehicle_id')}
										onChange={event => field.onChange(event.currentTarget.checked ? vehicleId : '')}
									/>
								</Section>
							);
						}}
					/>
				</div>
				{capabilities.editEnabled && <DeleteButton onDelete={handleDeleteFlagItem} />}
			</Section>
		</Surface>
	);
}
