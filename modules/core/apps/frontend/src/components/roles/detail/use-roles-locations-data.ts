'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type LocationTreeNode } from '@tmlmobilidade/go-types-locations';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData, type TreeSelectDataItem } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface UseRolesLocationsDataReturnType {
	error: null | string
	options: TreeSelectDataItem[]
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

function toTreeSelectData(nodes: LocationTreeNode[]): TreeSelectDataItem[] {
	return nodes.map(node => ({
		children: node.children.length ? toTreeSelectData(node.children) : undefined,
		label: node.admin_level !== 'neigberhood' ? `[${node.admin_level}] ${node.name}` : node.name,
		value: node.id,
	}));
}

/**
 * Hook to fetch the locations tree. Useful for supplying data
 * to tree select components.
 * @returns An object containing the locations tree data.
 */
export function useRolesLocationsData(): UseRolesLocationsDataReturnType {
	//

	//
	// A. Fetch data

	const { data, error } = useSWR<ApiResponse<LocationTreeNode[]>>(API_REGISTRY.core.ROLES_LIST_LOCATIONS, {
		fetcher: async (url: string) => await fetchApiData<LocationTreeNode[]>({ url }),
		refreshInterval: 0,
		revalidateIfStale: false,
		revalidateOnFocus: false,
		revalidateOnReconnect: false,
	});

	//
	// B. Transform data

	const optionsData = useMemo(() => toTreeSelectData(data?.data ?? []), [data?.data]);

	//
	// C. Return value

	return useMemo(() => ({
		error: error?.error,
		options: optionsData,
		timestamp: data?.timestamp ?? null,
	}), [error?.error, optionsData, data?.timestamp]);
};
