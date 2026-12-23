'use client';

import { Button, CloseButton, Label, Spacer, Toolbar } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { closeSchoolsDetailUpdateCoordinatesModal } from '../SchoolsDetailUpdateCoordinates.modal';
import { useSchoolsDetailUpdateCoordinatesFormContext } from '../SchoolsDetailUpdateCoordinatesForm.context';

/* * */

export function SchoolsDetailUpdateCoordinatesModalHeader() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { actions, form, status, unblock } = useSchoolsDetailUpdateCoordinatesFormContext();

	//
	// B. Handle actions

	const handleClose = () => {
		form.reset();
		unblock();
		closeSchoolsDetailUpdateCoordinatesModal();
	};

	//
	// C. Render components

	return (
		<Toolbar>
			<CloseButton onClick={handleClose} type="close" />
			<Label size="lg" singleLine>{t('schools:detail.SchoolsDetailUpdateCoordinatesModalHeader.title')}</Label>
			<Spacer />
			<Button
				label={t('schools:detail.SchoolsDetailUpdateCoordinatesModalHeader.update_button.label')}
				loading={status.isUpdating}
				onClick={actions.update}
			/>
		</Toolbar>
	);
}
