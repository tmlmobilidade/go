'use client';

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { IconBrandGoogleMaps } from '@tabler/icons-react';
import { getBaseGeoJsonFeatureCollection } from '@tmlmobilidade/geo';
import { Collapsible, Grid, IconButton, Label, MapOverlayMultipleStops, type MapOverlayMultipleStopsDataProps, MapView, Section, Surface, Text, TextInput } from '@tmlmobilidade/ui';
import { type Point } from 'geojson';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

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
		if (!data?.coordinates) return baseGeoJson;
		baseGeoJson.features = [{
			geometry: {
				// Schools store coordinates as [latitude, longitude], GeoJSON expects [longitude, latitude]
				coordinates: [data.coordinates[1], data.coordinates[0]],
				type: 'Point',
			},
			properties: {
				id: data._id,
				name: data.name,
			},
			type: 'Feature',
		}];
		return baseGeoJson;
	}, [data?._id, data?.coordinates, data?.name]);

	const coordinatesDisplay = useMemo(() => {
		if (!data?.coordinates) return t('schools:detail.SchoolsDetailSectionLocation.not_available');
		return `${data.coordinates[0].toFixed(6)}, ${data.coordinates[1].toFixed(6)}`;
	}, [data?.coordinates, t]);

	const googleMapsHref = useMemo(() => {
		if (!data?.coordinates) return undefined;
		return `https://www.google.com/maps/search/?api=1&query=${data.coordinates[0]},${data.coordinates[1]}`;
	}, [data?.coordinates]);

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
						</MapView>
					</Surface>
					<Section gap="md" padding="none">
						<Surface variant="bordered" withBackground>
							<Section alignItems="center" flexDirection="row" justifyContent="space-between" padding="md">
								<Section gap="xs" padding="none">
									<Label size="sm" variant="muted" caps>{t('schools:detail.SchoolsDetailSectionLocation.fields.coordinates.label')}</Label>
									<Text size="base" weight="semibold">{coordinatesDisplay}</Text>
								</Section>
								<IconButton
									icon={<IconBrandGoogleMaps size={18} stroke={1.5} />}
									isDisabled={!googleMapsHref}
									onClick={() => window.open(googleMapsHref, '_blank')}
									tooltip={t('schools:detail.SchoolsDetailSectionLocation.open_in_google_maps')}
									variant="subtle"
								/>
							</Section>
						</Surface>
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
