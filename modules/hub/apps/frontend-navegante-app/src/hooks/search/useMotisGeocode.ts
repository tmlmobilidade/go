'use client';

import { type RoutePlannerLocation } from '@/types/route-planner/models';
import { deduplicateMotisLocations } from '@/utils/search/deduplicate-motis-locations';
import { mapMotisGeocodeResultToLocation } from '@/utils/search/motis-geocode';
import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type HubV1ApiMotisGeocodeResponse } from '@tmlmobilidade/go-types-hub';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useEffect, useState } from 'react';

/* * */

interface MotisGeocodePlaceBias {
	latitude: number
	longitude: number
	weight: number
}

interface UseMotisGeocodeOptions {
	enabled?: boolean
	errorMessage: string
	numResults?: number
	placeBias?: MotisGeocodePlaceBias
	unnamedLocationLabel: string
}

interface UseMotisGeocodeResult {
	data: RoutePlannerLocation[]
	error: null | string
	isLoading: boolean
}

/* * */

export function useMotisGeocode(query: string, options: UseMotisGeocodeOptions): UseMotisGeocodeResult {
	//

	//
	// A. Setup variables

	const [data, setData] = useState<RoutePlannerLocation[]>([]);
	const [error, setError] = useState<null | string>(null);
	const [isLoading, setIsLoading] = useState(false);

	const enabled = options.enabled ?? true;
	const numResults = options.numResults ?? 8;
	const placeBiasLatitude = options.placeBias?.latitude;
	const placeBiasLongitude = options.placeBias?.longitude;
	const placeBiasWeight = options.placeBias?.weight;

	//
	// B. Fetch data

	useEffect(() => {
		const trimmedQuery = query.trim();

		if (!enabled || trimmedQuery.length < 2) {
			setData([]);
			setError(null);
			setIsLoading(false);
			return;
		}

		const abortController = new AbortController();
		const timeout = window.setTimeout(async () => {
			const params = new URLSearchParams({
				numResults: String(Math.max(numResults, 50)),
				text: trimmedQuery,
				type: 'PLACE,ADDRESS',
			});

			if (Number.isFinite(placeBiasLatitude) && Number.isFinite(placeBiasLongitude) && Number.isFinite(placeBiasWeight)) {
				params.set('place', `${placeBiasLatitude},${placeBiasLongitude}`);
				params.set('placeBias', String(placeBiasWeight));
			}

			setIsLoading(true);
			setError(null);

			const response = await fetchApiData<HubV1ApiMotisGeocodeResponse>({
				credentials: 'omit',
				options: { signal: abortController.signal },
				url: `${API_REGISTRY.hub.MOTIS_GEOCODE}?${params.toString()}`,
			});

			if (abortController.signal.aborted) return;

			if (response.error) {
				setData([]);
				setError(options.errorMessage);
			} else {
				const locations = response.data.map(result => mapMotisGeocodeResultToLocation(result, options.unnamedLocationLabel));
				setData(deduplicateMotisLocations(locations).slice(0, numResults));
			}

			setIsLoading(false);
		}, 260);

		return () => {
			abortController.abort();
			window.clearTimeout(timeout);
		};
	}, [enabled, numResults, options.errorMessage, options.unnamedLocationLabel, placeBiasLatitude, placeBiasLongitude, placeBiasWeight, query]);

	//
	// C. Return values

	return { data, error, isLoading };

	//
}
