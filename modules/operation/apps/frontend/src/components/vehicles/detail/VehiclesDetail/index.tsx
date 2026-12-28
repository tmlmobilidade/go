'use client';

import { Pane } from '@tmlmobilidade/ui';

import styles from './styles.module.css';

import { VehiclesDetailCapacity } from '../VehiclesDetailCapacity';
import { useVehiclesDetailFormContext } from '../VehiclesDetailForm.context';
import { VehiclesDetailHeader } from '../VehiclesDetailHeader';
import { VehiclesDetailIdentification } from '../VehiclesDetailIdentification';
import { VehiclesDetailMap } from '../VehiclesDetailMap';
import { VehiclesDetailSpecifications } from '../VehiclesDetailSpecifications';

/* * */

export function VehiclesDetail() {
	//

	//
	// A. Setup variables

	const { status } = useVehiclesDetailFormContext();

	//
	// B. Render components

	return (
		<div className={styles.pane}>
			<Pane header={[<VehiclesDetailHeader key="header" />]} isLoading={status.isLoading}>
				<VehiclesDetailMap />
				<VehiclesDetailIdentification />
				<VehiclesDetailSpecifications />
				<VehiclesDetailCapacity />
			</Pane>
		</div>
	);
}
