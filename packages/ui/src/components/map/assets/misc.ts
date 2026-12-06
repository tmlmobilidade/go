/* * */

import { ASSETS } from '@tmlmobilidade/consts';

import { type MapAssetType } from './load';

/* * */

export const MAP_ASSETS_MISC = [
	{ name: 'map-misc-pin', sdf: false, url: ASSETS.shared.MAP_MISC_MAP_MISC_PIN },
] as const satisfies MapAssetType[];

export type MapAssetMiscType = (typeof MAP_ASSETS_MISC)[number]['name'];
