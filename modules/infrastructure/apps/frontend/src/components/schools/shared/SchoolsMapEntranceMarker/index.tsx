'use client';

import { IconDoorEnter } from '@tabler/icons-react';
import { Marker } from '@vis.gl/react-maplibre';

import styles from './styles.module.css';

/* * */

interface SchoolsMapEntranceMarkerProps {
	latitude: null | number | undefined
	longitude: null | number | undefined
	/** 'badge' shows a door icon (detail map); 'pin' shows a pin like the school one, in the entrance color (edit modal). */
	variant?: 'badge' | 'pin'
}

/* * */

/**
 * Shows the main entrance of a school on a map, in a color that sets it apart from the school point.
 */
export function SchoolsMapEntranceMarker({ latitude, longitude, variant = 'badge' }: SchoolsMapEntranceMarkerProps) {
	if (typeof latitude !== 'number' || typeof longitude !== 'number') return null;

	if (variant === 'pin') {
		return (
			<Marker anchor="bottom" latitude={latitude} longitude={longitude}>
				<div className={styles.pin} aria-hidden>
					<span className={styles.pinHead} />
					<span className={styles.pinNeedle} />
				</div>
			</Marker>
		);
	}

	return (
		<Marker anchor="center" latitude={latitude} longitude={longitude}>
			<div className={styles.badge} aria-hidden>
				<IconDoorEnter size={20} stroke={2.25} />
			</div>
		</Marker>
	);
}
