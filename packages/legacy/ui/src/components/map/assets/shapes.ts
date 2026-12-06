/* * */

import { ASSET_REGISTRY } from '@tmlmobilidade/go-consts-registries';

import { type MapAssetType } from './load';

/* * */

export const MAP_ASSETS_SHAPES = [
	{ name: 'map-shape-arrow-inline', sdf: true, url: ASSET_REGISTRY.shared.MAP_SHAPES_MAP_SHAPE_ARROW_INLINE },
	{ name: 'map-shape-arrow-offset', sdf: true, url: ASSET_REGISTRY.shared.MAP_SHAPES_MAP_SHAPE_ARROW_OFFSET },
	{ name: 'map-shape-arrow-offset-padding', sdf: true, url: ASSET_REGISTRY.shared.MAP_SHAPES_MAP_SHAPE_ARROW_OFFSET_PADDING },
] as const satisfies MapAssetType[];

export type MapAssetShapeType = (typeof MAP_ASSETS_SHAPES)[number]['name'];
