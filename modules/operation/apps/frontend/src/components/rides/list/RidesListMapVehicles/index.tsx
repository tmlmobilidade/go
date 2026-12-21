'use client';

import { Layer, Source } from '@vis.gl/react-maplibre';

import {
	CLUSTERS_LAYER,
	RidesMapFeatures,
	VEHICLE_LABELS_LAYER,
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
		<Source clusterMaxZoom={14} clusterRadius={44} data={vehicles} id={VEHICLES_LAYER} type="geojson" cluster>
			<Layer
				filter={['has', 'point_count']}
				id={CLUSTERS_LAYER}
				layout={{ visibility }}
				type="circle"
				paint={{
					'circle-color': '#132c46',
					'circle-radius': ['step', ['get', 'point_count'], 13, 10, 16, 100, 20],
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
				filter={['!', ['has', 'point_count']]}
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
				filter={['all', ['!', ['has', 'point_count']], ['!=', ['get', 'bearing'], null]]}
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
			<Layer
				filter={['!', ['has', 'point_count']]}
				id={VEHICLE_LABELS_LAYER}
				minzoom={12}
				type="symbol"
				layout={{
					'text-anchor': 'top',
					'text-field': ['step', ['zoom'], ['get', 'route'], 14, ['concat', ['get', 'route'], ' · ', ['get', 'vehicle']]],
					'text-font': ['Noto Sans Bold'],
					'text-offset': [0, 1.3],
					'text-size': 13,
					visibility,
				}}
				paint={{
					'text-color': '#11263b',
					'text-halo-color': '#ffffff',
					'text-halo-width': 2,
				}}
			/>
		</Source>
	);
}
