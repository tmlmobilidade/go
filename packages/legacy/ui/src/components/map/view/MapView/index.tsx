'use client';

import { type MapLayerMouseEvent, type MapProps, type ViewStateChangeEvent } from '@vis.gl/react-maplibre';
import { type CSSProperties, type PropsWithChildren, ReactNode, useState } from 'react';

import styles from './styles.module.css';

import { MapViewBasemap, type MapViewBasemapLayers } from '../MapViewBasemap';
import { MapViewContextProvider } from '../MapViewContext';
import { MapViewToolbar } from '../MapViewToolbar';
import { ThemeMode } from '@tmlmobilidade/go-types-shared';

/* * */

interface MapViewProps {
	cursor?: CSSProperties['cursor'] | null
	/** Starts this view with a local, toggleable setting instead of the saved zoom preference. */
	defaultScrollZoom?: boolean
	height?: number
	id: string
	/** Camera applied before the map first renders. */
	initialViewState?: MapProps['initialViewState']
	interactiveLayerIds?: string[]
	layers?: MapViewBasemapLayers
	onClick?: (e: MapLayerMouseEvent) => void
	onDrag?: (e: ViewStateChangeEvent) => void
	onDragEnd?: (e: ViewStateChangeEvent) => void
	onDragStart?: (e: ViewStateChangeEvent) => void
	onMouseDrag?: (e: ViewStateChangeEvent) => void
	onMouseEnter?: (e: MapLayerMouseEvent) => void
	onMouseLeave?: (e: MapLayerMouseEvent) => void
	onMouseMove?: (e: MapLayerMouseEvent) => void
	onMouseOut?: (e: MapLayerMouseEvent) => void
	onMouseOver?: (e: MapLayerMouseEvent) => void
	/** When false, hides the search coordinate pin layer. */
	showSearchPin?: boolean
	showSearch?: boolean
	showZoomControls?: boolean
	/** Overrides the saved theme mode preference for this map's basemap style. */
	themeMode?: ThemeMode
	toolbar?: boolean
	toolbarChildren?: ReactNode
}

/* * */

export function MapView({ children, cursor, defaultScrollZoom, height, id, interactiveLayerIds = [], themeMode, initialViewState, layers, onClick, onDrag, onDragEnd, onDragStart, onMouseDrag, onMouseEnter, onMouseLeave, onMouseMove, onMouseOut, onMouseOver, showSearch = true, showSearchPin = true, showZoomControls = true, toolbar = true, toolbarChildren }: PropsWithChildren<MapViewProps>) {
	const [scrollZoom, setScrollZoom] = useState(defaultScrollZoom);

	return (
		<MapViewContextProvider>
			<div
				className={styles.container}
				style={{ gridTemplateRows: height ? `${height}px auto` : '1fr auto' }}
			>
				<MapViewBasemap
					cursor={cursor}
					id={id}
					initialViewState={initialViewState}
					interactiveLayerIds={interactiveLayerIds}
					layers={layers}
					onClick={onClick}
					onDrag={onDrag}
					onDragEnd={onDragEnd}
					onDragStart={onDragStart}
					onMouseDrag={onMouseDrag}
					onMouseEnter={onMouseEnter}
					onMouseLeave={onMouseLeave}
					onMouseMove={onMouseMove}
					onMouseOut={onMouseOut}
					onMouseOver={onMouseOver}
					scrollZoom={scrollZoom}
					showSearchPin={showSearch && showSearchPin}
					themeMode={themeMode}
				>
					{children}
				</MapViewBasemap>
				{toolbar && (
					<MapViewToolbar
						onScrollZoomChange={defaultScrollZoom === undefined ? undefined : setScrollZoom}
						scrollZoom={scrollZoom}
						showSearch={showSearch}
						showZoomControls={showZoomControls}
					>
						{toolbarChildren}
					</MapViewToolbar>
				)}
			</div>
		</MapViewContextProvider>
	);
}
