/* * */

import { ASSET_REGISTRY } from '@tmlmobilidade/go-consts-registries';

import { type MapAssetType } from './load';

/* * */

export const MAP_ASSETS_MISC = [
	{ name: 'map-misc-pin', sdf: false, url: ASSET_REGISTRY.shared.MAP_MISC_MAP_MISC_PIN },
] as const satisfies MapAssetType[];

export type MapAssetMiscType = (typeof MAP_ASSETS_MISC)[number]['name'];
