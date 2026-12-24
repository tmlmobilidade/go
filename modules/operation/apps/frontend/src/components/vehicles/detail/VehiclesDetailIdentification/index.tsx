'use client';

import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { Button, Collapsible, DateInput, Section, StandardFormController, TextInput, useStandardFormWatch } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import styles from '../VehiclesDetail/styles.module.css';

import { useVehiclesDetailFormContext } from '../VehiclesDetailForm.context';
import { VehiclesDetailFlags } from '../vehiclesDetailsFlags';

/* * */

export function VehiclesDetailIdentification() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('vehicles', { keyPrefix: 'detail.VehiclesDetailIdentification' });

	const { capabilities, form } = useVehiclesDetailFormContext();

	const flagsValues = useStandardFormWatch({ control: form.control, name: 'flags' });

	//
	// B. Handle actions

	const handleAddFlag = () => {
		const latestValues = form.getValues('flags');
		const newValues = [...(latestValues ?? []), {
			agency_ids: [],
			is_harmonized: false,
			vehicle_id: '',
		}];
		form.setValue('flags', newValues, { shouldDirty: true });
	};

	//
	// C. Render components

	return (
		<Collapsible title={t('title')} defaultOpen>
			<Section gap="sm">
				<div className={styles.identification}>
					<StandardFormController
						control={form.control}
						name="_id"
						render={({ field, fieldState }) => (
							<TextInput
								error={fieldState.error?.message}
								label={t('fields._id.label')}
								value={field.value ?? ''}
								readOnly
							/>
						)}
					/>
					<StandardFormController
						control={form.control}
						name="registration_date"
						render={({ field, fieldState }) => (
							<DateInput
								error={fieldState.error?.message}
								label={t('fields.registration_date.label')}
								onChange={value => field.onChange(value != null ? String(value) : value)}
								readOnly={!capabilities.editEnabled}
								value={field.value ? Number(field.value) as OperationalDateInt : null}
								valueFormat="YYYY-MM-DD"
								withAsterisk
							/>
						)}
					/>
				</div>
				{!!flagsValues?.length && (
					<div className={styles.flags}>
						{flagsValues.map((_, index) => (
							<VehiclesDetailFlags key={`flag-${index}`} index={index} />
						))}
					</div>
				)}
				{capabilities.editEnabled && (
					<Button
						classNames={{ label: styles.addFlagLabel }}
						label={t('add_flag_button.label')}
						onClick={handleAddFlag}
						variant="secondary"
						fullWidth
					/>
				)}
			</Section>
		</Collapsible>
	);
}
