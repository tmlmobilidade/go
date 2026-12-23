'use client';

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { LatitudeSchema, LongitudeSchema } from '@tmlmobilidade/go-types-geo';
import { MapOverlayPins, type MapOverlayPinsPointDataProps, MapOverlayPolygon, MapView, useStandardFormWatch } from '@tmlmobilidade/ui';
import * as turf from '@turf/turf';
import { type FeatureCollection, type Point } from 'geojson';
import { type ComponentProps, useMemo } from 'react';

import { useSchoolsDetailUpdateCoordinatesFormContext } from '../SchoolsDetailUpdateCoordinatesForm.context';

/* * */

type MapViewClickEvent = Parameters<NonNullable<ComponentProps<typeof MapView>['onClick']>>[0];

/* * */

export function SchoolsDetailUpdateCoordinatesModalMap() {
	//

	//
	// A. Setup variables

	const { data } = useSchoolsDetailData();

	const { form } = useSchoolsDetailUpdateCoordinatesFormContext();

	const coordinatesValue = useStandardFormWatch({ control: form.control, name: 'coordinates' });

	//
	// B. Transform data

	const mapViewportMask = useMemo(() => {
		const validatedLatitude = LatitudeSchema.safeParse(data?.coordinates?.[0]);
		const validatedLongitude = LongitudeSchema.safeParse(data?.coordinates?.[1]);
		if (!validatedLatitude.success || !validatedLongitude.success) return null;
		// Create a circle around the point
		const circle = turf.circle([validatedLongitude.data, validatedLatitude.data], 1000, {
			steps: 64,
			units: 'meters',
		});
		// World-sized polygon
		const world = turf.polygon([[
			[-180, -90],
			[180, -90],
			[180, 90],
			[-180, 90],
			[-180, -90],
		]]);
		// Subtract circle from viewport
		const difference = turf.difference(turf.featureCollection([world, circle]));
		if (!difference) return null;
		return turf.featureCollection([{
			geometry: difference.geometry,
			id: 'mask',
			properties: { id: 'mask' },
			type: 'Feature',
		}]);
	}, [data?.coordinates]);

	const pinsData = useMemo<FeatureCollection<Point, MapOverlayPinsPointDataProps>>(() => {
		const validatedLatitude = LatitudeSchema.safeParse(coordinatesValue?.[0]);
		const validatedLongitude = LongitudeSchema.safeParse(coordinatesValue?.[1]);
		if (!validatedLatitude.success || !validatedLongitude.success) return turf.featureCollection([]);
		return turf.featureCollection([{
			geometry: {
				coordinates: [validatedLongitude.data, validatedLatitude.data],
				type: 'Point',
			},
			id: 'school',
			properties: { id: 'school' },
			type: 'Feature',
		}]);
	}, [coordinatesValue]);

	//
	// C. Handle actions

	const handleMapClick = (event: MapViewClickEvent) => {
		const validatedLatitude = LatitudeSchema.safeParse(event.lngLat.lat);
		const validatedLongitude = LongitudeSchema.safeParse(event.lngLat.lng);
		if (!validatedLatitude.success || !validatedLongitude.success) return;
		form.setValue('coordinates', [validatedLatitude.data, validatedLongitude.data], { shouldDirty: true, shouldValidate: true });
	};

	//
	// D. Render components

	return (
		<MapView cursor="crosshair" height={400} id="editSchoolCoordinatesMap" onClick={handleMapClick} showSearchPin={false} toolbar={false}>
			<MapOverlayPins id="selected-coordinates" pinsData={pinsData} focusOnChange visible />
			{mapViewportMask && <MapOverlayPolygon data={mapViewportMask} id="mask" registerForAutoZoom={false} />}
		</MapView>
	);
}
