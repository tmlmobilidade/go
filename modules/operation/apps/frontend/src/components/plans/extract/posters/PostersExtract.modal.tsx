'use client';

import { closeModal, openModal } from '@tmlmobilidade/ui';

import { PostersExtract } from './PostersExtract';

/* * */

const MODAL_ID = 'posters-extract-modal';

/* * */

export const openPostersExtractModal = () => {
	openModal({
		children: (
			<PostersExtract />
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

export const closePostersExtractModal = () => {
	closeModal(MODAL_ID);
};
