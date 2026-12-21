'use client';

import { GtfsTernaryValues } from '@tmlmobilidade/go-types-gtfs';
import { Collapsible, NumberInput, Section, Select, StandardFormController } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import styles from '../VehiclesDetail/styles.module.css';

import { useVehiclesDetailFormContext } from '../VehiclesDetailForm.context';

/* * */

export function VehiclesDetailCapacity() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('vehicles', { keyPrefix: 'detail.VehiclesDetailCapacity' });

	const { capabilities, form } = useVehiclesDetailFormContext();

	const accessibilityOptions = GtfsTernaryValues.map(value => ({
		label: t(`fields.wheelchair_accessible.options.${value}`),
		value,
	}));

	//
	// B. Render components

	const renderCapacityInput = (name: 'bicycles_capacity' | 'car_capacity' | 'total_capacity') => (
		<StandardFormController
			control={form.control}
			name={name}
			render={({ field, fieldState }) => (
				<NumberInput
					ref={field.ref}
					allowDecimal={false}
					allowNegative={false}
					error={fieldState.error?.message}
					label={t(`fields.${name}.label`)}
					onBlur={field.onBlur}
					onChange={value => field.onChange(name === 'car_capacity' && value === '' ? null : value)}
					placeholder={t(`fields.${name}.placeholder`)}
					readOnly={!capabilities.editEnabled}
					value={field.value ?? ''}
					withAsterisk={name !== 'car_capacity'}
				/>
			)}
		/>
	);

	return (
		<Collapsible title={t('title')} defaultOpen>
			<Section>
				<div className={styles.capacity}>
					{renderCapacityInput('total_capacity')}
					{renderCapacityInput('bicycles_capacity')}
					<StandardFormController
						control={form.control}
						name="wheelchair_accessible"
						render={({ field, fieldState }) => (
							<Select
								ref={field.ref}
								clearable={false}
								data={accessibilityOptions}
								error={fieldState.error?.message}
								label={t('fields.wheelchair_accessible.label')}
								onBlur={field.onBlur}
								onChange={value => field.onChange(value === null ? null : Number(value))}
								placeholder={t('fields.wheelchair_accessible.placeholder')}
								readOnly={!capabilities.editEnabled}
								searchable={false}
								value={field.value == null ? null : String(field.value)}
								withAsterisk
							/>
						)}
					/>
					{renderCapacityInput('car_capacity')}
				</div>
			</Section>
		</Collapsible>
	);
}
