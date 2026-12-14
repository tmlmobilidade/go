/* * */

import { ASSET_REGISTRY } from '@tmlmobilidade/go-consts-registries';

import { type MapAssetType } from './load';

/* * */

export const MAP_ASSETS_STOPS = [
	{ name: 'map-navegante-stop-bus-idle', sdf: false, url: ASSET_REGISTRY.shared.MAP_STOPS_MAP_NAVEGANTE_STOP_BUS_IDLE },
	{ name: 'map-navegante-stop-bus-selected', sdf: false, url: ASSET_REGISTRY.shared.MAP_STOPS_MAP_NAVEGANTE_STOP_BUS_SELECTED },
] as const satisfies MapAssetType[];

export type MapAssetStopType = (typeof MAP_ASSETS_STOPS)[number]['name'];
