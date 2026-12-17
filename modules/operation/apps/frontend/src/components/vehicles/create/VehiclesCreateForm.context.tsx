'use client';

import { API_REGISTRY, PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { CreateVehicleSchema, type Vehicle, VehicleFlagSchema } from '@tmlmobilidade/go-types-operation';
import { hasPermission, PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { fetchApiData, keepUrlParams, type StandardFormContextValue, useHandleAction, useMePermissions, useStandardForm, useStandardFormCapabilities } from '@tmlmobilidade/ui';
import { useRouter } from 'next/navigation';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';

import { useVehiclesListData } from '../list/use-vehicles-list-data';
import { closeVehiclesCreateModal } from './VehiclesCreate.modal';

/* * */

const VehiclesCreateFormSchema = CreateVehicleSchema.omit({ created_by: true, is_locked: true, updated_by: true }).extend({
	_id: CreateVehicleSchema.shape._id.trim().min(1),
	flags: VehicleFlagSchema.omit({ is_harmonized: true, vehicle_id: true }).extend({
		agency_ids: VehicleFlagSchema.shape.agency_ids.unwrap().min(1),
	}).array().min(1),
	make: CreateVehicleSchema.shape.make.trim().min(1),
	model: CreateVehicleSchema.shape.model.trim().min(1),
});

type VehiclesCreateFormValues = ReturnType<typeof VehiclesCreateFormSchema.parse>;

const VehiclesCreateFormContext = createContext<StandardFormContextValue<VehiclesCreateFormValues> | undefined>(undefined);

export function useVehiclesCreateFormContext() {
	const context = useContext(VehiclesCreateFormContext);
	if (!context) throw new Error('useVehiclesCreateFormContext must be used within a VehiclesCreateFormContextProvider');
	return context;
}

/* * */

export function VehiclesCreateFormContextProvider({ children }: PropsWithChildren) {
	//

	//
	// A. Setup variables

	const router = useRouter();

	const { data: mePermissions } = useMePermissions();

	const { mutate } = useVehiclesListData();

	//
	// B. Setup form

	const { form, isDirty, unblock } = useStandardForm<VehiclesCreateFormValues, typeof VehiclesCreateFormSchema>({
		defaultValues: { flags: [{ agency_ids: [] }] },
		schema: VehiclesCreateFormSchema,
	});

	const { isValid } = form.formState;

	//
	// C. Handle actions

	const { action: handleCreate, isLoading: isCreating } = useHandleAction({
		fetchFn: async (values: VehiclesCreateFormValues) => await fetchApiData<Vehicle>({
			body: {
				...values,
				flags: values.flags.map(flag => ({ ...flag, is_harmonized: true, vehicle_id: values._id })),
			},
			method: 'POST',
			url: API_REGISTRY.operation.VEHICLES_CREATE,
		}),
		onSuccess: ({ data }) => {
			closeVehiclesCreateModal();
			form.reset();
			unblock();
			mutate();
			if (!data?._id) return;
			router.push(keepUrlParams(PAGE_REGISTRY.operation.VEHICLES_DETAIL(data._id)));
		},
	});

	//
	// D. Setup flags

	const hasCreatePermission = useMemo(() => {
		return hasPermission(mePermissions, {
			action: PermissionCatalog.all.vehicles.actions.create,
			scope: PermissionCatalog.all.vehicles.scope,
		});
	}, [mePermissions]);

	const { createEnabled, editEnabled } = useStandardFormCapabilities({
		create: {
			hasPermission: hasCreatePermission,
			isCreating,
		},
		form: {
			isDirty,
			isValid,
		},
	});

	//
	// E. Return context value

	const stateValue: StandardFormContextValue<VehiclesCreateFormValues> = useMemo(() => ({
		actions: {
			create: form.handleSubmit(handleCreate),
		},
		capabilities: {
			createEnabled,
			editEnabled,
		},
		form,
		isDirty,
		isValid,
		status: {
			isCreating,
		},
		unblock,
	}), [createEnabled, editEnabled, form, handleCreate, isCreating, isDirty, isValid, unblock]);

	return (
		<VehiclesCreateFormContext.Provider value={stateValue}>
			{children}
		</VehiclesCreateFormContext.Provider>
	);
}
