'use client';

import { VehicleEmissionValues, VehiclePropulsionValues, VehicleTypeValues } from '@tmlmobilidade/go-types-operation';
import { Label, Section, Select, StandardFormController, TextInput } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import styles from '../VehiclesCreate/styles.module.css';

import { useVehiclesCreateFormContext } from '../VehiclesCreateForm.context';

/* * */

export function VehiclesCreateSpecifications() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('vehicles', { keyPrefix: 'create.VehiclesCreateSpecifications' });
	const { t: tEnums } = useTranslation('vehicle-enums');
	const { capabilities, form } = useVehiclesCreateFormContext();

	const selectFields = [
		{ data: VehicleTypeValues.map(value => ({ label: tEnums(`vehicle_type.${value}`), value })), name: 'vehicle_type' },
		{ data: VehiclePropulsionValues.map(value => ({ label: tEnums(`propulsion.${value}`), value })), name: 'propulsion' },
		{ data: VehicleEmissionValues.map(value => ({ label: tEnums(`emission.${value}`), value })), name: 'emission' },
	] as const;

	//
	// B. Render components

	return (
		<Section gap="sm" padding="none">
			<Label variant="muted" caps>{t('title')}</Label>
			<div className={styles.row}>
				{(['make', 'model'] as const).map(name => (
					<StandardFormController
						key={name}
						control={form.control}
						name={name}
						render={({ field, fieldState }) => (
							<TextInput
								ref={field.ref}
								error={fieldState.error?.message}
								label={t(`fields.${name}.label`)}
								onBlur={field.onBlur}
								onChange={event => field.onChange(event.currentTarget.value)}
								placeholder={t(`fields.${name}.placeholder`)}
								readOnly={!capabilities.editEnabled}
								value={field.value ?? ''}
								withAsterisk
							/>
						)}
					/>
				))}
			</div>
			<div className={styles.row}>
				{selectFields.map(({ data, name }) => (
					<StandardFormController
						key={name}
						control={form.control}
						name={name}
						render={({ field, fieldState }) => (
							<Select
								ref={field.ref}
								data={data}
								error={fieldState.error?.message}
								label={t(`fields.${name}.label`)}
								onBlur={field.onBlur}
								onChange={field.onChange}
								placeholder={t(`fields.${name}.placeholder`)}
								readOnly={!capabilities.editEnabled}
								value={field.value ?? null}
								withAsterisk
							/>
						)}
					/>
				))}
			</div>
		</Section>
	);
}
