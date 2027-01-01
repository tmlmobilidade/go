'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type MeUser } from '@tmlmobilidade/go-types-core';
import { type ApiResponse } from '@tmlmobilidade/go-types-shared';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { fetchApiData, useMeUser } from '@tmlmobilidade/ui';
import { useCallback, useMemo, useState } from 'react';
import { mutate as globalMutate } from 'swr';

/* * */

interface UseRidesFavoritesDataReturnType {
	data: string[]
	isLoading: boolean
	toggleFavorite: (rideId: string) => Promise<void>
}

/* * */

function getFavoriteRideIds(meData: MeUser | undefined): string[] {
	const value = meData?.preferences?.controller?.favorite_rides;
	if (!Array.isArray(value)) return [];
	return value.filter((id): id is string => typeof id === 'string');
}

/* * */

export function useRidesFavoritesData(): UseRidesFavoritesDataReturnType {
	//

	//
	// A. Setup variables

	const { data: meData } = useMeUser();
	const [isTogglingFavorite, setIsTogglingFavorite] = useState(false);

	const favorites = useMemo(() => getFavoriteRideIds(meData), [meData]);

	//
	// B. Handle actions

	const toggleFavorite = useCallback(async (rideId: string) => {
		if (!rideId || !meData) return;
		setIsTogglingFavorite(true);

		const nextFavorites = favorites.includes(rideId)
			? favorites.filter(existingRideId => existingRideId !== rideId)
			: [...favorites, rideId];

		const nextMeResponse = {
			data: { ...meData, preferences: { ...meData.preferences, controller: { ...meData.preferences?.controller, favorite_rides: nextFavorites } } },
			error: null,
			generated_at: null,
			status_code: '200',
			timestamp: Dates.now('utc').unix_milliseconds,
		} as ApiResponse<MeUser>;

		try {
			// Optimistic update shared across all consumers via the me SWR cache
			await globalMutate(API_REGISTRY.core.ME_LIST_ME_USER, nextMeResponse, { revalidate: false });

			const response = await fetchApiData<MeUser>({
				body: { key: 'favorite_rides', scope: 'controller', value: nextFavorites },
				method: 'PUT',
				url: API_REGISTRY.core.ME_UPDATE_PREFERENCES,
			});

			if (response.data) {
				await globalMutate(API_REGISTRY.core.ME_LIST_ME_USER, {
					...nextMeResponse,
					data: response.data,
				} as ApiResponse<MeUser>, { revalidate: false });
			}
		} finally {
			setIsTogglingFavorite(false);
		}
	}, [favorites, meData]);

	//
	// C. Return data

	return useMemo(() => ({
		data: favorites,
		isLoading: isTogglingFavorite,
		toggleFavorite,
	}), [favorites, isTogglingFavorite, toggleFavorite]);
}
