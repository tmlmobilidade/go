/* * */

import { type OperationPostersV1ExtractionProperties } from '@tmlmobilidade/go-types-extractions';

/* * */

export interface ExportHitouchConfig {
	calendar_dates: OperationPostersV1ExtractionProperties['calendar_dates']
	canvas_profile: OperationPostersV1ExtractionProperties['canvas_profile']
	content: OperationPostersV1ExtractionProperties['content']
	filter_mode?: OperationPostersV1ExtractionProperties['filter_mode']
	line_ids: string[]
	output: string
	source_has_calendar: boolean
	stop_ids: string[]
	workdir: string
}

/**
 * Optional selection settings accepted before the export workspace is initialized.
 */
export type ExportHitouchOptions = Partial<Pick<OperationPostersV1ExtractionProperties, 'calendar_dates' | 'canvas_profile' | 'content' | 'filter_mode' | 'line_ids' | 'start_date' | 'stop_ids'>>;
