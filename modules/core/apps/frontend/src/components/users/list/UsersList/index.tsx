'use client';

import { UsersListHeader } from '@/components/users/list/UsersListHeader'; import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries'; import { type UsersListItem } from '@tmlmobilidade/go-core-pckg-types'; import { DataTable, type DataTableColumn, ErrorDisplay, keepUrlParams, Pane, UnixMillisecondsDisplay } from '@tmlmobilidade/ui';
import { IdTag } from '@tmlmobilidade/go-ui-components';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { useUsersDetailUserId } from '../../detail/use-users-detail-user-id';
import { useUsersOrganizationsData } from '../../shared/use-users-organizations-data';
import { useUsersListData } from '../use-users-list-data';
import { UsersListFilterBar } from '../UsersListFilterBar';

/* * */

export function UsersList() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const router = useRouter();

	const { userId } = useUsersDetailUserId();

	const usersData = useUsersListData();
	const organizationsData = useUsersOrganizationsData();

	const columns: DataTableColumn<UsersListItem>[] = [
		{
			accessor: '_id',
			render: item => <IdTag id={item._id} copyOnClick />,
			title: t('default:users.list.Table.columns.id.label'),
			width: 90,
		},
		{
			accessor: 'full_name',
			title: t('default:users.list.Table.columns.name.label'),
			width: 225,
		},
		{
			accessor: 'email',
			render: item => <IdTag id={item.email} copyOnClick />,
			title: t('default:users.list.Table.columns.email.label'),
			width: 400,
		},
		{
			accessor: 'organization_id',
			render: item => organizationsData.options.find(organization => organization.value === item.organization_id)?.label,
			title: t('default:users.list.Table.columns.organizationId.label'),
			width: 300,
		},
		{
			accessor: 'seen_last_at',
			render: item => item.seen_last_at && <UnixMillisecondsDisplay value={item.seen_last_at} showDate />,
			title: t('default:users.list.Table.columns.lastSeenAt.label'),
			width: 200,
		},
	];

	//
	// B. Handle actions

	const handleRowClick = (item: UsersListItem) => {
		router.push(keepUrlParams(PAGE_REGISTRY.core.USERS_DETAIL(item._id)));
	};

	//
	// C. Render components

	return (
		<Pane header={[<UsersListHeader key="header" />, <UsersListFilterBar key="filters" />]}>
			{usersData.error && <ErrorDisplay message={usersData.error} />}
			<DataTable
				columns={columns}
				isLoading={usersData.isLoading}
				onRowClick={handleRowClick}
				records={usersData.data}
				rowIdAccessor="_id"
				selectedId={userId}
			/>
		</Pane>
	);
}
