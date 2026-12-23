'use client';

import { closeModal, MapContextProvider, openModal } from '@tmlmobilidade/ui';

import { SchoolsDetailUpdateCoordinatesFormContextProvider } from './SchoolsDetailUpdateCoordinatesForm.context';
import { SchoolsDetailUpdateCoordinatesModal } from './SchoolsDetailUpdateCoordinatesModal';

/* * */

const MODAL_ID = 'schools-detail-update-coordinates-modal';

/* * */

export const openSchoolsDetailUpdateCoordinatesModal = () => {
	openModal({
		children: (
			<MapContextProvider preferenceScope="schools-detail-update-coordinates">
				<SchoolsDetailUpdateCoordinatesFormContextProvider>
					<SchoolsDetailUpdateCoordinatesModal />
				</SchoolsDetailUpdateCoordinatesFormContextProvider>
			</MapContextProvider>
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

export const closeSchoolsDetailUpdateCoordinatesModal = () => {
	closeModal(MODAL_ID);
};
