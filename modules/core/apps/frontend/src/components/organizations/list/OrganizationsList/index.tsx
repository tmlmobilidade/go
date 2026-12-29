'use client';

import { OrganizationsListHeader } from '@/components/organizations/list/OrganizationsListHeader'; import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries'; import { OrganizationsListItem } from '@tmlmobilidade/go-core-pckg-types'; import { DataTable, type DataTableColumn, ErrorDisplay, keepUrlParams, Pane, ProcessingStatusDisplay } from '@tmlmobilidade/ui';
import { IdTag } from '@tmlmobilidade/go-ui-components';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { useOrganizationsDetailOrganizationId } from '../../detail/use-organizations-detail-organization-id';
import { OrganizationsListFiltersBar } from '../OrganizationsListFiltersBar';
import { useOrganizationsListData } from '../use-organizations-list-data';

/* * */

export function OrganizationsList() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const router = useRouter();

	const { organizationId } = useOrganizationsDetailOrganizationId();

	const organizationsData = useOrganizationsListData();

	const columns: DataTableColumn<OrganizationsListItem>[] = [
		{
			accessor: '_id',
			render: item => <IdTag id={item._id} />,
			title: t('default:organizations.list.table.columns.id.label'),
			width: 100,
		},
		{
			accessor: 'long_name',
			title: t('default:organizations.list.table.columns.name.label'),
			width: 400,
		},
		{
			accessor: 'organization_type',
			render: item => t(`organizations:shared.types.${item.organization_type}`),
			title: t('organizations:list.OrganizationsList.type'),
			width: 300,
		},
		{
			accessor: 'open_data.plans.status',
			render: item => <ProcessingStatusDisplay value={item.open_data.enabled ? item.open_data.plans.status : 'skipped'} />,
			title: t('default:organizations.list.table.columns.gtfs_published.label'),
			width: 180,
		},
	];

	//
	// B. Handle actions

	const handleRowClick = (item: OrganizationsListItem) => {
		router.push(keepUrlParams(PAGE_REGISTRY.core.ORGANIZATIONS_DETAIL(item._id)));
	};

	//
	// C. Render components

	return (
		<Pane header={[<OrganizationsListHeader key="header" />, <OrganizationsListFiltersBar key="filters" />]}>
			{organizationsData.error && <ErrorDisplay message={organizationsData.error} />}
			<DataTable
				columns={columns}
				isLoading={organizationsData.isLoading}
				onRowClick={handleRowClick}
				records={organizationsData.data}
				rowIdAccessor="_id"
				selectedId={organizationId}
			/>
		</Pane>
	);
}
