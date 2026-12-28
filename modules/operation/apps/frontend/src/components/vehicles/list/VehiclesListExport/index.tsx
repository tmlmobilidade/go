'use client';

import { Pane } from '@tmlmobilidade/ui';

import { VehiclesListExportBody } from './VehiclesListExportBody';
import { VehiclesListExportHeader } from './VehiclesListExportHeader';

/* * */

export function VehiclesListExport() {
	return (
		<Pane header={[<VehiclesListExportHeader key="header" />]}>
			<VehiclesListExportBody />
		</Pane>
	);
}
