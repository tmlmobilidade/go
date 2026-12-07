'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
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
	//

	//
	// Get stops data by plan IDs

	const { data, error, isLoading } = useSWR(
		planIds.length ? ['poster-stops', planIds] as const : null,

		async ([, ids]) => {
			//
			// Get stops data for each plan ID

			const results = await Promise.all(ids.map(async (id) => {
				const response = await fetchApiData<PlanStop[]>({ url: API_REGISTRY.operation.PLANS_DETAIL_STOPS(id) });
				if (response.error || !response.data) throw new Error(response.error ?? 'Could not load plan stops.');
				return response.data;
			}));

			//
			// Build stops data

			const stops = new Map<string, { name: string, references: Set<string> }>();
			for (const rows of results) {
				for (const stop of rows) {
					const references = (stop.flag_stop_ids ?? []).filter(Boolean);
					if (!references.length) continue;

					const entry = stops.get(stop.stop_id) ?? { name: stop.stop_name, references: new Set<string>() };
					for (const reference of references) entry.references.add(reference);
					stops.set(stop.stop_id, entry);
				}
			}

			//
			// Build stops data for the select component

			return Array.from(stops, ([id, stop]) => {
				const aliases = Array.from(stop.references).filter(reference => reference !== id).sort();
				const label = `${id} - ${stop.name}`;
				return { label: aliases.length ? `${label} (${aliases.join(', ')})` : label, value: id };
			}).sort((a, b) => a.label.localeCompare(b.label));
		},
	);

	//
	// Return stops data

	return { hasError: !!error, isLoading, options: data ?? [] };
}
