'use client';

/* * */

import { Popover } from '@mantine/core';
import { Marker } from '@vis.gl/react-maplibre';
import { type ReactNode } from 'react';

import styles from './styles.module.css';

/* * */

export interface MapOverlayStopHoverPanelProps {
	children: ReactNode
	latitude: number
	longitude: number
	onMouseEnter?: () => void
	onMouseLeave?: () => void
	open: boolean
}

/* * */

export function MapOverlayStopHoverPanel(props: MapOverlayStopHoverPanelProps) {
	return (
		<Marker anchor="center" latitude={props.latitude} longitude={props.longitude}>
			<Popover
				opened={props.open}
				position="top"
				shadow="md"
				trapFocus={false}
				transitionProps={{ duration: 80, exitDuration: 0 }}
				width={320}
				withArrow
			>
				<Popover.Target>
					<div className={styles.target} />
				</Popover.Target>
				<Popover.Dropdown
					className={styles.dropdown}
					onClick={event => event.stopPropagation()}
					onMouseDown={event => event.stopPropagation()}
					onMouseEnter={props.onMouseEnter}
					onMouseLeave={props.onMouseLeave}
					p="sm"
				>
					{props.children}
				</Popover.Dropdown>
			</Popover>
		</Marker>
	);
}