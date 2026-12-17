'use client';

import { Divider, Pane, Section } from '@tmlmobilidade/ui';

import styles from './styles.module.css';

import { VehiclesCreateCapacity } from '../VehiclesCreateCapacity';
import { VehiclesCreateHeader } from '../VehiclesCreateHeader';
import { VehiclesCreateInfos } from '../VehiclesCreateInfos';
import { VehiclesCreateSpecifications } from '../VehiclesCreateSpecifications';

/* * */

export function VehiclesCreate() {
	return (
		<Pane header={[<VehiclesCreateHeader key="header" />]}>
			<Section className={styles.form} gap="md">
				<VehiclesCreateInfos />
				<Divider />
				<VehiclesCreateSpecifications />
				<Divider />
				<VehiclesCreateCapacity />
			</Section>
		</Pane>
	);
}
