/* * */

import { UsersListFilterOrganization } from '@/components/users/list/UsersListFilterOrganization';
import { FiltersBar } from '@tmlmobilidade/ui';

/* * */

export function UsersListFilterBar() {
	return (
		<FiltersBar>
			<UsersListFilterOrganization />
		</FiltersBar>
	);
}
