/* * */

import { type Agency, type CalendarAssignmentsExt, type CalendarDates, type DayTypesExt, type Routes, type RoutesToCanvasExt, type Shapes, type ShapesExt, type Stops, type StopTimes, type StopToCanvasExt, type Trips } from '@tmlmobilidade/go-types-gtfs-hitouch';
import { type BatchWriter } from '@tmlmobilidade/go-utils-exec';

/* * */

export interface OperationPostersV1Context {

	step_1: {
		output_zip_path: string
		workdir: {
			path: string
			remove: () => void
		}
		writers: {
			agency: BatchWriter<Agency>
			calendar_dates: BatchWriter<CalendarDates>
			routes: BatchWriter<Routes>
			shapes: BatchWriter<Shapes>
			stop_times: BatchWriter<StopTimes>
			stops: BatchWriter<Stops>
			trips: BatchWriter<Trips>
		}
	}

	step_2: {
		output_zip_path: string
		workdir: {
			path: string
			remove: () => void
		}
		writers: {
			agency: BatchWriter<Agency>
			calendar_assignments_ext: BatchWriter<CalendarAssignmentsExt>
			calendar_dates: BatchWriter<CalendarDates>
			day_types_ext: BatchWriter<DayTypesExt>
			routes: BatchWriter<Routes>
			routes_to_canvas_ext: BatchWriter<RoutesToCanvasExt>
			shapes: BatchWriter<Shapes>
			shapes_ext: BatchWriter<ShapesExt>
			stop_times: BatchWriter<StopTimes>
			stops: BatchWriter<Stops>
			stops_to_canvas_ext: BatchWriter<StopToCanvasExt>
			trips: BatchWriter<Trips>
		}
	}

	step_3: {
		workdir: {
			path: string
			remove: () => void
		}
	}

}
