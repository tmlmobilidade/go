'use client';

import { type ThemeMode } from '@tmlmobilidade/go-types-shared';
import { FullscreenControl, GeolocateControl, Map, type MapLayerMouseEvent, type MapProps, type MapWheelEvent, NavigationControl, ScaleControl, type ViewStateChangeEvent } from '@vis.gl/react-maplibre';
import { type CSSProperties, type PropsWithChildren, useCallback, useMemo } from 'react';

import styles from './styles.module.css';

import { useMapContext } from '../../../../contexts';
import { useCurrentThemeMode } from '../../../../layout';
import { MAP_STYLES, MAP_VIEWPORT } from '../../configs';
import { MapOverlayPins } from '../../overlays';
import { MapViewAttribution } from '../MapViewAttribution';
import { useMapViewContext } from '../MapViewContext';

/* * */

export interface MapViewBasemapLayers {
	fullscreen?: boolean
	geolocate?: boolean
	navigation?: boolean
	scale?: boolean
}

export const DEFAULT_LAYERS: MapViewBasemapLayers = {
	fullscreen: true,
	geolocate: true,
	navigation: true,
	scale: true,
};

export interface MapViewBasemapProps {
	cursor?: CSSProperties['cursor'] | null
	id: string
	/** Camera applied before the map first renders. */
	initialViewState?: MapProps['initialViewState']
	interactiveLayerIds?: string[]
	layers?: MapViewBasemapLayers
	onClick?: (e: MapLayerMouseEvent) => void
	onContextMenu?: (e: MapLayerMouseEvent) => void
	onDrag?: (e: ViewStateChangeEvent) => void
	onDragEnd?: (e: ViewStateChangeEvent) => void
	onDragStart?: (e: ViewStateChangeEvent) => void
	onMouseDrag?: (e: ViewStateChangeEvent) => void
	onMouseEnter?: (e: MapLayerMouseEvent) => void
	onMouseLeave?: (e: MapLayerMouseEvent) => void
	onMouseMove?: (e: MapLayerMouseEvent) => void
	onMouseOut?: (e: MapLayerMouseEvent) => void
	onMouseOver?: (e: MapLayerMouseEvent) => void
	onWheel?: (e: MapWheelEvent) => void
	/** Overrides the saved mouse-wheel zoom preference for this map. */
	scrollZoom?: boolean
	/**
	 * When true (default), pans/zooms the map when search-pin coordinates change.
	 * Disable for click-to-place flows so selecting a point does not trigger a camera animation.
	 */
	searchPinFocusOnChange?: boolean
	/** When false, hides the coordinate search pin from global map context (e.g. focused single-stop maps). */
	showSearchPin?: boolean
	/** Overrides the saved theme mode preference for this map's basemap style. */
	themeMode?: ThemeMode
}

/* * */

export function MapViewBasemap({ children, cursor, id, initialViewState, interactiveLayerIds = [], layers = DEFAULT_LAYERS, onClick, onContextMenu, onDragEnd, onDragStart, onMouseEnter, onMouseLeave, onMouseMove, onMouseOut, onMouseOver, onWheel, scrollZoom, searchPinFocusOnChange = true, showSearchPin = true, themeMode }: PropsWithChildren<MapViewBasemapProps>) {
	//

	//
	// A. Setup variables

	const mapContext = useMapContext();
	const mapViewContext = useMapViewContext();
	const isScrollZoomEnabled = scrollZoom ?? mapContext.flags.scroll_zoom;

	const userThemeMode = useCurrentThemeMode();
	const currentThemeMode = themeMode ?? userThemeMode;

	//
	// B. Transform data

	const currentMapStyleConfig = useMemo(() => {
		const currentMapStyle = MAP_STYLES[mapContext.flags.style];
		if (currentMapStyle) return currentMapStyle;
		return MAP_STYLES.map;
	}, [mapContext.flags.style]);

	const currentMapStyleConfigValue = useMemo(() => {
		if (!('dark' in currentMapStyleConfig.value)) return currentMapStyleConfig.value;
		if (currentThemeMode === 'dark') return currentMapStyleConfig.value.dark;
		return currentMapStyleConfig.value.light;
	}, [currentMapStyleConfig.value, currentThemeMode]);

	//
	// C. Handle actions

	const handleOnMouseEnter = useCallback((event: MapLayerMouseEvent) => {
		mapViewContext.actions.toggleCursor('pointer');
		if (onMouseEnter) onMouseEnter(event);
	}, [mapViewContext.actions, onMouseEnter]);

	const handleOnContextMenu = useCallback((event: MapLayerMouseEvent) => {
		// eslint-disable-next-line no-console
		console.log('Map Right Click', event.lngLat);
		if (onContextMenu) onContextMenu(event);
	}, [onContextMenu]);

	const handleOnMouseLeave = useCallback((event: MapLayerMouseEvent) => {
		mapViewContext.actions.toggleCursor(cursor ?? 'auto');
		if (onMouseLeave) onMouseLeave(event);
	}, [cursor, mapViewContext.actions, onMouseLeave]);

	const handleOnDragStart = useCallback((event: ViewStateChangeEvent) => {
		mapViewContext.actions.toggleCursor('grabbing');
		mapViewContext.actions.toggleAutoZoom(false);
		if (onDragStart) onDragStart(event);
	}, [mapViewContext.actions, onDragStart]);

	const handleOnDragEnd = useCallback((event: ViewStateChangeEvent) => {
		mapViewContext.actions.toggleCursor(cursor ?? 'auto');
		if (onDragEnd) onDragEnd(event);
	}, [cursor, mapViewContext.actions, onDragEnd]);

	const handleOnWheel = useCallback((event: MapWheelEvent) => {
		if (isScrollZoomEnabled) mapViewContext.actions.toggleAutoZoom(false);
		if (onWheel) onWheel(event);
	}, [isScrollZoomEnabled, mapViewContext.actions, onWheel]);

	//
	// D. Render components

	return (
		<Map
			ref={mapViewContext.ref.map}
			attributionControl={false}
			cursor={mapViewContext.flags.cursor}
			id={id}
			initialViewState={initialViewState ?? MAP_VIEWPORT}
			interactive={true}
			interactiveLayerIds={interactiveLayerIds}
			mapStyle={currentMapStyleConfigValue}
			maxZoom={currentMapStyleConfig.max_zoom}
			minZoom={currentMapStyleConfig.min_zoom}
			onClick={onClick}
			onContextMenu={handleOnContextMenu}
			onDragEnd={handleOnDragEnd}
			onDragStart={handleOnDragStart}
			onLoad={mapViewContext.actions.initMap}
			onMouseEnter={handleOnMouseEnter}
			onMouseLeave={handleOnMouseLeave}
			onMouseMove={onMouseMove}
			onMouseOut={onMouseOut}
			onMouseOver={onMouseOver}
			onWheel={handleOnWheel}
			scrollZoom={isScrollZoomEnabled}
			style={{ height: '100%', width: '100%' }}
		>
			{layers.navigation && <NavigationControl />}
			{layers.fullscreen && <FullscreenControl />}
			{layers.geolocate && <GeolocateControl />}
			{layers.scale && <ScaleControl />}
			{showSearchPin && (
				<MapOverlayPins
					focusOnChange={searchPinFocusOnChange}
					id="pins"
					pinsData={mapContext.data.search_pin}
				/>
			)}
			<div className={styles.children}>
				<MapViewAttribution />
				{!mapViewContext.flags.loading && children}
			</div>
		</Map>
	);

	//
}
