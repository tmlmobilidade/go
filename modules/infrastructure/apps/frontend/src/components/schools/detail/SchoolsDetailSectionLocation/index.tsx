'use client';

import { useSchoolsDetailFormContext } from '@/components/schools/detail/SchoolsDetailForm.context';
import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { useSchoolsDetailStopsData } from '@/components/schools/detail/use-schools-detail-stops-data';
import { getBaseGeoJsonFeatureCollection } from '@tmlmobilidade/geo';
import { Collapsible, Grid, MapOverlayMultipleStops, type MapOverlayMultipleStopsDataProps, MapOverlayPins, type MapOverlayPinsPointDataProps, MapView, Section, Surface, TextInput, useStandardFormWatch } from '@tmlmobilidade/ui';
import { type Point } from 'geojson';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { SchoolsMapEntranceMarker } from '../../shared/SchoolsMapEntranceMarker';
import { SchoolsDetailUpdateCoordinates } from '../coordinates/SchoolsDetailUpdateCoordinates';
import { SchoolsDetailLocation } from '../location/SchoolsDetailLocation';

/* * */

const textFields = ['address', 'postal_code'] as const;

/* * */

export function SchoolsDetailSectionLocation() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { data } = useSchoolsDetailData();
	const { form } = useSchoolsDetailFormContext();
	const { data: stopsData } = useSchoolsDetailStopsData();

	const stopsValue = useStandardFormWatch({ control: form.control, name: 'stops' });

	//
	// B. Transform data

	const schoolMapData = useMemo(() => {
		const baseGeoJson = getBaseGeoJsonFeatureCollection<Point, MapOverlayPinsPointDataProps>();
		if (!data) return baseGeoJson;
		baseGeoJson.features = [{
			geometry: {
				coordinates: [data.longitude, data.latitude],
				type: 'Point',
			},
			properties: {
				id: data._id,
			},
			type: 'Feature',
		}];
		return baseGeoJson;
	}, [data]);

	const stopsMapData = useMemo(() => {
		const baseGeoJson = getBaseGeoJsonFeatureCollection<Point, MapOverlayMultipleStopsDataProps>();
		baseGeoJson.features = stopsData
			.filter(stop => stopsValue.includes(stop._id))
			.map(stop => ({
				geometry: { coordinates: [stop.longitude, stop.latitude], type: 'Point' },
				properties: { id: stop._id, name: stop.name },
				type: 'Feature',
			}));
		return baseGeoJson;
	}, [stopsData, stopsValue]);

	//
	// C. Render components

	return (
		<Collapsible
			description={t('schools:detail.SchoolsDetailSectionLocation.description')}
			title={t('schools:detail.SchoolsDetailSectionLocation.title')}
		>
			<Section>
				<Grid columns="ab" gap="md" placeItems="start">
					<Surface height="full">
						<MapView id="school-detail-map" toolbar={false}>
							<MapOverlayMultipleStops
								data={stopsMapData}
								id="school-stops"
								visible
							/>
							<MapOverlayPins
								id="school-pin"
								pinsData={schoolMapData}
								visible
							/>
							<SchoolsMapEntranceMarker latitude={data?.entrance_latitude} longitude={data?.entrance_longitude} />
						</MapView>
					</Surface>
					<Section gap="md" padding="none">
						<SchoolsDetailUpdateCoordinates />
						<SchoolsDetailLocation />
						{textFields.map(field => (
							<TextInput
								key={field}
								label={t(`schools:detail.SchoolsDetailSectionLocation.fields.${field}.label`)}
								value={data?.[field] ?? ''}
								readOnly
							/>
						))}
					</Section>
				</Grid>
			</Section>
		</Collapsible>
	);
}
