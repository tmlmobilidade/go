'use client';

/* * */

import { Popover } from '@mantine/core';
import { Marker } from '@vis.gl/react-maplibre';
import { type ReactNode } from 'react';

import styles from './styles.module.css';

/* * */

interface MapOverlayStopHoverPanelProps {
	children: ReactNode
	latitude: number
	longitude: number
	onDropdownPointerEnter?: () => void
	onDropdownPointerLeave?: () => void
	open: boolean
}

/* * */

export function MapOverlayStopHoverPanel({
	children,
	latitude,
	longitude,
	onDropdownPointerEnter,
	onDropdownPointerLeave,
	open,
}: MapOverlayStopHoverPanelProps) {
	return (
		<Marker anchor="center" latitude={latitude} longitude={longitude}>
			<Popover
				opened={open}
				position="top"
				shadow="md"
				trapFocus={false}
				width={320}
				withArrow
			>
				<Popover.Target>
					<div className={styles.target} data-open={open || undefined} />
				</Popover.Target>
				<Popover.Dropdown
					className={styles.dropdown}
					onClick={event => event.stopPropagation()}
					onMouseDown={event => event.stopPropagation()}
					onMouseEnter={onDropdownPointerEnter}
					onMouseLeave={onDropdownPointerLeave}
					p="sm"
				>
					{children}
				</Popover.Dropdown>
			</Popover>
		</Marker>
	);
}