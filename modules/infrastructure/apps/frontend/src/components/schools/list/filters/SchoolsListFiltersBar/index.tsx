'use client';

import { FiltersBar } from '@tmlmobilidade/ui';

import { SchoolsListFilterCycle } from '../SchoolsListFilterCycle';
import { SchoolsListFilterGrouping } from '../SchoolsListFilterGrouping';
import { SchoolsListFilterLocationSecondary } from '../SchoolsListFilterLocationSecondary';

/* * */

export function SchoolsListFiltersBar() {
	return (
		<FiltersBar>
			<SchoolsListFilterLocationSecondary />
			<SchoolsListFilterCycle />
			<SchoolsListFilterGrouping />
		</FiltersBar>
	);
}
