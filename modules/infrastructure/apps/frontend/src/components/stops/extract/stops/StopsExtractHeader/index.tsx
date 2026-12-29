'use client';

import { Label } from '@tmlmobilidade/go-ui-components';
import { CloseButton, Toolbar } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { closeStopsExtractModal } from '../StopsExtract.modal';

/* * */

export function StopsExtractHeader() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	//
	// B. Render components

	return (
		<Toolbar>
			<CloseButton onClick={closeStopsExtractModal} type="close" />
			<Label size="lg" singleLine>{t('stops:extract.StopsExtractHeader.title')}</Label>
		</Toolbar>
	);
}
