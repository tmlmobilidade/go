'use client';

import { useSchoolsListData } from '@/components/schools/list/use-schools-list-data';
import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { keepUrlParams, MapOverlayMultipleStops, type MapOverlayMultipleStopsDataProps, MapView, Pane } from '@tmlmobilidade/ui';
import { type FeatureCollection, type Point } from 'geojson';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';

/* * */

export function SchoolsListMap() {
	//

	//
	// A. Setup variables

	const router = useRouter();

	const { data } = useSchoolsListData();

	//
	// B. Transform data

	const mapData = useMemo<FeatureCollection<Point, MapOverlayMultipleStopsDataProps>>(() => {
		const baseFeatureCollection: FeatureCollection<Point, MapOverlayMultipleStopsDataProps> = {
			features: [],
			type: 'FeatureCollection',
		};
		data?.forEach((school) => {
			if (!school.coordinates) return;
			baseFeatureCollection.features.push({
				geometry: {
					// Schools store coordinates as [latitude, longitude], GeoJSON expects [longitude, latitude]
					coordinates: [school.coordinates[1], school.coordinates[0]],
					type: 'Point',
				},
				properties: {
					id: school._id,
					name: school.name,
				},
				type: 'Feature',
			});
		});
		return baseFeatureCollection;
	}, [data]);

	//
	// C. Handle actions

	const handleSchoolClick = (value: MapOverlayMultipleStopsDataProps) => {
		router.push(keepUrlParams(PAGE_REGISTRY.infrastructure.SCHOOLS_DETAIL(value.id)));
	};

	//
	// D. Render components

	return (
		<Pane>
			<MapView id="schools-list">
				<MapOverlayMultipleStops
					data={mapData}
					id="schools-list"
					onClick={handleSchoolClick}
					visible
				/>
			</MapView>
		</Pane>
	);
}
