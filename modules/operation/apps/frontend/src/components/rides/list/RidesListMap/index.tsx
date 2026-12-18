'use client';

import { MapOverlayVehicles, MapView } from '@tmlmobilidade/ui';

import { useRidesListVehiclePositionsData } from '../use-rides-list-vehicle-positions-data';

/* * */

export function RidesListMap() {
	//

	//
	// A. Setup variables

	const { geoJson } = useRidesListVehiclePositionsData();

	//
	// B. Render components

	return (
		<MapView id="PositionsMap" layers={{ scale: false }} toolbar={false}>
			<MapOverlayVehicles showCounter="always" vehiclesData={geoJson} />
		</MapView>
	);
}
