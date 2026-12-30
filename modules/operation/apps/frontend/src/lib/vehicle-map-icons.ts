/* * */

import { type MapAssetVehicleType } from '@tmlmobilidade/ui';
import { type SymbolLayerSpecification } from 'maplibre-gl';

/* * */

export const vehicleIcons = new Map<string, MapAssetVehicleType>([
	['1H6XC', 'map-vehicle-unir-bus'],
	['7NTB1', 'map-vehicle-fertagus-train'],
	['8NDX4', 'map-vehicle-unir-bus'],
	['A2L1N', 'map-vehicle-cmet-bus'],
	['A3H3M', 'map-vehicle-tcb-bus'],
	['BNA17', 'map-vehicle-cmet-bus'],
	['HF16N', 'map-vehicle-mobi-bus'],
	['IA2N9', 'map-vehicle-ml-train'],
	['IA9T6', 'map-vehicle-ccfl-bus'],
	['KB1F6', 'map-vehicle-mts-tram'],
	['KJTOU', 'map-vehicle-unir-bus'],
	['LA77N', 'map-vehicle-cmet-bus'],
	['LTP61', 'map-vehicle-ttsl-boat'],
	['N18KL', 'map-vehicle-cp-train'],
	['OP1VZ', 'map-vehicle-unir-bus'],
	['VZAS3', 'map-vehicle-unir-bus'],
	['YA15B', 'map-vehicle-cmet-bus'],
]);

/* * */

export const vehicleIconLayout: SymbolLayerSpecification['layout'] = {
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
};
