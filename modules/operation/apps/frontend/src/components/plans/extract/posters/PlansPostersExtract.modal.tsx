'use client';

import { closeModal, openModal } from '@tmlmobilidade/ui';

import { PlansPostersExtract } from './PlansPostersExtract';

/* * */

const MODAL_ID = 'plans-posters-extract-modal';

/* * */

export const openPlansPostersExtractModal = () => {
	openModal({
		children: (
			<PlansPostersExtract />
		),
		closeOnClickOutside: false,
		closeOnEscape: false,
		modalId: MODAL_ID,
		padding: 0,
		size: 'xl',
		withCloseButton: false,
	});
};

/* * */

export const closePlansPostersExtractModal = () => {
	closeModal(MODAL_ID);
};
