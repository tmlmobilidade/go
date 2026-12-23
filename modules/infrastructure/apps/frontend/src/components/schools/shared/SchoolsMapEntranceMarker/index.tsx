'use client';

import { IconDoorEnter } from '@tabler/icons-react';
import { Marker } from '@vis.gl/react-maplibre';

import styles from './styles.module.css';

/* * */

interface SchoolsMapEntranceMarkerProps {
	latitude: null | number | undefined
	longitude: null | number | undefined
}

/* * */

/**
 * Shows the main entrance of a school on a map as a door icon,
 * so it can be told apart from the school point itself.
 */
export function SchoolsMapEntranceMarker({ latitude, longitude }: SchoolsMapEntranceMarkerProps) {
	if (typeof latitude !== 'number' || typeof longitude !== 'number') return null;
	return (
		<Marker anchor="center" latitude={latitude} longitude={longitude}>
			<div className={styles.marker} aria-hidden>
				<IconDoorEnter size={16} stroke={2} />
			</div>
		</Marker>
	);
}
