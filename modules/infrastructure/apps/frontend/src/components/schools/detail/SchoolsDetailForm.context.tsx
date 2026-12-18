'use client';

import { type School, SchoolSchema } from '@tmlmobilidade/go-types-operation';
import { type StandardFormContextValue, useStandardForm } from '@tmlmobilidade/ui';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';

import { useSchoolsDetailSchoolData } from './use-schools-detail-school-data';

/* * */

const SchoolsDetailFormContext = createContext<StandardFormContextValue<School> | undefined>(undefined);

export function useSchoolsDetailFormContext() {
	const context = useContext(SchoolsDetailFormContext);
	if (!context) throw new Error('useSchoolsDetailFormContext must be used within a SchoolsDetailFormContextProvider');
	return context;
}

/* * */

/**
 * Read-only form context for the school detail view.
 * The form only mirrors the API data so the sections can render it; editing is always disabled.
 */
export function SchoolsDetailFormContextProvider({ children }: PropsWithChildren) {
	//

	//
	// A. Setup variables

	const { data: schoolData, isLoading: schoolDataLoading } = useSchoolsDetailSchoolData();

	//
	// B. Setup form

	const standardForm = useStandardForm<School, typeof SchoolSchema>({
		apiData: schoolData,
		schema: SchoolSchema,
	});

	//
	// C. Return state

	const stateValue: StandardFormContextValue<School> = useMemo(() => ({
		...standardForm,
		actions: {},
		capabilities: { editEnabled: false },
		status: { isLoading: schoolDataLoading },
	}), [schoolDataLoading, standardForm]);

	return (
		<SchoolsDetailFormContext.Provider value={stateValue}>
			{children}
		</SchoolsDetailFormContext.Provider>
	);
}
