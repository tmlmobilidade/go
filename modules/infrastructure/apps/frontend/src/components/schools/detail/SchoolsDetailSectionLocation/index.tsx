'use client';

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { getBaseGeoJsonFeatureCollection } from '@tmlmobilidade/geo';
import { Collapsible, Grid, MapOverlayMultipleStops, type MapOverlayMultipleStopsDataProps, MapView, Section, Surface, TextInput } from '@tmlmobilidade/ui';
import { type Point } from 'geojson';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { SchoolsMapEntranceMarker } from '../../shared/SchoolsMapEntranceMarker';
import { SchoolsDetailUpdateCoordinates } from '../coordinates/SchoolsDetailUpdateCoordinates';

/* * */

const textFields = ['address', 'locality', 'postal_code', 'parish_name', 'municipality_name', 'district_name', 'region_name'] as const;

/* * */

export function SchoolsDetailSectionLocation() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { data } = useSchoolsDetailData();

	//
	// B. Transform data

	const schoolMapData = useMemo(() => {
		const baseGeoJson = getBaseGeoJsonFeatureCollection<Point, MapOverlayMultipleStopsDataProps>();
		if (data?.latitude == null || data?.longitude == null) return baseGeoJson;
		baseGeoJson.features = [{
			geometry: {
				coordinates: [data.longitude, data.latitude],
				type: 'Point',
			},
			properties: {
				id: data._id,
				name: data.name,
			},
			type: 'Feature',
		}];
		return baseGeoJson;
	}, [data?._id, data?.latitude, data?.longitude, data?.name]);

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
								data={schoolMapData}
								id="school-map"
								visible
							/>
							<SchoolsMapEntranceMarker latitude={data?.entrance_latitude} longitude={data?.entrance_longitude} />
						</MapView>
					</Surface>
					<Section gap="md" padding="none">
						<SchoolsDetailUpdateCoordinates />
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
