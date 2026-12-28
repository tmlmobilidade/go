/* * */

import { type ExportHitouchConfig } from '../../steps/step-3/export-hitouch-config.js';

/* * */

/** Only single-route posters use the longest trip to choose between one and two pages. */
export function getAutomaticCanvasProfile(routeCount: number, stopCount: number): Exclude<ExportHitouchConfig['canvas_profile'], 'auto'> {
	if (routeCount === 1) return stopCount > 123 ? '0Master.B' : '0Master.A';
	return routeCount <= 6 ? '0Master.C' : '0Master.F';
}
