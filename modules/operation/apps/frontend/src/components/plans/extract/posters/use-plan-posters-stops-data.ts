'use client';

import { API_ROUTES } from '@tmlmobilidade/consts';
import { type PlanStop } from '@tmlmobilidade/go-operation-pckg-types';
import { fetchApiData, type SelectDataItem } from '@tmlmobilidade/ui';
import useSWR from 'swr';

/* * */

interface UsePlanPostersStopsDataReturnType {
	hasError: boolean
	isLoading: boolean
	options: SelectDataItem[]
}

/* * */

export function usePlanPostersStopsData(planIds: string[]): UsePlanPostersStopsDataReturnType {
	const { data, error, isLoading } = useSWR(
		planIds.length ? ['poster-stops', planIds] as const : null,
		async ([, ids]) => {
			const results = await Promise.all(ids.map(async (id) => {
				const response = await fetchApiData<PlanStop[]>({ url: API_ROUTES.operation.PLANS_DETAIL_STOPS(id) });
				if (response.error || !response.data) throw new Error(response.error ?? 'Could not load plan stops.');
				return response.data;
			}));

			const stops = new Map<string, SelectDataItem>();
			for (const rows of results) {
				for (const stop of rows) {
					const option = stops.get(stop.stop_id) ?? { label: `[${stop.stop_id}] ${stop.stop_name}`, value: stop.stop_id };
					option.keywords = [option.keywords, ...(stop.flag_stop_ids ?? [])].filter(Boolean).join(' ');
					stops.set(stop.stop_id, option);
				}
			}
			return Array.from(stops.values()).sort((a, b) => a.value.localeCompare(b.value));
		},
	);

	return { hasError: !!error, isLoading, options: data ?? [] };
}
