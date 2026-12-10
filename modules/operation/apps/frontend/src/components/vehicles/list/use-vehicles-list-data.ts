'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type VehiclesListFilters, VehiclesListFiltersSchema, type VehiclesListItem } from '@tmlmobilidade/go-operation-pckg-types';
import { type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { normalizeString } from '@tmlmobilidade/strings';
import { fetchApiData, useSearch } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

import { useVehiclesListFilterAgency } from './filters/VehiclesListFilterAgency/use-vehicles-list-filter-agency';
import { useVehiclesListFilterEmission } from './filters/VehiclesListFilterEmission/use-vehicles-list-filters-emission';
import { useVehiclesListFilterPropulsion } from './filters/VehiclesListFilterPropulsion/use-vehicles-list-filters-propulsion';
import { useVehiclesListFilterRegistrationDate } from './filters/VehiclesListFilterRegistrationDate/use-vehicles-list-filter-registration-date';
import { useVehiclesListFilterSearch } from './filters/VehiclesListFilterSearch/use-vehicles-list-filter-search';
import { useVehiclesListFilterType } from './filters/VehiclesListFilterType/use-vehicles-list-filters-type';

/* * */

interface UseVehiclesListDataReturnType {
	data: VehiclesListItem[]
	error: null | string
	isLoading: boolean
	isValidating: boolean
	mutate: () => void
	timestamp: null | UnixMilliseconds
}

/* * */

export function useVehiclesListData(): UseVehiclesListDataReturnType {
	const filterAgency = useVehiclesListFilterAgency();
	return useVehiclesListDataForAgencies(filterAgency.value);
}

export function useVehiclesListDataForAgencies(agencyIds: string[]): UseVehiclesListDataReturnType {
	//

	//
	// A. Setup variables

	const filterSearch = useVehiclesListFilterSearch();
	const filterType = useVehiclesListFilterType();
	const filterEmission = useVehiclesListFilterEmission();
	const filterPropulsion = useVehiclesListFilterPropulsion();
	const filterRegistrationDate = useVehiclesListFilterRegistrationDate();

	//
	// B. Transform data

	const query = useMemo(() => VehiclesListFiltersSchema.parse({
		agency_ids: agencyIds,
	}), [agencyIds]);

	//
	// C. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR(agencyIds.length ? [API_REGISTRY.operation.VEHICLES_LIST, query] : null, {
		fetcher: async ([url, body]: [string, VehiclesListFilters]) => await fetchApiData<VehiclesListItem[]>({ body, method: 'POST', url }),
		refreshInterval: 5_000,
	});

	//
	// D. Transform data

	const filteredVehiclesData = useMemo(() => {
		return data?.data?.filter(vehicle =>
			(filterRegistrationDate.value_start === null || Number(vehicle.registration_date) >= filterRegistrationDate.value_start) &&
			(filterRegistrationDate.value_end === null || Number(vehicle.registration_date) <= filterRegistrationDate.value_end) &&
			filterType.value.includes(vehicle.vehicle_type) &&
			filterEmission.value.includes(vehicle.emission) &&
			filterPropulsion.value.includes(vehicle.propulsion));
	}, [data?.data, filterType.value, filterEmission.value, filterPropulsion.value, filterRegistrationDate.value_start, filterRegistrationDate.value_end]);

	const searchResultsData = useSearch<VehiclesListItem>({
		accessors: ['_id'],
		customSearch: (vehicle, query) => vehicle.flags.some(flag => normalizeString(flag.vehicle_id).includes(query)),
		data: filteredVehiclesData,
		query: filterSearch.value,
	});

	//
	// E. Return data

	return useMemo(() => ({
		data: searchResultsData,
		error: data?.error ?? error?.message ?? null,
		isLoading,
		isValidating,
		mutate,
		timestamp: data?.timestamp,
	}), [data?.error, data?.timestamp, error, isLoading, isValidating, mutate, searchResultsData]);
};
