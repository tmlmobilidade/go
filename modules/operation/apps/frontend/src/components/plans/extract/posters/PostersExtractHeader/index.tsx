'use client';

import { CloseButton, Toolbar } from '@tmlmobilidade/ui';
import { Label } from '@tmlmobilidade/go-ui-components';
import { useTranslation } from 'react-i18next';

import { closePostersExtractModal } from '../PostersExtract.modal';

/* * */

export function PostersExtractHeader() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	//
	// B. Render components

	return (
		<Toolbar>
			<CloseButton onClick={closePostersExtractModal} type="close" />
			<Label size="lg" singleLine>{t('default:plans.extract.PostersExtractHeader.title')}</Label>
		</Toolbar>
	);
}
