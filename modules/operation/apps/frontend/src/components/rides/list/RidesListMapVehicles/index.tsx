'use client';

import { Layer, Source } from '@vis.gl/react-maplibre';

import { vehicleIconLayout } from '../../../../lib/vehicle-map-icons';
import {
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

	return (
		<Source data={vehicles} id={VEHICLES_LAYER} type="geojson">
			<Layer
				filter={['has', 'icon']}
				id={VEHICLE_ICONS_LAYER}
				layout={{ ...vehicleIconLayout, visibility }}
				type="symbol"
			/>

			{/* Keep the route marker for agencies without a vehicle image. */}
			<Layer
				filter={['!', ['has', 'icon']]}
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
