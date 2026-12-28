/* * */

import { OperationPostersV1ExtractionProperties } from '@tmlmobilidade/go-types-extractions';

/* * */

/** Only single-route posters use the longest trip to choose between one and two pages. */
export function getAutomaticCanvasProfile(routeCount: number, stopCount: number): Exclude<OperationPostersV1ExtractionProperties['canvas_profile'], 'auto'> {
	//

	//
	// Return the automatic canvas profile

	if (routeCount === 1) return stopCount > 123 ? '0Master.B' : '0Master.A';

	return routeCount <= 6 ? '0Master.C' : '0Master.F';
}
