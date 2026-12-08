/* * */

import { RawVehicleEventBaseSchema } from '@/raw/raw-vehicle-event-base.js';
import { GtfsRtVehicleStopStatusSchema } from '@tmlmobilidade/go-types-gtfs-rt';
import { z } from 'zod';

/* * */

export const PtCimtsAgencyIdSchema = z.enum(['PR6AC', 'HTOAW', 'REIHT', 'PS9A5']);

export type PtCimtsAgencyId = z.infer<typeof PtCimtsAgencyIdSchema>;

/* * */

// Preserve additional GTFS-RT fields in the raw payload.

export const RawVehicleEventPtCimtsV1PayloadSchema = z.object({
	header: z.looseObject({
		gtfs_realtime_version: z.string(),
		timestamp: z.number().nullish(),
	}),
	vehicle: z.looseObject({
		current_status: GtfsRtVehicleStopStatusSchema.nullish(),
		position: z.looseObject({
			bearing: z.number().nonnegative().nullish(),
			latitude: z.number().min(-90).max(90),
			longitude: z.number().min(-180).max(180),
			odometer: z.number().nonnegative().nullish(),
			speed: z.number().nonnegative().nullish(),
		}),
		stop_id: z.string().nullish(),
		timestamp: z.number().nullish(),
		trip: z.looseObject({
			start_date: z.union([z.string(), z.number()]).nullish(),
			trip_id: z.string().min(1),
		}),
		vehicle: z.looseObject({ id: z.string().min(1) }),
	}),
});

/* * */

export const RawVehicleEventPtCimtsV1Schema = RawVehicleEventBaseSchema.extend({
	agency_id: PtCimtsAgencyIdSchema,
	payload: RawVehicleEventPtCimtsV1PayloadSchema,
	version: z.literal('pt-cimts-v1'),
});

export type RawVehicleEventPtCimtsV1 = z.infer<typeof RawVehicleEventPtCimtsV1Schema>;
