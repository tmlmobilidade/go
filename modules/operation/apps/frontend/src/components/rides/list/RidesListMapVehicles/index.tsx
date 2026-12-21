'use client';

import { Layer, Source } from '@vis.gl/react-maplibre';

import {
	CLUSTERS_LAYER,
	type RidesMapFeatures,
	VEHICLE_ICONS_LAYER,
	VEHICLES_LAYER,
} from '../../../../utils/build-rides-map-features';

/* * */

interface RidesListMapVehiclesProps {
	vehicles: RidesMapFeatures['vehicles']
	visible: boolean
}

/* * */

export function RidesListMapVehicles({ vehicles, visible }: RidesListMapVehiclesProps) {
	//

	const visibility = visible ? 'visible' : 'none';

	//
	// A. Group nearby vehicles at network scale. The count always refers to vehicles.

	return (
		<Source clusterMaxZoom={10} clusterMinPoints={31} clusterRadius={36} data={vehicles} id={VEHICLES_LAYER} type="geojson" cluster>
			<Layer
				filter={['has', 'point_count']}
				id={CLUSTERS_LAYER}
				layout={{ visibility }}
				type="circle"
				paint={{
					'circle-color': '#132c46',
					'circle-radius': ['step', ['get', 'point_count'], 16, 100, 20],
					'circle-stroke-color': '#62e4cd',
					'circle-stroke-width': 2.5,
				}}
			/>
			<Layer
				filter={['has', 'point_count']}
				id={`${CLUSTERS_LAYER}-count`}
				paint={{ 'text-color': '#ffffff' }}
				type="symbol"
				layout={{
					'text-allow-overlap': true,
					'text-field': ['get', 'point_count_abbreviated'],
					'text-font': ['Noto Sans Bold'],
					'text-size': 13,
					visibility,
				}}
			/>

			<Layer
				filter={['has', 'icon']}
				id={VEHICLE_ICONS_LAYER}
				type="symbol"
				layout={{
					'icon-allow-overlap': true,
					'icon-ignore-placement': true,
					'icon-image': ['get', 'icon'],
					'icon-rotate': ['coalesce', ['get', 'bearing'], 0],
					'icon-rotation-alignment': 'map',
					// The UNIR bus and MTS tram have different image dimensions.
					'icon-size': [
						'interpolate',
						['linear'],
						['zoom'],
						10,
						['match', ['get', 'icon'], 'map-vehicle-unir-bus', 0.09, 'map-vehicle-mts-tram', 0.035, 0.05],
						18,
						['match', ['get', 'icon'], 'map-vehicle-unir-bus', 0.21, 'map-vehicle-mts-tram', 0.085, 0.12],
					],
					visibility,
				}}
			/>

			{/* Keep the route marker for agencies without a vehicle image. */}
			<Layer
				filter={['all', ['!', ['has', 'point_count']], ['!', ['has', 'icon']]]}
				id={VEHICLES_LAYER}
				layout={{ visibility }}
				type="circle"
				paint={{
					'circle-color': ['get', 'color'],
					'circle-radius': ['interpolate', ['linear'], ['zoom'], 9, 8, 14, 12],
					'circle-stroke-color': '#ffffff',
					'circle-stroke-width': 2,
				}}
			/>
			<Layer
				filter={['all', ['!', ['has', 'icon']], ['!=', ['get', 'bearing'], null]]}
				id={`${VEHICLES_LAYER}-direction`}
				paint={{ 'icon-color': ['get', 'textColor'] }}
				type="symbol"
				layout={{
					'icon-allow-overlap': true,
					'icon-ignore-placement': true,
					'icon-image': 'map-shape-arrow-inline',
					// The arrow points east at zero rotation. GPS bearings start at north.
					'icon-rotate': ['-', ['get', 'bearing'], 90],
					'icon-rotation-alignment': 'map',
					'icon-size': ['interpolate', ['linear'], ['zoom'], 9, 0.28, 14, 0.42],
					visibility,
				}}
			/>
		</Source>
	);
}
