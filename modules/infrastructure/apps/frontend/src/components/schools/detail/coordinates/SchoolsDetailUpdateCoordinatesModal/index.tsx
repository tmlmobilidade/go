'use client';

import { type Latitude, type Longitude } from '@tmlmobilidade/go-types-geo';
import { CoordinatesInput, ErrorDisplay, Pane, Section, useStandardFormWatch } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { useSchoolsDetailUpdateCoordinatesFormContext } from '../SchoolsDetailUpdateCoordinatesForm.context';
import { SchoolsDetailUpdateCoordinatesModalHeader } from '../SchoolsDetailUpdateCoordinatesModalHeader';
import { SchoolsDetailUpdateCoordinatesModalMap } from '../SchoolsDetailUpdateCoordinatesModalMap';

/* * */

export function SchoolsDetailUpdateCoordinatesModal() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { capabilities, form } = useSchoolsDetailUpdateCoordinatesFormContext();

	const coordinatesValue = useStandardFormWatch({ control: form.control, name: 'coordinates' });

	//
	// B. Handle actions

	const handleSetCoordinates = (value?: [number | undefined, number | undefined]) => {
		form.setValue('coordinates', [value?.[0] as Latitude, value?.[1] as Longitude], { shouldDirty: true, shouldValidate: true });
	};

	//
	// C. Render components

	return (
		<Pane header={[<SchoolsDetailUpdateCoordinatesModalHeader key="header" />]}>
			<SchoolsDetailUpdateCoordinatesModalMap />
			<Section>
				<CoordinatesInput
					disabled={!capabilities.editEnabled}
					label={`${t('schools:detail.SchoolsDetailUpdateCoordinatesModal.fields.latitude.label')} / ${t('schools:detail.SchoolsDetailUpdateCoordinatesModal.fields.longitude.label')}`}
					onChange={handleSetCoordinates}
					onDraftChange={handleSetCoordinates}
					value={[coordinatesValue?.[0], coordinatesValue?.[1]]}
				/>
				{form.formState.errors.coordinates && <ErrorDisplay message={form.formState.errors.coordinates.message} />}
			</Section>
		</Pane>
	);
}
