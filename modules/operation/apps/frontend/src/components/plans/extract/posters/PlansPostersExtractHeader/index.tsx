'use client';

import { CloseButton, Label, Toolbar } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { closePlansPostersExtractModal } from '../PlansPostersExtract.modal';

/* * */

export function PlansPostersExtractHeader() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	//
	// B. Render components

	return (
		<Toolbar>
			<CloseButton onClick={closePlansPostersExtractModal} type="close" />
			<Label size="lg" singleLine>{t('default:plans.extract.PlansPostersExtractHeader.title')}</Label>
		</Toolbar>
	);
}
