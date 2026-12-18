'use client';

import { GtfsTernaryValues } from '@tmlmobilidade/go-types-gtfs';
import { Label, NumberInput, Section, Select, StandardFormController } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import styles from '../VehiclesCreate/styles.module.css';

import { useVehiclesCreateFormContext } from '../VehiclesCreateForm.context';

/* * */

export function VehiclesCreateCapacity() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('vehicles', { keyPrefix: 'create.VehiclesCreateCapacity' });
	const { capabilities, form } = useVehiclesCreateFormContext();

	const accessibilityOptions = GtfsTernaryValues.map(value => ({
		label: t(`fields.wheelchair_accessible.options.${value}`),
		value,
	}));

	//
	// B. Render components

	return (
		<Section gap="sm" padding="none">
			<Label variant="muted" caps>{t('title')}</Label>
			<div className={styles.row}>
				<StandardFormController
					control={form.control}
					name="total_capacity"
					render={({ field, fieldState }) => (
						<NumberInput
							ref={field.ref}
							allowDecimal={false}
							allowNegative={false}
							error={fieldState.error?.message}
							label={t('fields.total_capacity.label')}
							onBlur={field.onBlur}
							onChange={field.onChange}
							placeholder={t('fields.total_capacity.placeholder')}
							readOnly={!capabilities.editEnabled}
							value={field.value ?? ''}
							withAsterisk
						/>
					)}
				/>
				<StandardFormController
					control={form.control}
					name="bicycles_capacity"
					render={({ field, fieldState }) => (
						<NumberInput
							ref={field.ref}
							allowDecimal={false}
							allowNegative={false}
							error={fieldState.error?.message}
							label={t('fields.bicycles_capacity.label')}
							onBlur={field.onBlur}
							onChange={field.onChange}
							placeholder={t('fields.bicycles_capacity.placeholder')}
							readOnly={!capabilities.editEnabled}
							value={field.value ?? ''}
							withAsterisk
						/>
					)}
				/>
				<StandardFormController
					control={form.control}
					name="wheelchair_accessible"
					render={({ field, fieldState }) => (
						<Select
							ref={field.ref}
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
			</div>
		</Section>
	);
}
