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

interface RidesMapSnapshot extends RidesMapProgress {
	rides: ControllerRidesListItem[]
	timestamp: null | number
}

interface UseRidesListMapDataReturnType extends RidesMapSnapshot {
	error: boolean
	isLoading: boolean
	isPreviousData: boolean
}

/* * */

/** Batch by operational date and keep the same map selection when the table is sorted. */
function getMapRequests(rides: ControllerRidesListItem[]): RidesMapRequest[] {
	//

	const requests: RidesMapRequest[] = [];
	const currentByDate = new Map<number, RidesMapRequest>();

	for (const ride of [...rides].sort((a, b) => a._id.localeCompare(b._id))) {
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

	// The default end includes the second the filter mounted. Share only the
	// per-ride schedules within that minute, keeping the exact range for selection.
	const endMinute = dateRange.value_end === null ? null : Math.floor(dateRange.value_end / 60_000);
	const { data: schedules } = useSWRImmutable(['rides-map-schedules', dateRange.value_start, endMinute], createRidesMapScheduleCache);
	const listReady = !!schedules && Array.isArray(rides) && !listLoading && !listError;
	const requests = useMemo(() => getMapRequests(rides ?? []), [rides]);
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

	const { data, error, isLoading } = useSWR(listReady ? [API_REGISTRY.operation.RIDES_VEHICLES_MAP, selection] : null, {
		// SWR's default comparison ignores Map entries. Each completed fetch is a new snapshot.
		compare: Object.is,
		fetcher: async ([url]: [string, string]): Promise<RidesMapSnapshot> => {
			const ridesById = new Map(rides.map(ride => [ride._id, ride]));
			const positions = new Map<string, RidesMapPosition[]>();
			const batches = requests.map(schedules.request);
			const loadingSchedules = batches.some(batch => batch.schedule_ride_ids?.length !== 0);

			for (let i = 0; i < batches.length; i += MAX_CONCURRENT_BATCHES) {
				const group = batches.slice(i, i + MAX_CONCURRENT_BATCHES);
				const responses = await Promise.all(group.map(body => fetchApiData<RidesMapData>({ body, method: 'POST', url })));
				if (activeSelection.current !== selection) throw new DOMException('Map selection changed', 'AbortError');

				for (const { data } of responses) {
					if (!data) continue;
					if (loadingSchedules) schedules.store(data, ridesById);
					for (const item of data.rides) {
						if (ridesById.has(item._id)) positions.set(item._id, item.positions);
					}
				}

				// Copy the partial results before the next batch mutates the map.
				// A retry must not erase the batches already visible on first load.
				if (loadingSchedules && positions.size && positions.size < rides.length) {
					const scheduledRides = schedules.select([...positions.keys()], false);
					const partial = { positions: new Map(positions), scheduledRides, selection };
					setProgress(previous => previous?.selection === selection && previous.positions.size >= partial.positions.size ? previous : partial);
				}
			}

			// Only publish a complete snapshot. SWR keeps the previous one on failure.
			if (positions.size !== rides.length) throw new Error('Incomplete rides map response');
			const scheduledRides = schedules.select(batches.flatMap(batch => batch.ride_ids), true);
			if (scheduledRides.length !== rides.length) throw new Error('Incomplete rides map schedule');

			return { positions, rides, scheduledRides, selection, timestamp };
		},
		keepPreviousData: true,
		onSuccess: () => setProgress(undefined),
		refreshInterval: requests.length ? 30_000 : 0,
		shouldRetryOnError: error => error.name !== 'AbortError',
	});

	//
	// C. Only show partial batches when there is no previous map. Never join
	// the previous selection's paths to the incoming list of ride IDs.

	return useMemo(() => {
		const flags = { error: Boolean(listError || error), isLoading: listLoading || !schedules || isLoading };
		if (data?.positions.size && (!listReady || data.selection !== selection || error)) {
			return { ...data, ...flags, isPreviousData: true };
		}

		const current = [data, progress].find(result => result?.selection === selection);
		return {
			...flags,
			isPreviousData: false,
			positions: current?.positions ?? new Map<string, RidesMapPosition[]>(),
			rides: rides ?? [],
			scheduledRides: current?.scheduledRides ?? [],
			selection,
			timestamp,
		};
	}, [data, error, isLoading, listError, listLoading, listReady, progress, rides, schedules, selection, timestamp]);
}
