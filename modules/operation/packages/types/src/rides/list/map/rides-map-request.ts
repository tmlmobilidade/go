/* * */

import { RideSchema } from '@tmlmobilidade/go-types-operation';
import { z } from 'zod';

import { RIDES_MAP_BATCH_SIZE } from './rides-map-constants.js';

/* * */

/**
 * Each batch covers one operational date. Omit schedule_ride_ids for the
 * first load, send missing IDs after a filter change, or [] for positions only.
 */
export const RidesMapRequestSchema = z.object({
	agency_ids: RideSchema.shape.agency_id.array().min(1).max(RIDES_MAP_BATCH_SIZE),
	// Only omit paths whose exact hash is already available on the map.
	cached_shape_ids: RideSchema.shape.hashed_shape_id.array().max(RIDES_MAP_BATCH_SIZE).optional(),
	operational_date: RideSchema.shape.operational_date,
	ride_ids: RideSchema.shape._id.array().min(1).max(RIDES_MAP_BATCH_SIZE),
	schedule_ride_ids: RideSchema.shape._id.array().max(RIDES_MAP_BATCH_SIZE).optional(),
});

export type RidesMapRequest = z.infer<typeof RidesMapRequestSchema>;
