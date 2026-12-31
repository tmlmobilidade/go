'use client';

import { LineTag } from '@/components/common/LineTag';
import { useLinesDetailLineId } from '@/components/lines/detail/use-lines-detail-line-id';
import { useLinesListContext } from '@/components/lines/list/LinesList.context';
import { LinesListCellAgency } from '@/components/lines/list/LinesListCellAgency';
import { LinesListFiltersBar } from '@/components/lines/list/LinesListFiltersBar';
import { LinesListHeader } from '@/components/lines/list/LinesListHeader';
import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Line } from '@tmlmobilidade/go-types-offer';
import { IdTag } from '@tmlmobilidade/go-ui-components';
import { DataTable, type DataTableColumn, ErrorDisplay, LoadingOverlay, Pane, Text } from '@tmlmobilidade/ui';
import { keepUrlParams } from '@tmlmobilidade/ui';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

/* * */

export function LinesList() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const router = useRouter();
	const { lineId } = useLinesDetailLineId();

	const linesList = useLinesListContext();

	const columns: DataTableColumn<Line>[] = [
		{
			accessor: '_id',
			render: item => <IdTag id={item._id} />,
			title: '#ID',
			width: 100,
		},
		{
			accessor: 'code',
			render: item => <LineTag line_id={item._id} withLabel={false} />,
			title: t('lines:list.LinesList.code'),
			width: 100,
		},
		{
			accessor: 'name',
			render: item => <Text>{item.name}</Text>,
			title: t('lines:list.LinesList.name'),
			width: 300,
		},
		{
			accessor: 'agency_id',
			render: item => <LinesListCellAgency agencyId={item.agency_id} />,
			title: t('lines:list.LinesList.agency'),
			width: 200,
		},
	];

	//
	// B. Handle actions

	const handleRowClick = (item: Line) => {
		router.push(keepUrlParams(PAGE_REGISTRY.offer.LINES_DETAIL(item._id)));
	};

	//
	// C. Render components

	if (linesList.flags.loading) {
		return <LoadingOverlay />;
	}

	if (linesList.flags.error) {
		return <ErrorDisplay message={linesList.flags.error} />;
	}

	return (
		<Pane header={[
			<LinesListHeader key="header" />,
			<LinesListFiltersBar key="filters" />,
		]}
		>
			<DataTable
				columns={columns}
				onRowClick={handleRowClick}
				records={linesList.data.filtered}
				rowIdAccessor="_id"
				selectedId={lineId}
			/>
		</Pane>
	);

	//
}
