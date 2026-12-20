/* * */

import { ASSET_REGISTRY } from '@tmlmobilidade/go-consts-registries';

import { type MapAssetType } from './load';

/* * */

export const MAP_ASSETS_ALERTS = [
	{ name: 'map-alert-icon-accident', sdf: false, url: ASSET_REGISTRY.shared.MAP_ALERTS_MAP_ALERT_ICON_ACCIDENT },
	{ name: 'map-alert-icon-barrier', sdf: false, url: ASSET_REGISTRY.shared.MAP_ALERTS_MAP_ALERT_ICON_BARRIER },
	{ name: 'map-alert-icon-calendar', sdf: false, url: ASSET_REGISTRY.shared.MAP_ALERTS_MAP_ALERT_ICON_CALENDAR },
	{ name: 'map-alert-icon-emergency', sdf: false, url: ASSET_REGISTRY.shared.MAP_ALERTS_MAP_ALERT_ICON_EMERGENCY },
	{ name: 'map-alert-icon-info', sdf: false, url: ASSET_REGISTRY.shared.MAP_ALERTS_MAP_ALERT_ICON_INFO },
	{ name: 'map-alert-icon-megaphone', sdf: false, url: ASSET_REGISTRY.shared.MAP_ALERTS_MAP_ALERT_ICON_MEGAPHONE },
	{ name: 'map-alert-icon-storm', sdf: false, url: ASSET_REGISTRY.shared.MAP_ALERTS_MAP_ALERT_ICON_STORM },
	{ name: 'map-alert-icon-tool', sdf: false, url: ASSET_REGISTRY.shared.MAP_ALERTS_MAP_ALERT_ICON_TOOL },
] as const satisfies MapAssetType[];

export type MapAssetAlertType = (typeof MAP_ASSETS_ALERTS)[number]['name'];
