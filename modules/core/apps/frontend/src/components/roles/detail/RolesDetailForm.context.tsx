'use client';

import { API_REGISTRY, PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Role, type UpdateRoleDto, UpdateRoleSchema } from '@tmlmobilidade/go-types-core';
import { hasPermission } from '@tmlmobilidade/go-types-permissions';
import { type StandardFormContextValue, useMePermissions, useStandardForm, useStandardFormCapabilities } from '@tmlmobilidade/ui';
import { fetchApiData, keepUrlParams, useHandleAction } from '@tmlmobilidade/ui';
import { useRouter } from 'next/navigation';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';

import { useRolesListData } from '../list/use-roles-list-data';
import { useRolesDetailData } from './use-roles-detail-data';
import { useRolesDetailRoleId } from './use-roles-detail-role-id';

/* * */

const RolesDetailFormContext = createContext<StandardFormContextValue<UpdateRoleDto> | undefined>(undefined);

export function useRolesDetailFormContext() {
	const context = useContext(RolesDetailFormContext);
	if (!context) throw new Error('useRolesDetailFormContext must be used within a RolesDetailFormContextProvider');
	return context;
}

/* * */

export function RolesDetailFormContextProvider({ children }: PropsWithChildren) {
	//

	//
	// A. Setup variables

	const router = useRouter();

	const { roleId } = useRolesDetailRoleId();

	const { data: mePermissions } = useMePermissions();

	const { mutate: rolesListMutate } = useRolesListData();

	const { data: roleData, isLoading: roleDataLoading, mutate: rolesDetailMutate } = useRolesDetailData();

	//
	// B. Setup form

	const { form, isDirty, isValid, unblock } = useStandardForm<UpdateRoleDto, typeof UpdateRoleSchema>({
		apiData: roleData,
		schema: UpdateRoleSchema,
	});

	//
	// D. Handle actions

	const { action: handleUpdate, isLoading: isUpdating } = useHandleAction({
		fetchFn: async () => {
			return await fetchApiData<Role>({ body: form.getValues(), method: 'PUT', url: API_REGISTRY.core.ROLES_UPDATE(roleId) });
		},
		onSuccess: (response) => {
			form.reset(response.data);
			rolesDetailMutate(response);
			rolesListMutate();
		},
	});

	const { action: handleDelete, isLoading: isDeleting } = useHandleAction({
		fetchFn: async () => await fetchApiData<Role>({ method: 'DELETE', url: API_REGISTRY.core.ROLES_DELETE(roleId) }),
		onSuccess: () => {
			rolesListMutate();
			router.push(keepUrlParams(PAGE_REGISTRY.core.ROLES_LIST));
		},
	});

	const { action: handleLock, isLoading: isLocking } = useHandleAction({
		fetchFn: async () => await fetchApiData<Role>({ method: 'PUT', url: API_REGISTRY.core.ROLES_DETAIL(roleId) }),
		onSuccess: (response) => {
			form.reset(response.data);
			rolesDetailMutate(response);
			rolesListMutate();
		},
	});

	//
	// C. Setup flags

	const hasDeletePermission = useMemo(() => {
		return hasPermission(mePermissions, {
			action: 'delete',
			scope: 'roles',
		});
	}, [mePermissions]);

	const hasUpdatePermission = useMemo(() => {
		return hasPermission(mePermissions, {
			action: 'update',
			scope: 'roles',
		});
	}, [mePermissions]);

	const { deleteEnabled, editEnabled, lockEnabled, updateEnabled } = useStandardFormCapabilities({
		delete: {
			hasPermission: hasDeletePermission,
			isDeleting: isDeleting,
		},
		form: {
			isDirty,
			isValid,
		},
		loading: {
			isLoading: roleDataLoading,
		},
		locked: {
			hasPermission: hasUpdatePermission,
			isLocked: roleData?.is_locked ?? false,
			isLocking: isLocking,
		},
		update: {
			hasPermission: hasUpdatePermission,
			isUpdating: isUpdating,
		},
	});

	//
	// E. Return state

	const stateValue: StandardFormContextValue<UpdateRoleDto> = useMemo(() => ({
		actions: {
			delete: handleDelete,
			lock: handleLock,
			update: handleUpdate,
		},
		capabilities: {
			deleteEnabled,
			editEnabled,
			lockEnabled,
			updateEnabled,
		},
		form,
		isDirty,
		isValid,
		status: {
			isDeleting,
			isLoading: roleDataLoading,
			isLocked: roleData?.is_locked,
			isLocking,
			isUpdating,
		},
		unblock,
	}), [deleteEnabled, editEnabled, form, handleDelete, handleLock, handleUpdate, isDeleting, isLocking, isUpdating, lockEnabled, roleData?.is_locked, roleDataLoading, unblock, updateEnabled, isDirty, isValid]);

	return (
		<RolesDetailFormContext.Provider value={stateValue}>
			{children}
		</RolesDetailFormContext.Provider>
	);
}
