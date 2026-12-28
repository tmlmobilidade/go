'use client';

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { SchoolsMapEntranceMarker } from '@/components/schools/shared/SchoolsMapEntranceMarker';
import { LatitudeSchema, LongitudeSchema } from '@tmlmobilidade/go-types-geo';
import { MapOverlayPins, type MapOverlayPinsPointDataProps, MapOverlayPolygon, MapView, useStandardFormWatch } from '@tmlmobilidade/ui';
import * as turf from '@turf/turf';
import { type FeatureCollection, type Point } from 'geojson';
import { type ComponentProps, useMemo } from 'react';

import { useSchoolsDetailUpdateCoordinatesFormContext } from '../SchoolsDetailUpdateCoordinatesForm.context';

/* * */

type MapViewClickEvent = Parameters<NonNullable<ComponentProps<typeof MapView>['onClick']>>[0];

/**
 * Which point a click on the map moves: the school itself or its main entrance.
 */
export type SchoolsDetailUpdateCoordinatesTarget = 'entrance' | 'school';

interface SchoolsDetailUpdateCoordinatesModalMapProps {
	target: SchoolsDetailUpdateCoordinatesTarget
}

/* * */

export function SchoolsDetailUpdateCoordinatesModalMap({ target }: SchoolsDetailUpdateCoordinatesModalMapProps) {
	//

	//
	// A. Setup variables

	const { data } = useSchoolsDetailData();

	const { form } = useSchoolsDetailUpdateCoordinatesFormContext();

	const latitudeValue = useStandardFormWatch({ control: form.control, name: 'latitude' });
	const longitudeValue = useStandardFormWatch({ control: form.control, name: 'longitude' });
	const entranceLatitudeValue = useStandardFormWatch({ control: form.control, name: 'entrance_latitude' });
	const entranceLongitudeValue = useStandardFormWatch({ control: form.control, name: 'entrance_longitude' });

	//
	// B. Transform data

	const mapViewportMask = useMemo(() => {
		const validatedLatitude = LatitudeSchema.safeParse(data?.latitude);
		const validatedLongitude = LongitudeSchema.safeParse(data?.longitude);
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
	}, [data?.latitude, data?.longitude]);

	const pinsData = useMemo<FeatureCollection<Point, MapOverlayPinsPointDataProps>>(() => {
		const validatedLatitude = LatitudeSchema.safeParse(latitudeValue);
		const validatedLongitude = LongitudeSchema.safeParse(longitudeValue);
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
	}, [latitudeValue, longitudeValue]);

	//
	// C. Handle actions

	const handleMapClick = (event: MapViewClickEvent) => {
		const validatedLatitude = LatitudeSchema.safeParse(event.lngLat.lat);
		const validatedLongitude = LongitudeSchema.safeParse(event.lngLat.lng);
		if (!validatedLatitude.success || !validatedLongitude.success) return;
		form.setValue(target === 'school' ? 'latitude' : 'entrance_latitude', validatedLatitude.data, { shouldDirty: true, shouldValidate: true });
		form.setValue(target === 'school' ? 'longitude' : 'entrance_longitude', validatedLongitude.data, { shouldDirty: true, shouldValidate: true });
	};

	//
	// D. Render components

	return (
		<MapView cursor="crosshair" height={400} id="editSchoolCoordinatesMap" onClick={handleMapClick} showSearchPin={false}>
			<MapOverlayPins id="selected-coordinates" pinsData={pinsData} focusOnChange visible />
			<SchoolsMapEntranceMarker latitude={entranceLatitudeValue} longitude={entranceLongitudeValue} variant="pin" />
			{mapViewportMask && <MapOverlayPolygon data={mapViewportMask} id="mask" registerForAutoZoom={false} />}
		</MapView>
	);
}
