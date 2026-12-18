'use client';

import { VehicleEmissionValues, VehiclePropulsionValues, VehicleTypeValues } from '@tmlmobilidade/go-types-operation';
import { Collapsible, Section, Select, StandardFormController, TextInput } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import styles from '../VehiclesDetail/styles.module.css';

import { useVehiclesDetailFormContext } from '../VehiclesDetailForm.context';

/* * */

export function VehiclesDetailSpecifications() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('vehicles', { keyPrefix: 'detail.VehiclesDetailSpecifications' });
	const { t: tEnums } = useTranslation('vehicle-enums');
	const { capabilities, form } = useVehiclesDetailFormContext();

	const selectFields = [
		{ data: VehicleTypeValues.map(value => ({ label: tEnums(`vehicle_type.${value}`), value })), name: 'vehicle_type' },
		{ data: VehiclePropulsionValues.map(value => ({ label: tEnums(`propulsion.${value}`), value })), name: 'propulsion' },
		{ data: VehicleEmissionValues.map(value => ({ label: tEnums(`emission.${value}`), value })), name: 'emission' },
	] as const;

	//
	// B. Render components

	return (
		<Collapsible title={t('title')} defaultOpen>
			<Section>
				<div className={styles.specifications}>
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
					{selectFields.map(({ data, name }) => (
						<StandardFormController
							key={name}
							control={form.control}
							name={name}
							render={({ field, fieldState }) => (
								<Select
									ref={field.ref}
									clearable={false}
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
		</Collapsible>
	);
}
