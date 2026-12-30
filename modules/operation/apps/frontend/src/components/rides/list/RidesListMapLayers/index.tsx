'use client';

import { useMapViewContext } from '@tmlmobilidade/ui';
import { Layer, Source } from '@vis.gl/react-maplibre';
import { useEffect, useRef } from 'react';

import {
	type RidesMapFeatures,
	SHAPES_LAYER,
	STOPS_LAYER,
} from '../../../../utils/build-rides-map-features';
import { RidesListMapVehicles } from '../RidesListMapVehicles';

/* * */

interface RidesListMapLayersProps {
	data: RidesMapFeatures
	selection: string
	showSchedules: boolean
	showVehicles: boolean
}

/* * */

export function RidesListMapLayers({ data, selection, showSchedules, showVehicles }: RidesListMapLayersProps) {
	//

	//
	// A. Fit a new selection once, preserving pans and zooms during refreshes.

	const { ref } = useMapViewContext();
	const lastSelection = useRef<string>(null);

	useEffect(() => {
		if (!ref.map.current || !data.bounds || lastSelection.current === selection) return;
		ref.map.current.fitBounds(data.bounds, { duration: 0, maxZoom: 15, padding: 40 });
		lastSelection.current = selection;
	}, [data.bounds, ref.map, selection]);

	//
	// B. Keep the network legible at low zoom. Show individual stops at street level.

	const scheduleVisibility = showSchedules ? 'visible' : 'none';
	const hasPaths = showSchedules && data.shapes.features.length > 0;
	const hasVehicles = showVehicles && data.vehicles.features.length > 0;

	return (
		<>
			<Source data={data.shapes} id={SHAPES_LAYER} type="geojson">
				<Layer
					id={`${SHAPES_LAYER}-shadow`}
					layout={{ 'line-cap': 'round', 'line-join': 'round', 'visibility': scheduleVisibility }}
					minzoom={12}
					type="line"
					paint={{
						'line-color': '#000000',
						'line-opacity': 0.14,
						'line-width': ['interpolate', ['linear'], ['zoom'], 12, 4, 15, 8],
					}}
				/>
				<Layer
					id={SHAPES_LAYER}
					layout={{ 'line-cap': 'round', 'line-join': 'round', 'visibility': scheduleVisibility }}
					type="line"
					paint={{
						'line-color': ['get', 'color'],
						// At low zoom, dim routes without running rides when vehicles are visible.
						'line-opacity': [
							'interpolate',
							['linear'],
							['zoom'],
							10,
							['case', ['in', ['id'], ['literal', data.runningShapes]], 0.66, hasVehicles ? 0.2 : 0.5],
							14,
							0.84,
						],
						'line-width': ['interpolate', ['linear'], ['zoom'], 8, 0.9, 11, 1.8, 15, 6],
					}}
				/>
			</Source>
			<Source data={data.stops} id={STOPS_LAYER} type="geojson">
				<Layer
					id={STOPS_LAYER}
					layout={{ visibility: scheduleVisibility }}
					minzoom={hasPaths || hasVehicles ? 13 : 0}
					type="circle"
					paint={{
						'circle-color': '#ffffff',
						'circle-radius': ['interpolate', ['linear'], ['zoom'], 8, 1, 13, 3.5, 16, 6],
						'circle-stroke-color': ['get', 'color'],
						'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 8, 0.5, 15, 2],
					}}
				/>
			</Source>
			<RidesListMapVehicles vehicles={data.vehicles} visible={showVehicles} />
		</>
	);
}
