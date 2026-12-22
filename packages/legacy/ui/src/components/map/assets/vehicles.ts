/* * */

import { ASSET_REGISTRY } from '@tmlmobilidade/go-consts-registries';

import { type MapAssetType } from './load';

/* * */

export const MAP_ASSETS_VEHICLES = [
	{ name: 'map-vehicle-ccfl-bus', sdf: false, url: ASSET_REGISTRY.shared.MAP_VEHICLES_MAP_VEHICLE_CCFL_BUS },
	{ name: 'map-vehicle-cmet-bus', sdf: false, url: ASSET_REGISTRY.shared.MAP_VEHICLES_MAP_VEHICLE_CMET_BUS },
	{ name: 'map-vehicle-cp-train', sdf: false, url: ASSET_REGISTRY.shared.MAP_VEHICLES_MAP_VEHICLE_CP_TRAIN },
	{ name: 'map-vehicle-fertagus-train', sdf: false, url: ASSET_REGISTRY.shared.MAP_VEHICLES_MAP_VEHICLE_FERTAGUS_TRAIN },
	{ name: 'map-vehicle-ml-train', sdf: false, url: ASSET_REGISTRY.shared.MAP_VEHICLES_MAP_VEHICLE_ML_TRAIN },
	{ name: 'map-vehicle-mobi-bus', sdf: false, url: ASSET_REGISTRY.shared.MAP_VEHICLES_MAP_VEHICLE_MOBI_BUS },
	{ name: 'map-vehicle-mts-tram', sdf: false, url: ASSET_REGISTRY.shared.MAP_VEHICLES_MAP_VEHICLE_MTS_TRAM },
	{ name: 'map-vehicle-tcb-bus', sdf: false, url: ASSET_REGISTRY.shared.MAP_VEHICLES_MAP_VEHICLE_TCB_BUS },
	{ name: 'map-vehicle-ttsl-boat', sdf: false, url: ASSET_REGISTRY.shared.MAP_VEHICLES_MAP_VEHICLE_TTSL_BOAT },
	{ name: 'map-vehicle-unir-bus', sdf: false, url: ASSET_REGISTRY.shared.MAP_VEHICLES_MAP_VEHICLE_UNIR_BUS },
] as const satisfies MapAssetType[];

export type MapAssetVehicleType = (typeof MAP_ASSETS_VEHICLES)[number]['name'];
