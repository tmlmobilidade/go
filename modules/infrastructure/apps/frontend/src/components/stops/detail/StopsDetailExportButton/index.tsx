'use client';

import { IconFileDownload } from '@tabler/icons-react';
import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Extraction, type InfrastructureStopsV1ExtractionCreate, InfrastructureStopsV1ExtractionVersionValue } from '@tmlmobilidade/go-types-extractions';
import { hasPermission, PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { Button, fetchApiData, openExtractionsListModal, useHandleAction, useMePermissions } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { useStopsDetailData } from '../use-stops-detail-data';
import { useStopsDetailStopId } from '../use-stops-detail-stop-id';

/* * */

export function StopsDetailExportButton() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { stopId } = useStopsDetailStopId();
	const { data, isLoading } = useStopsDetailData();
	const { data: mePermissions } = useMePermissions();

	const canExport = hasPermission(mePermissions, { action: PermissionCatalog.all.stops.actions.export, scope: PermissionCatalog.all.stops.scope });

	//
	// B. Handle actions

	const { action: exportStop, isLoading: isExporting } = useHandleAction({
		fetchFn: async () => {
			if (!data) throw new Error('Stop is not loaded');
			return await fetchApiData<Extraction[], InfrastructureStopsV1ExtractionCreate>({
				body: {
					properties: {
						agency_ids: [],
						lifecycle_statuses: [data.lifecycle_status],
						stop_ids: [stopId],
					},
					send_email_notification: false,
					version: InfrastructureStopsV1ExtractionVersionValue,
				},
				method: 'POST',
				url: API_REGISTRY.core.EXTRACTIONS_CREATE,
			});
		},
		onSuccess: () => {
			openExtractionsListModal();
		},
	});

	//
	// C. Render components

	if (!canExport) return null;

	return (
		<Button
			disabled={!data || isLoading}
			icon={<IconFileDownload size={20} />}
			label={t('stops:detail.StopsDetailExportButton.label')}
			loading={isExporting}
			onClick={exportStop}
			variant="secondary"
		/>
	);
}
