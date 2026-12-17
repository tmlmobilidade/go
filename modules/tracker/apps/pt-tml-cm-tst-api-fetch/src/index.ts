/* * */

import { rawDb } from '@tmlmobilidade/go-interfaces-rawdb';
import { type HashableRawVehicleEvent, type RawVehicleEventPtTmlCmTstV2, RawVehicleEventPtTmlCmTstV2Schema } from '@tmlmobilidade/go-types-vehicle-events';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { BatchWriter } from '@tmlmobilidade/go-utils-exec';
import { runOnInterval } from '@tmlmobilidade/go-utils-exec';
import { Logger, Timer } from '@tmlmobilidade/go-utils-telemetry';
import { decodeGtfsRtFeed } from '@tmlmobilidade/gtfs-rt';
import crypto from 'node:crypto';

/* * */

export const rawdbWriter = new BatchWriter<RawVehicleEventPtTmlCmTstV2>({
	batch_size: 500,
	batch_timeout: 500,
	idle_timeout: 500,
	insertFn: async (data) => {
		const writeOps = data.map(doc => ({
			updateOne: {
				filter: { _id: doc._id },
				update: { $set: doc },
				upsert: true,
			},
		}));
		await rawDb.vehicleEvents.ptTmlCmTst.bulkWrite(writeOps);
	},
	title: 'rawdb|pt-tml-cm-tst-v2',
});

/* * */

let ITERATION = 0;

/* * */

const main = async () => {
	//

	//
	// Verify if all necessary environment variables are set

	const tstOptibusUrl = process.env.TRACKER_PT_TML_CM_TST_OPTIBUS_GTFS_RT_VEHICLE_POSITIONS_URL;

	if (!tstOptibusUrl) throw new Error('TRACKER_PT_TML_CM_TST_OPTIBUS_GTFS_RT_VEHICLE_POSITIONS_URL environment variable is not set');

	//
	// Initialize the timer

	const timer = new Timer();

	let saveCount = 0;

	//
	// Fetch the TST Optibus Vehicle Events data from the API and decode it

	Logger.info({ message: `[${ITERATION}] Fetching TST Optibus data from API...`, spacesAfter: 1, spacesBefore: 0 });

	const response = await fetch(tstOptibusUrl, {
		headers: {
			Accept: 'application/vnd.google.protobuf, application/octet-stream',
		},
	});

	if (!response.ok) {
		throw new Error(`Request failed (${response.status}): ${response.statusText}`);
	}

	const arrayBuffer = await response.arrayBuffer();
	const decodedMessage = await decodeGtfsRtFeed(arrayBuffer);

	Logger.info({ message: `[${ITERATION}] Found ${decodedMessage.entity?.length ?? 0} Vehicle Events in the TST Optibus data.` });

	//
	// Transform each message into a RawVehicleEvent

	for (const entity of decodedMessage.entity ?? []) {
		try {
		//

			//
			// Skip entities that do not have a vehicle field,
			// as they are not relevant for our use case.

			if (!entity.vehicle) continue;

			if (!entity.vehicle?.trip?.trip_id) continue;

			//
			// Hash the relevant fields of the vehicle event
			// to create a unique identifier for the event.
			// This allows us to identify duplicate events
			// and avoid storing them multiple times in the database.

			const hashableRawEvent: HashableRawVehicleEvent<RawVehicleEventPtTmlCmTstV2> = {
				agency_id: 'YA15B',
				created_at: Dates.fromSeconds(Number(entity.vehicle.timestamp)).unix_milliseconds,
				entity_id: entity.id,
				payload: {
					header: decodedMessage.header,
					vehicle: entity.vehicle,
				},
				version: 'pt-tml-cm-tst-v2',
			};

			const hashableRawEventId = crypto
				.createHash('sha256')
				.update(JSON.stringify(hashableRawEvent))
				.digest('hex');

			//
			// Validate the final document and write it to the database.

			let validatedRawVehicleEvent: RawVehicleEventPtTmlCmTstV2;

			try {
				validatedRawVehicleEvent = RawVehicleEventPtTmlCmTstV2Schema.parse({
					...hashableRawEvent,
					_id: hashableRawEventId,
					received_at: Dates.now('utc').unix_milliseconds,
				});
			} catch (error) {
				Logger.error({ error, message: `Failed to insert document "${hashableRawEventId}" -> ${error.issues.map(issue => `${issue.path.join('.') || '<root>'}: ${issue.message}`).join('; ')}` });
				return;
			}

			await rawdbWriter.write(validatedRawVehicleEvent);

			saveCount++;

		//
		} catch (error) {
			Logger.error({ error, message: `[${ITERATION}] Error processing vehicle event entity with ID ${entity.id}:` });
			console.log(entity);
		}
	}

	Logger.info({ message: `[${ITERATION}] Saved ${saveCount} new Vehicle Events from TST Optibus data in ${timer.get()}.` });

	ITERATION++;

	//
};

/* * */

await runOnInterval(main, { intervalMs: '1s', throwOnError: false });
