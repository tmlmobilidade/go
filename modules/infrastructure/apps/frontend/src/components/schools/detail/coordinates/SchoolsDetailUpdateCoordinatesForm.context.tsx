'use client';

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { useSchoolsDetailSchoolId } from '@/components/schools/detail/use-schools-detail-school-id';
import { useSchoolsListData } from '@/components/schools/list/use-schools-list-data';
import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type SchoolsUpdateCoordinatesRequest, SchoolsUpdateCoordinatesRequestSchema } from '@tmlmobilidade/go-infrastructure-pckg-types';
import { type School } from '@tmlmobilidade/go-types-infrastructure';
import { fetchApiData, type StandardFormContextValue, useHandleAction, useStandardForm, useStandardFormCapabilities } from '@tmlmobilidade/ui';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';

import { closeSchoolsDetailUpdateCoordinatesModal } from './SchoolsDetailUpdateCoordinates.modal';

/* * */

const SchoolsDetailUpdateCoordinatesFormContext = createContext<StandardFormContextValue<SchoolsUpdateCoordinatesRequest> | undefined>(undefined);

export function useSchoolsDetailUpdateCoordinatesFormContext() {
	const context = useContext(SchoolsDetailUpdateCoordinatesFormContext);
	if (!context) throw new Error('useSchoolsDetailUpdateCoordinatesFormContext must be used within a SchoolsDetailUpdateCoordinatesFormContextProvider');
	return context;
}

/* * */

export function SchoolsDetailUpdateCoordinatesFormContextProvider({ children }: PropsWithChildren) {
	//

	//
	// A. Setup variables

	const { schoolId } = useSchoolsDetailSchoolId();

	const { mutate: schoolsListMutate } = useSchoolsListData();

	const { data: schoolData, isLoading: schoolDataLoading, mutate: schoolsDetailMutate } = useSchoolsDetailData();

	//
	// B. Setup form

	const currentCoordinatesValue = useMemo<SchoolsUpdateCoordinatesRequest>(() => ({
		entrance_latitude: schoolData?.entrance_latitude,
		entrance_longitude: schoolData?.entrance_longitude,
		latitude: schoolData?.latitude,
		longitude: schoolData?.longitude,
	}), [schoolData?.entrance_latitude, schoolData?.entrance_longitude, schoolData?.latitude, schoolData?.longitude]);

	const { form, isDirty, isValid, unblock } = useStandardForm<SchoolsUpdateCoordinatesRequest, typeof SchoolsUpdateCoordinatesRequestSchema>({
		apiData: currentCoordinatesValue,
		schema: SchoolsUpdateCoordinatesRequestSchema,
	});

	//
	// C. Handle actions

	const { action: handleUpdate, isLoading: isUpdating } = useHandleAction({
		fetchFn: async () => await fetchApiData<School>({ body: form.getValues(), method: 'PUT', url: API_REGISTRY.infrastructure.SCHOOLS_UPDATE_COORDINATES(schoolId) }),
		onSuccess: (response) => {
			form.reset(response.data);
			schoolsDetailMutate(response);
			schoolsListMutate();
			unblock();
			closeSchoolsDetailUpdateCoordinatesModal();
		},
	});

	//
	// D. Setup flags

	const { editEnabled, updateEnabled } = useStandardFormCapabilities({
		form: {
			isDirty,
			isValid,
		},
		loading: {
			isLoading: schoolDataLoading,
		},
		update: {
			isUpdating: isUpdating,
		},
	});

	//
	// E. Return state

	const stateValue: StandardFormContextValue<SchoolsUpdateCoordinatesRequest> = useMemo(() => ({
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
		<SchoolsDetailUpdateCoordinatesFormContext.Provider value={stateValue}>
			{children}
		</SchoolsDetailUpdateCoordinatesFormContext.Provider>
	);
}
