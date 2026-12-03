'use client';

import { closeModal, openModal } from '@tmlmobilidade/ui';

import { VehiclesListExport } from './index';
import { VehiclesListExportContextProvider } from './VehiclesListExport.context';

/* * */

const MODAL_ID = 'vehicles-list-export-modal';

export const openVehiclesListExportModal = () => {
	openModal({
		children: (
			<VehiclesListExportContextProvider>
				<VehiclesListExport />
			</VehiclesListExportContextProvider>
		),
		closeOnClickOutside: false,
		closeOnEscape: false,
		modalId: MODAL_ID,
		padding: 0,
		size: 'lg',
		withCloseButton: false,
	});
};

export const closeVehiclesListExportModal = () => closeModal(MODAL_ID);
