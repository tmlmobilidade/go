'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Stop, type UpdateStopDto, UpdateStopSchema } from '@tmlmobilidade/go-types-infrastructure';
import { locationSlotOsmIds } from '@tmlmobilidade/go-types-locations';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { fetchApiData, type StandardFormContextValue, useHandleAction, useMePermissions, useStandardForm, useStandardFormCapabilities } from '@tmlmobilidade/ui';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';

import { useStopsListData } from '../list/use-stops-list-data';
import { useStopsDetailData } from './use-stops-detail-data';
import { useStopsDetailStopId } from './use-stops-detail-stop-id';

/* * */

const StopsDetailFormContext = createContext<StandardFormContextValue<UpdateStopDto> | undefined>(undefined);

export function useStopsDetailFormContext() {
	const context = useContext(StopsDetailFormContext);
	if (!context) throw new Error('useStopsDetailFormContext must be used within a StopsDetailFormContextProvider');
	return context;
}

/* * */

export function StopsDetailFormContextProvider({ children }: PropsWithChildren) {
	//

	//
	// A. Setup variables

	const { stopId } = useStopsDetailStopId();

	const { data: mePermissions } = useMePermissions();

	const { mutate: stopsListMutate } = useStopsListData();

	const { data: stopData, isLoading: stopDataLoading, mutate: stopsDetailMutate } = useStopsDetailData();

	//
	// B. Setup form

	const { form, isDirty, isValid, unblock } = useStandardForm<UpdateStopDto, typeof UpdateStopSchema>({
		apiData: stopData,
		schema: UpdateStopSchema,
	});

	//
	// C. Handle actions

	const { action: handleUpdate, isLoading: isUpdating } = useHandleAction({
		fetchFn: async () => await fetchApiData<Stop>({ body: form.getValues(), method: 'PUT', url: API_REGISTRY.infrastructure.STOPS_UPDATE(stopId) }),
		onSuccess: (response) => {
			form.reset(response.data);
			stopsDetailMutate(response);
			stopsListMutate();
		},
	});

	//
	// D. Setup flags

	const hasUpdatePermission = useMemo(() => {
		if (!stopData?.location) return false;
		return PermissionCatalog.hasPermissionResource({
			action: PermissionCatalog.all.stops.actions.update,
			permissions: mePermissions,
			resource_key: 'location_ids',
			scope: PermissionCatalog.all.stops.scope,
			value: locationSlotOsmIds(stopData.location),
		});
	}, [mePermissions, stopData?.location]);

	const { editEnabled, updateEnabled } = useStandardFormCapabilities({
		form: {
			isDirty,
			isValid,
		},
		loading: {
			isLoading: stopDataLoading,
		},
		update: {
			hasPermission: hasUpdatePermission,
			isUpdating: isUpdating,
		},
	});

	//
	// E. Return state

	const stateValue: StandardFormContextValue<UpdateStopDto> = useMemo(() => ({
		actions: {
			update: handleUpdate,
		},
		capabilities: {
			editEnabled,
			updateEnabled,
		},
		form,
		isDirty,
		isValid,
		status: {
			isLoading: stopDataLoading,
			isUpdating,
		},
		unblock,
	}), [editEnabled, form, handleUpdate, isUpdating, stopDataLoading, unblock, updateEnabled, isDirty, isValid]);

	return (
		<StopsDetailFormContext.Provider value={stateValue}>
			{children}
		</StopsDetailFormContext.Provider>
	);
}
