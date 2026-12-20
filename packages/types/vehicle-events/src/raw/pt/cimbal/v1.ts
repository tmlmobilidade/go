/* * */

import { RawVehicleEventBaseSchema } from '@/raw/raw-vehicle-event-base.js';
import { z } from 'zod';

/* * */

export const RawVehicleEventPtCimbalV1PayloadSchema = z.object({
	header: z.looseObject({
		GtfsRealtimeVersion: z.string().min(1),
		Timestamp: z.number().int().positive().nullish(),
	}),
	vehicle: z.looseObject({
		CurrentStatus: z.literal([0, 1, 2]).nullish(),
		Position: z.looseObject({
			Bearing: z.number().nonnegative().nullish(),
			Latitude: z.number().min(-90).max(90),
			Longitude: z.number().min(-180).max(180),
			Odometer: z.number().nonnegative().nullish(),
			Speed: z.number().nonnegative().nullish(),
		}),
		StopId: z.string().nullish(),
		Timestamp: z.number().int().positive().nullish(),
		Trip: z.looseObject({
			StartDate: z.string().nullish(),
			TripId: z.string().min(1),
		}),
		Vehicle: z.looseObject({ Id: z.string().min(1) }),
	}),
});

/* * */

export const RawVehicleEventPtCimbalV1Schema = RawVehicleEventBaseSchema.extend({
	agency_id: z.literal('UMJRB'),
	payload: RawVehicleEventPtCimbalV1PayloadSchema,
	version: z.literal('pt-cimbal-v1'),
});

export type RawVehicleEventPtCimbalV1 = z.infer<typeof RawVehicleEventPtCimbalV1Schema>;
