'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type ControllerRidesListItem, RIDES_MAP_BATCH_SIZE, type RidesMapData, type RidesMapPosition, type RidesMapRequest } from '@tmlmobilidade/go-operation-pckg-types';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import useSWR, { unstable_serialize } from 'swr';
import useSWRImmutable from 'swr/immutable';

import { createRidesMapScheduleCache, type ScheduledRide } from './rides-map-schedules';
import { useRidesListData } from './use-rides-list-data';

/* * */

const MAX_CONCURRENT_BATCHES = 2;

interface RidesMapProgress {
	positions: Map<string, RidesMapPosition[]>
	scheduledRides: ScheduledRide[]
	selection: string
}

interface UseRidesListMapDataReturnType extends RidesMapProgress {
	error: boolean
	isLoading: boolean
	isPreviousData: boolean
	rides: ControllerRidesListItem[]
	timestamp: null | number
}

/* * */

/** Batch by operational date and keep the same map selection when the table is sorted. */
function getMapRequests(rides: ControllerRidesListItem[]): RidesMapRequest[] {
	//

	const requests: RidesMapRequest[] = [];
	const currentByDate = new Map<number, RidesMapRequest>();

	// When the start moves earlier, load recent departures before older schedules.
	const departures = [...rides].sort((a, b) => b.start_time_scheduled - a.start_time_scheduled || a._id.localeCompare(b._id));
	for (const ride of departures) {
		let batch = currentByDate.get(ride.operational_date);
		if (!batch || batch.ride_ids.length === RIDES_MAP_BATCH_SIZE) {
			batch = { agency_ids: [], operational_date: ride.operational_date, ride_ids: [] };
			currentByDate.set(ride.operational_date, batch);
			requests.push(batch);
		}
		if (!batch.agency_ids.includes(ride.agency_id)) batch.agency_ids.push(ride.agency_id);
		batch.ride_ids.push(ride._id);
	}

	return requests;
}

/* * */

export function useRidesListMapData(): UseRidesListMapDataReturnType {
	//

	//
	// A. Use the same rides as the table, including local favorites.

	const { data: rides, dateRange, error: listError, isLoading: listLoading, timestamp } = useRidesListData();

	// Schedules belong to ride IDs. Overlapping date ranges can reuse them,
	// while each exact range gets its own selection and fresh positions.
	const { data: schedules } = useSWRImmutable('rides-map-schedules', createRidesMapScheduleCache);
	const listReady = !!schedules && Array.isArray(rides) && !listLoading && !listError;
	const requests = useMemo(() => getMapRequests(rides ?? []), [rides]);
	const ids = useMemo(() => requests.flatMap(batch => batch.ride_ids), [requests]);
	const selection = unstable_serialize([dateRange.value_start, dateRange.value_end, requests]);
	const activeSelection = useRef<string>(null);
	const [progress, setProgress] = useState<RidesMapProgress>();

	// Stop scheduling batches when the user changes filters or opens a ride.
	useLayoutEffect(() => {
		activeSelection.current = listReady ? selection : null;
		return () => {
			activeSelection.current = null;
		};
	}, [listReady, selection]);

	//
	// B. Check the cache at fetch time. A refresh uses the same SWR key as
	// the initial request but only asks for schedules that are still missing.

	const { data: snapshot, error, isLoading } = useSWR<RidesMapProgress>(listReady ? [API_REGISTRY.operation.RIDES_VEHICLES_MAP, selection] : null, {
		// SWR's default comparison ignores Map entries. Each completed fetch is a new snapshot.
		compare: Object.is,
		fetcher: async ([url]: [string, string]): Promise<RidesMapProgress> => {
			const ridesById = new Map(rides.map(ride => [ride._id, ride]));
			const positions = new Map<string, RidesMapPosition[]>();

			const loadBatch = async (batch: RidesMapRequest) => {
				// Earlier batches may have already fetched this batch's paths.
				const body = schedules.request(batch, ridesById);
				const { data } = await fetchApiData<RidesMapData>({ body, method: 'POST', url });
				if (activeSelection.current !== selection) throw new DOMException('Map selection changed', 'AbortError');
				if (!data) return;

				if (body.schedule_ride_ids?.length !== 0) schedules.store(data, ridesById);
				for (const item of data.rides) {
					if (ridesById.has(item._id)) positions.set(item._id, item.positions);
				}

				// Show cached schedules in this range alongside each new batch.
				if (!snapshot && positions.size && positions.size < rides.length) {
					const scheduledRides = schedules.select(ids, false);
					const partial = { positions: new Map(positions), scheduledRides, selection };
					setProgress(previous => previous?.selection === selection && previous.positions.size >= partial.positions.size ? previous : partial);
				}
			};

			for (let i = 0; i < requests.length; i += MAX_CONCURRENT_BATCHES) {
				await Promise.all(requests.slice(i, i + MAX_CONCURRENT_BATCHES).map(loadBatch));
			}

			// Only publish a complete snapshot. SWR keeps the previous one on failure.
			if (positions.size !== rides.length) throw new Error('Incomplete rides map response');
			const scheduledRides = schedules.select(ids, true);
			if (scheduledRides.length !== rides.length) throw new Error('Incomplete rides map schedule');

			return { positions, scheduledRides, selection };
		},
		onSuccess: () => setProgress(undefined),
		refreshInterval: requests.length ? 30_000 : 0,
		shouldRetryOnError: error => error.name !== 'AbortError',
	});

	//
	// C. A failed refresh can keep the last complete result for this selection.
	// A different range must show its own progress, even while batches are pending.

	return useMemo(() => {
		const flags = { error: Boolean(listError || error), isLoading: listLoading || !schedules || isLoading };
		const current = snapshot ?? (progress?.selection === selection ? progress : undefined);
		return {
			...flags,
			isPreviousData: Boolean(error && snapshot),
			positions: current?.positions ?? new Map<string, RidesMapPosition[]>(),
			rides: rides ?? [],
			scheduledRides: current?.scheduledRides ?? schedules?.select(ids, false) ?? [],
			selection,
			timestamp,
		};
	}, [error, ids, isLoading, listError, listLoading, progress, rides, schedules, selection, snapshot, timestamp]);
}
