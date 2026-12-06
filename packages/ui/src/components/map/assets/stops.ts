/* * */

import { ASSETS } from '@tmlmobilidade/consts';

import { type MapAssetType } from './load';

/* * */

export const MAP_ASSETS_STOPS = [
	{ name: 'map-navegante-stop-bus-idle', sdf: false, url: ASSETS.shared.MAP_STOPS_MAP_NAVEGANTE_STOP_BUS_IDLE },
	{ name: 'map-navegante-stop-bus-selected', sdf: false, url: ASSETS.shared.MAP_STOPS_MAP_NAVEGANTE_STOP_BUS_SELECTED },
] as const satisfies MapAssetType[];

export type MapAssetStopType = (typeof MAP_ASSETS_STOPS)[number]['name'];
