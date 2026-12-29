'use client';

import { CloseButton, Toolbar } from '@tmlmobilidade/ui';
import { Label } from '@tmlmobilidade/go-ui-components';
import { useTranslation } from 'react-i18next';

import { closeNodesExtractModal } from '../NodesExtract.modal';

/* * */

export function NodesExtractHeader() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	//
	// B. Render components

	return (
		<Toolbar>
			<CloseButton onClick={closeNodesExtractModal} type="close" />
			<Label size="lg" singleLine>{t('stops:extract.NodesExtractHeader.title')}</Label>
		</Toolbar>
	);
}
