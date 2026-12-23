'use client';

import { type Latitude, type Longitude } from '@tmlmobilidade/go-types-geo';
import { CoordinatesInput, ErrorDisplay, Pane, Section, SegmentedControl, useStandardFormWatch } from '@tmlmobilidade/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useSchoolsDetailUpdateCoordinatesFormContext } from '../SchoolsDetailUpdateCoordinatesForm.context';
import { SchoolsDetailUpdateCoordinatesModalHeader } from '../SchoolsDetailUpdateCoordinatesModalHeader';
import { SchoolsDetailUpdateCoordinatesModalMap, type SchoolsDetailUpdateCoordinatesTarget } from '../SchoolsDetailUpdateCoordinatesModalMap';

/* * */

export function SchoolsDetailUpdateCoordinatesModal() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { capabilities, form } = useSchoolsDetailUpdateCoordinatesFormContext();

	const [target, setTarget] = useState<SchoolsDetailUpdateCoordinatesTarget>('school');

	const latitudeField = target === 'school' ? 'latitude' : 'entrance_latitude';
	const longitudeField = target === 'school' ? 'longitude' : 'entrance_longitude';

	const latitudeValue = useStandardFormWatch({ control: form.control, name: latitudeField });
	const longitudeValue = useStandardFormWatch({ control: form.control, name: longitudeField });

	//
	// B. Handle actions

	const handleSetCoordinates = (value?: [number | undefined, number | undefined]) => {
		form.setValue(latitudeField, value?.[0] as Latitude, { shouldDirty: true, shouldValidate: true });
		form.setValue(longitudeField, value?.[1] as Longitude, { shouldDirty: true, shouldValidate: true });
	};

	//
	// C. Render components

	return (
		<Pane header={[<SchoolsDetailUpdateCoordinatesModalHeader key="header" />]}>
			<SchoolsDetailUpdateCoordinatesModalMap target={target} />
			<Section>
				<SegmentedControl
					onChange={value => setTarget(value as SchoolsDetailUpdateCoordinatesTarget)}
					value={target}
					data={[
						{ label: t('schools:detail.SchoolsDetailUpdateCoordinatesModal.targets.school'), value: 'school' },
						{ label: t('schools:detail.SchoolsDetailUpdateCoordinatesModal.targets.entrance'), value: 'entrance' },
					]}
				/>
				<CoordinatesInput
					key={target}
					disabled={!capabilities.editEnabled}
					label={`${t('schools:detail.SchoolsDetailUpdateCoordinatesModal.fields.latitude.label')} / ${t('schools:detail.SchoolsDetailUpdateCoordinatesModal.fields.longitude.label')}`}
					onChange={handleSetCoordinates}
					onDraftChange={handleSetCoordinates}
					value={[latitudeValue ?? undefined, longitudeValue ?? undefined]}
				/>
				{form.formState.errors[latitudeField] && <ErrorDisplay message={form.formState.errors[latitudeField].message} />}
				{form.formState.errors[longitudeField] && <ErrorDisplay message={form.formState.errors[longitudeField].message} />}
			</Section>
		</Pane>
	);
}
