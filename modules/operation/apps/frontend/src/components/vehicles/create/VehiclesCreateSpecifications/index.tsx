'use client';

import { VehicleEmissionValues, VehiclePropulsionValues, VehicleTypeValues } from '@tmlmobilidade/go-types-operation';
import { Collapsible, Grid, NumberInput, Section, Select, StandardFormController, TextInput } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { useVehiclesCreateFormContext } from '../VehiclesCreateForm.context';

/* * */

const CAPACITY_FIELDS = ['total_capacity', 'bicycles_capacity', 'wheelchair_accessible', 'car_capacity'] as const;

/* * */

export function VehiclesCreateSpecifications() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { capabilities, form } = useVehiclesCreateFormContext();

	const selectFields = [
		{ data: VehicleTypeValues.map(value => ({ label: t(`vehicle-enums:vehicle_type.${value}`), value })), name: 'vehicle_type' },
		{ data: VehiclePropulsionValues.map(value => ({ label: t(`vehicle-enums:propulsion.${value}`), value })), name: 'propulsion' },
		{ data: VehicleEmissionValues.map(value => ({ label: t(`vehicle-enums:emission.${value}`), value })), name: 'emission' },
	] as const;

	//
	// B. Render components

	return (
		<Collapsible title={t('default:vehicles.create.VehiclesCreateSpecifications.title')} defaultOpen>
			<Section>
				<Grid columns="ab" gap="md">
					{(['make', 'model'] as const).map(name => (
						<StandardFormController
							key={name}
							control={form.control}
							name={name}
							render={({ field, fieldState }) => (
								<TextInput
									ref={field.ref}
									error={fieldState.error?.message}
									label={t(`default:vehicles.create.VehiclesCreateSpecifications.fields.${name}.label`)}
									onBlur={field.onBlur}
									onChange={event => field.onChange(event.currentTarget.value)}
									placeholder={t(`default:vehicles.create.VehiclesCreateSpecifications.fields.${name}.placeholder`)}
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
									data={data}
									error={fieldState.error?.message}
									label={t(`default:vehicles.create.VehiclesCreateSpecifications.fields.${name}.label`)}
									onBlur={field.onBlur}
									onChange={field.onChange}
									placeholder={t(`default:vehicles.create.VehiclesCreateSpecifications.fields.${name}.placeholder`)}
									readOnly={!capabilities.editEnabled}
									value={field.value ?? null}
									withAsterisk
								/>
							)}
						/>
					))}
					{CAPACITY_FIELDS.map(name => (
						<StandardFormController
							key={name}
							control={form.control}
							name={name}
							render={({ field, fieldState }) => (
								<NumberInput
									ref={field.ref}
									allowDecimal={false}
									allowNegative={false}
									error={fieldState.error?.message}
									label={t(`default:vehicles.create.VehiclesCreateSpecifications.fields.${name}.label`)}
									onBlur={field.onBlur}
									onChange={value => field.onChange(name === 'car_capacity' && value === '' ? null : value)}
									readOnly={!capabilities.editEnabled}
									value={field.value ?? ''}
									withAsterisk={name !== 'car_capacity'}
								/>
							)}
						/>
					))}
				</Grid>
			</Section>
		</Collapsible>
	);
}
