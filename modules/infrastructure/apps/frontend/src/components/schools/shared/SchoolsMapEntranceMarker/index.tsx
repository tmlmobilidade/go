'use client';

import { IconDoorEnter } from '@tabler/icons-react';
import { Marker, useMap } from '@vis.gl/react-maplibre';
import { useEffect, useState } from 'react';

import styles from './styles.module.css';

/* * */

interface SchoolsMapEntranceMarkerProps {
	latitude: null | number | undefined
	longitude: null | number | undefined
	/** 'badge' shows a door icon (detail map); 'pin' shows a pin like the school one, in the theme color (edit modal). */
	variant?: 'badge' | 'pin'
}

/* * */

/**
 * Same size rule as the 'icon-size' of MapOverlayPins, so the entrance pin
 * grows and shrinks with the zoom exactly like the school pin.
 * @param zoom The current map zoom
 * @returns The scale to apply to the pin, from 0.1 (zoom 10) to 0.7 (zoom 25)
 */
function getPinScale(zoom: number): number {
	const progress = Math.min(Math.max((zoom - 10) / (25 - 10), 0), 1);
	return 0.1 + progress * (0.7 - 0.1);
}

/* * */

/**
 * Shows the main entrance of a school on a map, in the colors of the active GO theme.
 */
export function SchoolsMapEntranceMarker({ latitude, longitude, variant = 'badge' }: SchoolsMapEntranceMarkerProps) {
	//

	//
	// A. Setup variables

	const { current: map } = useMap();

	const [zoom, setZoom] = useState(() => map?.getZoom() ?? 10);

	//
	// B. Handle actions

	useEffect(() => {
		// Only the pin follows the zoom; the badge keeps a fixed size
		if (!map || variant !== 'pin') return;
		const handleZoom = () => setZoom(map.getZoom());
		handleZoom();
		map.on('zoom', handleZoom);
		return () => {
			map.off('zoom', handleZoom);
		};
	}, [map, variant]);

	//
	// C. Render components

	if (typeof latitude !== 'number' || typeof longitude !== 'number') return null;

	if (variant === 'pin') {
		return (
			<Marker anchor="bottom" latitude={latitude} longitude={longitude}>
				<div className={styles.pin} style={{ transform: `scale(${getPinScale(zoom)})` }} aria-hidden>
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
