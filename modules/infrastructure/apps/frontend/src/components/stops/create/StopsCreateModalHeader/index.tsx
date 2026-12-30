'use client';

import { Label } from '@tmlmobilidade/go-ui-components';
import { CloseButton, Spacer, Toolbar } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { closeStopsCreateModal } from '../StopsCreate.modal';
import { useStopsCreateFormStepsContext } from '../StopsCreateFormSteps.context';

/* * */

export function StopsCreateModalHeader() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { progress } = useStopsCreateFormStepsContext();

	//
	// B. Render components

	return (
		<Toolbar>
			<CloseButton onClick={closeStopsCreateModal} type="close" />
			<Label size="lg" singleLine>{t('stops:create.StopsCreateModalHeader.title')}</Label>
			<Spacer />
			<Label size="md" caps singleLine>{t('stops:create.StopsCreateModalHeader.step', { current: progress.current?.order + 1, total: progress.steps.length })}</Label>
		</Toolbar>
	);
}
