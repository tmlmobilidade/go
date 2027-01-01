/* * */

import { type BatchWriter } from '@tmlmobilidade/go-utils-exec';

import { type GtfsHitouchAgency } from '../../gtfs-types/agency/agency.js';
import { type GtfsHitouchCalendarAssignmentsExt } from '../../gtfs-types/calendar-assignments-ext/calendar-assignments-ext.js';
import { type GtfsHitouchCalendarDates } from '../../gtfs-types/calendar-dates/calendar-dates.js';
import { type GtfsHitouchDayTypesExt } from '../../gtfs-types/day-types-ext/day-types-ext.js';
import { type GtfsHitouchRoutesToCanvasExt } from '../../gtfs-types/routes-to-canvas-ext/routes-to-canvas-ext.js';
import { type GtfsHitouchRoutes } from '../../gtfs-types/routes/routes.js';
import { type GtfsHitouchShapesExt } from '../../gtfs-types/shapes-ext/shapes-ext.js';
import { type GtfsHitouchShapes } from '../../gtfs-types/shapes/shapes.js';
import { type GtfsHitouchStopTimes } from '../../gtfs-types/stop-times/stop-times.js';
import { type GtfsHitouchStopsToCanvasExt } from '../../gtfs-types/stops-to-canvas-ext/stops-to-canvas-ext.js';
import { type GtfsHitouchStops } from '../../gtfs-types/stops/stops.js';
import { type GtfsHitouchTrips } from '../../gtfs-types/trips/trips.js';

/* * */

export interface OperationPostersV1Context {

	step_1: {
		output_zip_path: string
		workdir: {
			path: string
			remove: () => void
		}
		writers: {
			agency: BatchWriter<GtfsHitouchAgency>
			calendar_dates: BatchWriter<GtfsHitouchCalendarDates>
			routes: BatchWriter<GtfsHitouchRoutes>
			shapes: BatchWriter<GtfsHitouchShapes>
			stop_times: BatchWriter<GtfsHitouchStopTimes>
			stops: BatchWriter<GtfsHitouchStops>
			trips: BatchWriter<GtfsHitouchTrips>
		}
	}

	step_2: {
		output_zip_path: string
		workdir: {
			path: string
			remove: () => void
		}
		writers: {
			agency: BatchWriter<GtfsHitouchAgency>
			calendar_assignments_ext: BatchWriter<GtfsHitouchCalendarAssignmentsExt>
			calendar_dates: BatchWriter<GtfsHitouchCalendarDates>
			day_types_ext: BatchWriter<GtfsHitouchDayTypesExt>
			routes: BatchWriter<GtfsHitouchRoutes>
			routes_to_canvas_ext: BatchWriter<GtfsHitouchRoutesToCanvasExt>
			shapes: BatchWriter<GtfsHitouchShapes>
			shapes_ext: BatchWriter<GtfsHitouchShapesExt>
			stop_times: BatchWriter<GtfsHitouchStopTimes>
			stops: BatchWriter<GtfsHitouchStops>
			stops_to_canvas_ext: BatchWriter<GtfsHitouchStopsToCanvasExt>
			trips: BatchWriter<GtfsHitouchTrips>
		}
	}

	step_3: {
		workdir: {
			path: string
			remove: () => void
		}
	}

}
