'use client';

import { ListFilter } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { useSchoolsListFilterLocationSecondary } from './use-schools-list-filter-location-secondary';

/* * */

export function SchoolsListFilterLocationSecondary() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const filterLocationSecondary = useSchoolsListFilterLocationSecondary();

	//
	// B. Render components

	return (
		<ListFilter
			active={filterLocationSecondary.isActive}
			label={t('schools:list.SchoolsListFilterLocationSecondary.label')}
			onChange={filterLocationSecondary.set}
			options={filterLocationSecondary.options}
			isMultiple
			withToggleAll
		/>
	);
}
