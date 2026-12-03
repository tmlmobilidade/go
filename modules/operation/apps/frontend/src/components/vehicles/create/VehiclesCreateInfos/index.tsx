'use client';

import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { Collapsible, DateInput, Grid, Section, StandardFormController, TextInput } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { useVehiclesCreateFormContext } from '../VehiclesCreateForm.context';

/* * */

export function VehiclesCreateInfos() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('default', { keyPrefix: 'vehicles.create.VehiclesCreateInfos' });
	const { capabilities, form } = useVehiclesCreateFormContext();

	//
	// B. Render components

	return (
		<Collapsible title={t('title')} defaultOpen>
			<Section>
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
			</Section>
		</Collapsible>
	);
}
