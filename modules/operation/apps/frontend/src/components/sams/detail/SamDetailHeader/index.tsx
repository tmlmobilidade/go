'use client';

/* * */

import { openSamExportModal } from '@/components/sams/export/SamsExportModal';
import { useSamsDetailContext } from '@/contexts/SamDetail.context';
import { useSamsFavoritesContext } from '@/contexts/SamFavorites.context';
import { IconFileDownload, IconHeart, IconHeartFilled } from '@tabler/icons-react';
import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { IdTag } from '@tmlmobilidade/go-ui-components';
import { CloseButton, HasPermission, IconButton, keepUrlParams, Spacer, Toolbar } from '@tmlmobilidade/ui';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

/* * */

export function SamsDetailHeader() {
	//

	//
	// A. Setup variables

	const router = useRouter();
	const { t } = useTranslation();

	const samDetailContext = useSamsDetailContext();
	const samsFavoritesContext = useSamsFavoritesContext();

	const samId = samDetailContext.data.sam?._id;
	const isFavorite = samId ? samsFavoritesContext.data.favorites.includes(samId.toString()) : false;

	//
	// B. Handle actions

	const handleGoBack = () => {
		router.push(keepUrlParams(PAGE_REGISTRY.operation.SAMS_LIST));
	};

	const handleToggleFavorite = () => {
		if (!samId || samsFavoritesContext.flags.loading) return;
		void samsFavoritesContext.actions.toggleFavorite(samId.toString());
	};

	const handleExportSam = () => {
		if (!samId) return;
		openSamExportModal({
			analysisApexVersions: samDetailContext.ui.analysisApexVersionFilter,
			analysisFilterEndTime: samDetailContext.ui.analysisFilterEndTime,
			analysisFilterStartTime: samDetailContext.ui.analysisFilterStartTime,
			samId,
			source: 'detail',
		});
	};

	//
	// C. Render components

	return (
		<Toolbar>
			<CloseButton onClick={handleGoBack} type="close" />
			<IdTag id={samDetailContext.data.sam?._id.toString()} copyOnClick />
			<Spacer />
			<HasPermission action={PermissionCatalog.all.sams.actions.export} scope={PermissionCatalog.all.sams.scope}>
				<IconButton
					icon={<IconFileDownload />}
					isDisabled={!samId}
					onClick={handleExportSam}
					tooltip={t('default:sams.export.SamsExportModal.title')}
					variant="secondary"
				/>
			</HasPermission>
			<IconButton
				icon={isFavorite ? <IconHeartFilled /> : <IconHeart />}
				isDisabled={!samId || samsFavoritesContext.flags.loading}
				onClick={handleToggleFavorite}
				tooltip={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
				variant="primary"
			/>
		</Toolbar>
	);
}
