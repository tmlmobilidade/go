'use client';

import { FeedInfoDisplay } from '@/components/common/FeedInfoDisplay';
import { useValidationsDetailContext } from '@/components/validations/detail/ValidationsDetailForm.context';
import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { Label, Section } from '@tmlmobilidade/go-ui-components';
import { Collapsible, FileItem, useToast } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

/* * */

export function ValidationsDetailSectionFeedInfo() {
	//

	//
	// A. Setup variables

	const validationsDetailContext = useValidationsDetailContext();
	const { t } = useTranslation();

	//
	// B. Handle actions

	const handleDownload = async () => {
		try {
			// Open file.url in a new window
			if (validationsDetailContext.data.validation?._id) {
				window.open(API_REGISTRY.operation.GTFS_VALIDATIONS_DETAIL_FILE_DOWNLOAD(validationsDetailContext.data.validation._id), '_blank');
			}
		} catch (error) {
			const errorTitle = t('gtfs_validations:detail.ValidationsDetailSectionFeedInfo.download_error');
			useToast.error({
				message: error instanceof Error ? error.message : errorTitle,
				title: errorTitle,
			});
		}
	};

	//
	// C. Render components

	return (
		<Collapsible
			description={t('gtfs_validations:detail.ValidationsDetailSectionFeedInfo.description')}
			title={t('gtfs_validations:detail.ValidationsDetailSectionFeedInfo.title')}
		>

			<Section gap="sm">
				<FeedInfoDisplay data={validationsDetailContext.data.validation?.gtfs_feed_info} />
			</Section>

			<Section gap="sm">
				{validationsDetailContext.data.file ? (
					<FileItem
						fileName={validationsDetailContext.data.file.name}
						fileType={validationsDetailContext.data.file.type}
						onDownload={handleDownload}
					/>
				) : (
					<Label>{t('gtfs_validations:detail.ValidationsDetailSectionFeedInfo.no_file')}</Label>
				)}
			</Section>

		</Collapsible>
	);

	//
}
