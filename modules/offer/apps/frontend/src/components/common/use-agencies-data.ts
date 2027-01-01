'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Agency } from '@tmlmobilidade/go-types-core';
import { filterPermissionResourceValues, type PermissionsRegistry } from '@tmlmobilidade/go-types-permissions';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { type SelectDataItem } from '@tmlmobilidade/go-ui-components';
import { fetchApiData, toAgencySelectItem, useMePermissions } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface UseAgenciesDataProps {
	permissions?: PermissionsRegistry
}

/* * */

interface UseAgenciesDataReturnType {
	data: Agency[]
	error: null | string
	ids: string[]
	isLoading: boolean
	isValidating: boolean
	mutate: () => void
	options: SelectDataItem[]
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

/** Unscoped lookups supply labels; optional feature permissions filter selectable operators. */
export function useAgenciesData({ permissions }: UseAgenciesDataProps = {}): UseAgenciesDataReturnType {
	//

	//
	// A. Setup variables

	const { data: mePermissions, error: mePermissionsError, isLoading: mePermissionsLoading } = useMePermissions();

	//
	// B. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR<ApiResponse<Agency[]>>(API_REGISTRY.offer.AGENCIES_LIST, {
		fetcher: async (url: string) => await fetchApiData<Agency[]>({ url }),
		refreshInterval: 10_000, // 10 seconds
	});

	//
	// C. Transform data

	const agencies = useMemo(() => {
		const items = data?.error || error ? [] : data?.data ?? [];
		if (!permissions) return items;
		const allowedIds = new Set(permissions.actions.flatMap(action => filterPermissionResourceValues({
			action,
			permissions: mePermissions ?? [],
			resourceKey: 'agency_ids',
			scope: permissions.scope,
			values: items.map(item => item._id),
		})));
		return items.filter(item => allowedIds.has(item._id));
	}, [data, error, mePermissions, permissions]);
	const ids = useMemo(() => agencies.map(agency => agency._id), [agencies]);
	const options = useMemo(() => agencies.map(toAgencySelectItem), [agencies]);

	//
	// D. Return data

	return useMemo(() => ({
		data: agencies,
		error: data?.error ?? error?.message ?? (permissions ? mePermissionsError : null) ?? null,
		ids,
		isLoading: isLoading || (!!permissions && mePermissionsLoading),
		isValidating,
		mutate,
		options,
		timestamp: data?.timestamp,
	}), [agencies, data?.error, data?.timestamp, error, ids, isLoading, isValidating, mePermissionsError, mePermissionsLoading, mutate, options, permissions]);
};
