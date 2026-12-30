'use client';

import { useRidesDetailApexBankingTapsData } from '@/components/rides/detail/shared/use-rides-detail-apex-banking-taps-data';
import { useRidesDetailApexRefundsData } from '@/components/rides/detail/shared/use-rides-detail-apex-refunds-data';
import { useRidesDetailApexSalesData } from '@/components/rides/detail/shared/use-rides-detail-apex-sales-data';
import { useRidesDetailApexValidationsData } from '@/components/rides/detail/shared/use-rides-detail-apex-validations-data';
import { useRidesDetailHashedTripData } from '@/components/rides/detail/shared/use-rides-detail-hashed-trip-data';
import { type SimplifiedApexBankingTap, type SimplifiedApexOnBoardRefund, type SimplifiedApexOnBoardSale, type SimplifiedApexValidation } from '@tmlmobilidade/go-types-apex';
import { type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { IdTag, Label, Section } from '@tmlmobilidade/go-ui-components';
import { Collapsible, DataTable, DataTableColumn, DataTableScroller, NumberDisplay, UnixMillisecondsDisplay } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

/* * */

interface TableData {
	passengers_observed: number
	passengers_observed_banking_taps_qty: number
	passengers_observed_prepaid_amount: number
	passengers_observed_prepaid_qty: number
	passengers_observed_sales_amount: number
	passengers_observed_sales_qty: number
	passengers_observed_subscription_qty: number
	seen_first_at: UnixMilliseconds
	seen_last_at: UnixMilliseconds
	stop_id: string
	stop_name: string
	stop_sequence: number
}

/* * */

export function RideAnalysisPath() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { data: hashedTripData } = useRidesDetailHashedTripData();
	const { data: simplifiedApexBankingTapsData } = useRidesDetailApexBankingTapsData();
	const { data: simplifiedApexValidationsData } = useRidesDetailApexValidationsData();
	const { data: simplifiedApexSalesData } = useRidesDetailApexSalesData();
	const { data: simplifiedApexRefundsData } = useRidesDetailApexRefundsData();

	const columns: DataTableColumn<TableData>[] = [
		{
			accessor: 'stop_sequence',
			center: true,
			render: item => `#${item.stop_sequence}`,
			title: t('default:rides.analysis.RideAnalysisPath.table.columns.stop_sequence.label'),
			width: 50,
		},
		{
			accessor: 'stop_name',
			render: item => (
				<Section alignItems="center" flexDirection="row" gap="md" padding="none">
					<IdTag id={item.stop_id} copyOnClick />
					<Label>{item.stop_name}</Label>
				</Section>
			),
			title: t('default:rides.analysis.RideAnalysisPath.table.columns.stop_name.label'),
			width: 500,
		},
		{
			accessor: 'passengers_observed',
			center: true,
			render: item => <NumberDisplay value={item.passengers_observed} />,
			title: t('default:rides.analysis.RideAnalysisPath.table.columns.passengers_observed.label'),
			width: 70,
		},
		{
			accessor: 'passengers_observed_subscription_qty',
			center: true,
			render: item => <NumberDisplay value={item.passengers_observed_subscription_qty} />,
			title: t('default:rides.analysis.RideAnalysisPath.table.columns.passengers_observed_subscription_qty.label'),
			width: 70,
		},
		{
			accessor: 'passengers_observed_banking_taps_qty',
			center: true,
			render: item => <NumberDisplay value={item.passengers_observed_banking_taps_qty} />,
			title: t('default:rides.analysis.RideAnalysisPath.table.columns.passengers_observed_banking_taps_qty.label'),
			width: 70,
		},
		{
			accessor: 'passengers_observed_prepaid',
			render: item => (
				<Section alignItems="center" flexDirection="row" gap="md" padding="none">
					<NumberDisplay value={item.passengers_observed_prepaid_qty} />
					<NumberDisplay prefix="€" value={item.passengers_observed_prepaid_amount / 100} />
				</Section>
			),
			title: t('default:rides.analysis.RideAnalysisPath.table.columns.passengers_observed_prepaid.label'),
			width: 120,
		},
		{
			accessor: 'passengers_observed_sales',
			render: item => (
				<Section alignItems="center" flexDirection="row" gap="md" padding="none">
					<NumberDisplay value={item.passengers_observed_sales_qty} />
					<NumberDisplay prefix="€" value={item.passengers_observed_sales_amount / 100} />
				</Section>
			),
			title: t('default:rides.analysis.RideAnalysisPath.table.columns.passengers_observed_sales.label'),
			width: 120,
		},
		{
			accessor: 'seen_at',
			render: item => (
				<Section alignItems="center" flexDirection="row" gap="sm" padding="none">
					<UnixMillisecondsDisplay value={item.seen_first_at} />
					<UnixMillisecondsDisplay value={item.seen_last_at} />
				</Section>
			),
			title: t('default:rides.analysis.RideAnalysisPath.table.columns.seen_at.label'),
			width: 200,
		},
	];

	//
	// C. Transform data

	const validationsByStopId: Record<string, SimplifiedApexValidation[]> = useMemo(() => {
		if (!simplifiedApexValidationsData) return {};
		return simplifiedApexValidationsData
			.filter(validation => validation.is_passenger)
			.reduce((acc, validation) => {
				if (!validation.stop_id) return acc;
				acc[validation.stop_id] = (acc[validation.stop_id] || []).concat(validation);
				return acc;
			}, {});
	}, [simplifiedApexValidationsData]);

	const bankingTapsByStopId: Record<string, SimplifiedApexBankingTap[]> = useMemo(() => {
		if (!simplifiedApexBankingTapsData) return {};
		return simplifiedApexBankingTapsData.reduce((acc, bankingTap) => {
			if (!bankingTap.stop_id) return acc;
			acc[bankingTap.stop_id] = (acc[bankingTap.stop_id] || []).concat(bankingTap);
			return acc;
		}, {});
	}, [simplifiedApexBankingTapsData]);

	const salesByStopId: Record<string, SimplifiedApexOnBoardSale[]> = useMemo(() => {
		if (!simplifiedApexSalesData) return {};
		return simplifiedApexSalesData.reduce((acc, sale) => {
			if (!sale.stop_id) return acc;
			acc[sale.stop_id] = (acc[sale.stop_id] || []).concat(sale);
			return acc;
		}, {});
	}, [simplifiedApexSalesData]);

	const refundsByStopId: Record<string, SimplifiedApexOnBoardRefund[]> = useMemo(() => {
		if (!simplifiedApexRefundsData) return {};
		return simplifiedApexRefundsData.reduce((acc, refund) => {
			if (!refund.stop_id) return acc;
			acc[refund.stop_id] = (acc[refund.stop_id] || []).concat(refund);
			return acc;
		}, {});
	}, [simplifiedApexRefundsData]);

	const tableData: TableData[] = useMemo(() => {
		// Skip if no hashed trip data
		if (!hashedTripData) return [];
		const countedStopIds = new Set<string>();
		// From the hashed trip data calculate required data
		return [...hashedTripData]
			.sort((a, b) => a.stop_sequence - b.stop_sequence)
			.map((item) => {
				// Show each stop's transactions only on its first occurrence.
				const alreadyCounted = countedStopIds.has(item.stop_id);
				countedStopIds.add(item.stop_id);
				const validations = alreadyCounted ? [] : validationsByStopId[item.stop_id] || [];
				const bankingTaps = alreadyCounted ? [] : bankingTapsByStopId[item.stop_id] || [];
				const sales = alreadyCounted ? [] : salesByStopId[item.stop_id] || [];
				const refunds = alreadyCounted ? [] : refundsByStopId[item.stop_id] || [];
				// Get oldest and latest timestamp of all APEX transactions
				const seenFirstAt = Math.min(...[
					...validations.map(validation => validation.created_at),
					...bankingTaps.map(bankingTap => bankingTap.created_at),
					...sales.map(sale => sale.created_at),
					...refunds.map(refund => refund.created_at),
				]) as UnixMilliseconds;
				const seenLastAt = Math.max(...[
					...validations.map(validation => validation.created_at),
					...bankingTaps.map(bankingTap => bankingTap.created_at),
					...sales.map(sale => sale.created_at),
					...refunds.map(refund => refund.created_at),
				]) as UnixMilliseconds;
				const validationPassengers = validations.length;
				const bankingPassengers = bankingTaps.reduce((total, tap) => total + (tap.group_dimension ?? 1), 0);
				// Return the data
				return {
					passengers_observed: validationPassengers + bankingPassengers,
					passengers_observed_banking_taps_qty: bankingTaps.length,
					passengers_observed_prepaid_amount: validations.filter(validation => validation.category === 'prepaid' && validation.is_passenger).reduce((acc, validation) => acc + (validation.units_qty ?? 0), 0),
					passengers_observed_prepaid_qty: validations.filter(validation => validation.category === 'prepaid' && validation.is_passenger).length,
					passengers_observed_sales_amount: sales.filter(sale => sale.is_passenger).reduce((acc, sale) => acc + (sale.price * sale.product_quantity), 0),
					passengers_observed_sales_qty: validations.filter(validation => validation.category === 'on_board_sale' && validation.is_passenger).length,
					passengers_observed_subscription_qty: validations.filter(validation => validation.category === 'subscription' && validation.is_passenger).length,
					seen_first_at: seenFirstAt,
					seen_last_at: seenLastAt,
					stop_id: item.stop_id,
					stop_name: item.stop_name,
					stop_sequence: item.stop_sequence,
				} satisfies TableData;
			});
	}, [bankingTapsByStopId, hashedTripData, refundsByStopId, salesByStopId, validationsByStopId]);

	//
	// B. Render components

	return (
		<Collapsible
			description={t('default:rides.analysis.RideAnalysisPath.description')}
			title={t('default:rides.analysis.RideAnalysisPath.title')}
		>
			<DataTableScroller>
				<DataTable
					columns={columns}
					records={tableData}
					rowIdAccessor="stop_sequence"
				/>
			</DataTableScroller>
		</Collapsible>
	);
}
