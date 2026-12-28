'use client';

import { ListHeader, LoadingActivity } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { SchoolsListFilterSearch } from '../filters/SchoolsListFilterSearch';
import { useSchoolsListData } from '../use-schools-list-data';

/* * */

export function SchoolsListHeader() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { data, isLoading, isValidating, timestamp } = useSchoolsListData();

	//
	// B. Render components

	return (
		<ListHeader
			activity={<LoadingActivity isLoading={isLoading} isValidating={isValidating} timestamp={timestamp} />}
			count={data?.length}
			search={<SchoolsListFilterSearch />}
			title={t('schools:list.SchoolsListHeader.title')}
		/>
	);
}
