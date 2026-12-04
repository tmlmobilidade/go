'use client';

import { API_ROUTES } from '@tmlmobilidade/consts';
import { type PlansListItem, type PlanStop } from '@tmlmobilidade/go-operation-pckg-types';
import { fetchApiData, type SelectDataItem } from '@tmlmobilidade/ui';
import useSWRImmutable from 'swr/immutable';

/* * */

interface UsePlanPostersStopsDataReturnType {
	hasError: boolean
	isLoading: boolean
	options: SelectDataItem[]
}

/* * */

export function usePlanPostersStopsData(plans: PlansListItem[]): UsePlanPostersStopsDataReturnType {
	// A replacement normalized feed gets a new attachment ID, even when the plan ID stays the same.
	const sources = plans.map(plan => ({
		attachmentId: plan.attachments.operation_gtfs_normalized,
		url: API_ROUTES.operation.PLANS_DETAIL_STOPS(plan._id),
	}));

	const { data, error, isLoading } = useSWRImmutable(
		sources.length ? ['poster-stops', sources] as const : null,
		async ([, selectedSources]) => {
			const results = await Promise.all(selectedSources.map(async ({ url }) => {
				const response = await fetchApiData<PlanStop[]>({ url });
				if (response.error || !response.data) throw new Error(response.error ?? 'Could not load plan stops.');
				return response.data;
			}));

			const stops = new Map<string, SelectDataItem>();
			for (const rows of results) {
				for (const stop of rows) {
					if (!stops.has(stop.stop_id)) stops.set(stop.stop_id, { label: `[${stop.stop_id}] ${stop.stop_name}`, value: stop.stop_id });
				}
			}
			return Array.from(stops.values()).sort((a, b) => a.value.localeCompare(b.value));
		},
	);

	return { hasError: !!error, isLoading, options: data ?? [] };
}
