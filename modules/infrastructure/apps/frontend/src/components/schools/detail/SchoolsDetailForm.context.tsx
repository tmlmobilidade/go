'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type SchoolsUpdateRequest, SchoolsUpdateRequestSchema } from '@tmlmobilidade/go-infrastructure-pckg-types';
import { type School } from '@tmlmobilidade/go-types-infrastructure';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { fetchApiData, type StandardFormContextValue, useHandleAction, useMePermissions, useStandardForm, useStandardFormCapabilities } from '@tmlmobilidade/ui';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';

import { useSchoolsDetailData } from './use-schools-detail-data';
import { useSchoolsDetailSchoolId } from './use-schools-detail-school-id';

/* * */

const SchoolsDetailFormContext = createContext<StandardFormContextValue<SchoolsUpdateRequest> | undefined>(undefined);

export function useSchoolsDetailFormContext() {
	const context = useContext(SchoolsDetailFormContext);
	if (!context) throw new Error('useSchoolsDetailFormContext must be used within a SchoolsDetailFormContextProvider');
	return context;
}

/* * */

export function SchoolsDetailFormContextProvider({ children }: PropsWithChildren) {
	//

	//
	// A. Setup variables

	const { schoolId } = useSchoolsDetailSchoolId();

	const { data: mePermissions } = useMePermissions();

	const { data: schoolData, isLoading: schoolDataLoading, mutate: schoolsDetailMutate } = useSchoolsDetailData();

	//
	// B. Setup form

	const { form, isDirty, isValid, unblock } = useStandardForm<SchoolsUpdateRequest, typeof SchoolsUpdateRequestSchema>({
		apiData: schoolData,
		schema: SchoolsUpdateRequestSchema,
	});

	//
	// C. Handle actions

	const { action: handleUpdate, isLoading: isUpdating } = useHandleAction({
		fetchFn: async () => await fetchApiData<School>({ body: form.getValues(), method: 'PUT', url: API_REGISTRY.infrastructure.SCHOOLS_UPDATE(schoolId) }),
		onSuccess: (response) => {
			form.reset(response.data);
			schoolsDetailMutate(response);
		},
	});

	//
	// D. Setup flags

	const hasUpdatePermission = useMemo(() => {
		return PermissionCatalog.hasPermission(mePermissions ?? [], PermissionCatalog.all.schools.scope, PermissionCatalog.all.schools.actions.update);
	}, [mePermissions]);

	const { editEnabled, updateEnabled } = useStandardFormCapabilities({
		form: {
			isDirty,
			isValid,
		},
		loading: {
			isLoading: schoolDataLoading,
		},
		update: {
			hasPermission: hasUpdatePermission,
			isUpdating: isUpdating,
		},
	});

	//
	// E. Return state

	const stateValue: StandardFormContextValue<SchoolsUpdateRequest> = useMemo(() => ({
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
			isLoading: schoolDataLoading,
			isUpdating,
		},
		unblock,
	}), [editEnabled, form, handleUpdate, isUpdating, schoolDataLoading, unblock, updateEnabled, isDirty, isValid]);

	return (
		<SchoolsDetailFormContext.Provider value={stateValue}>
			{children}
		</SchoolsDetailFormContext.Provider>
	);
}
