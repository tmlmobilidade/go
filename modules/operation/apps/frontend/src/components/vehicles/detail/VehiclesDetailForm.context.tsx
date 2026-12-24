'use client';

import { API_REGISTRY, PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type UpdateVehicleDto, UpdateVehicleSchema, type Vehicle } from '@tmlmobilidade/go-types-operation';
import { filterPermissionResourceValues, hasPermission, PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { fetchApiData, keepUrlParams, type StandardFormContextValue, useHandleAction, useMePermissions, useStandardForm, useStandardFormCapabilities } from '@tmlmobilidade/ui';
import { useRouter } from 'next/navigation';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';

import { useVehiclesListData } from '../list/use-vehicles-list-data';
import { useVehiclesDetailData } from './use-vehicles-detail-data';
import { useVehiclesDetailVehicleId } from './use-vehicles-detail-vehicle-id';

/* * */

interface VehiclesDetailFormContextValue extends StandardFormContextValue<UpdateVehicleDto> {
	agencyIds: string[]
}

const VehiclesDetailFormContext = createContext<undefined | VehiclesDetailFormContextValue>(undefined);

export function useVehiclesDetailFormContext() {
	const context = useContext(VehiclesDetailFormContext);
	if (!context) throw new Error('useVehiclesDetailFormContext must be used within a VehiclesDetailFormContextProvider');
	return context;
}

/* * */

function getVehicleFormValues(vehicle: null | undefined | Vehicle) {
	if (!vehicle?.flags) return vehicle ?? undefined;

	// Older flags omit the checkbox value. Use the same default for dirty checks and display.
	return {
		...vehicle,
		flags: vehicle.flags.map(flag => ({ ...flag, is_harmonized: flag.is_harmonized ?? false })),
	};
}

/* * */

export function VehiclesDetailFormContextProvider({ children }: PropsWithChildren) {
	//

	//
	// A. Setup variables

	const router = useRouter();

	const { vehicleId } = useVehiclesDetailVehicleId();

	const { data: mePermissions } = useMePermissions();

	const { mutate: vehiclesListMutate } = useVehiclesListData();

	const { data: vehicleData, isLoading: vehicleDataLoading, mutate: vehiclesDetailMutate } = useVehiclesDetailData();

	const agencyIds = useMemo(() => vehicleData?.flags?.flatMap(flag => flag.agency_ids) ?? [], [vehicleData?.flags]);

	//
	// B. Setup form

	const formValues = useMemo(() => getVehicleFormValues(vehicleData), [vehicleData]);

	const { form, isDirty, isValid, unblock } = useStandardForm<UpdateVehicleDto, typeof UpdateVehicleSchema>({
		apiData: formValues,
		schema: UpdateVehicleSchema,
	});

	//
	// C. Handle actions

	const { action: handleUpdate, isLoading: isUpdating } = useHandleAction({
		fetchFn: async (body: UpdateVehicleDto) => await fetchApiData<Vehicle>({ body, method: 'PUT', url: API_REGISTRY.operation.VEHICLES_DETAIL(vehicleId) }),
		onSuccess: (response) => {
			form.reset(getVehicleFormValues(response.data));
			vehiclesDetailMutate(response);
			vehiclesListMutate();
		},
	});

	const { action: handleDelete, isLoading: isDeleting } = useHandleAction({
		fetchFn: async () => await fetchApiData<Vehicle>({ method: 'DELETE', url: API_REGISTRY.operation.VEHICLES_DETAIL(vehicleId) }),
		onSuccess: () => {
			vehiclesListMutate();
			router.push(keepUrlParams(PAGE_REGISTRY.operation.VEHICLES_LIST));
		},
	});

	const { action: handleLock, isLoading: isLocking } = useHandleAction({
		fetchFn: async () => await fetchApiData<Vehicle>({ method: 'GET', url: API_REGISTRY.operation.VEHICLES_DETAIL_LOCK(vehicleId) }),
		onSuccess: (response) => {
			form.reset(getVehicleFormValues(response.data));
			vehiclesDetailMutate(response);
			vehiclesListMutate();
		},
	});

	//
	// D. Setup flags

	const hasDeletePermission = useMemo(() => {
		return hasPermission(mePermissions, {
			action: PermissionCatalog.all.vehicles.actions.delete,
			scope: PermissionCatalog.all.vehicles.scope,
		});
	}, [mePermissions]);

	const hasUpdatePermission = useMemo(() => {
		return filterPermissionResourceValues({
			action: PermissionCatalog.all.vehicles.actions.update,
			permissions: mePermissions,
			resourceKey: 'agency_ids',
			scope: PermissionCatalog.all.vehicles.scope,
			values: agencyIds.length ? agencyIds : [PermissionCatalog.ALLOW_ALL_FLAG],
		}).length > 0;
	}, [agencyIds, mePermissions]);

	const hasLockPermission = useMemo(() => {
		return hasPermission(mePermissions, {
			action: PermissionCatalog.all.vehicles.actions.lock,
			scope: PermissionCatalog.all.vehicles.scope,
		});
	}, [mePermissions]);

	const { deleteEnabled, editEnabled, lockEnabled, updateEnabled } = useStandardFormCapabilities({
		delete: {
			hasPermission: hasDeletePermission,
			isDeleting,
		},
		form: {
			isDirty,
			isValid,
		},
		loading: {
			isLoading: vehicleDataLoading,
		},
		locked: {
			hasPermission: hasLockPermission,
			isLocked: vehicleData?.is_locked ?? false,
			isLocking,
		},
		update: {
			hasPermission: hasUpdatePermission,
			isUpdating,
		},
	});

	//
	// E. Return state

	const stateValue: VehiclesDetailFormContextValue = useMemo(() => ({
		actions: {
			delete: handleDelete,
			lock: handleLock,
			update: form.handleSubmit(handleUpdate),
		},
		agencyIds,
		capabilities: {
			deleteEnabled,
			editEnabled: editEnabled && hasUpdatePermission,
			lockEnabled,
			updateEnabled,
		},
		form,
		isDirty,
		isValid,
		status: {
			isDeleting,
			isLoading: vehicleDataLoading,
			isLocked: vehicleData?.is_locked,
			isLocking,
			isUpdating,
		},
		unblock,
	}), [agencyIds, deleteEnabled, editEnabled, form, handleDelete, handleLock, handleUpdate, hasUpdatePermission, isDeleting, isDirty, isLocking, isUpdating, isValid, lockEnabled, unblock, updateEnabled, vehicleData?.is_locked, vehicleDataLoading]);

	return (
		<VehiclesDetailFormContext.Provider value={stateValue}>
			{children}
		</VehiclesDetailFormContext.Provider>
	);
}
