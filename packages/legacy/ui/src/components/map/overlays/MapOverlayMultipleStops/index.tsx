'use client';

import { Layer, type MapMouseEvent, Popup, Source } from '@vis.gl/react-maplibre';
import { type Feature, type FeatureCollection, type Point } from 'geojson';
import { type ReactNode, useCallback, useEffect, useState } from 'react';

import styles from './styles.module.css';

import { useCssVariable } from '../../../../hooks/use-css-variable';
import { useMapViewContext } from '../../view/MapViewContext';
import { MapOverlayStopHoverPanel } from '../MapOverlayStopHoverPanel';
import { useInteractiveMapPopup } from '../use-interactive-map-popup';

/* * */

export interface MapOverlayMultipleStopsDataProps {
	color?: string
	id: string
	name: string
	sequence?: number
	text_color?: string
}

/* * */

export interface MapOverlayMultipleStopsInteractionReserve {
	points: ReadonlyArray<{ latitude: number, longitude: number }>
	radiusPx: number
}

interface MapOverlayMultipleStopsProps {
	anchoredPopup?: boolean
	data?: FeatureCollection<Point, MapOverlayMultipleStopsDataProps> | null
	id: string
	includeInAutoZoom?: boolean
	interactionReserve?: MapOverlayMultipleStopsInteractionReserve
	onClick?: (value: MapOverlayMultipleStopsDataProps) => void
	pinPopupOnClick?: boolean
	renderPopup?: (feature: Feature<Point, MapOverlayMultipleStopsDataProps>) => ReactNode
	size?: 'default' | 'small'
	visible: boolean
}

function isWithinInteractionReserve(event: MapMouseEvent, reserve?: MapOverlayMultipleStopsInteractionReserve) {
	if (!reserve?.points.length) return false;

	return reserve.points.some((point) => {
		const projected = event.target.project([point.longitude, point.latitude]);
		return Math.hypot(projected.x - event.point.x, projected.y - event.point.y) <= reserve.radiusPx;
	});
}

/* * */

export function MapOverlayMultipleStops({
	anchoredPopup = false,
	data,
	id,
	includeInAutoZoom = true,
	onClick,
	pinPopupOnClick = false,
	interactionReserve,
	renderPopup,
	size = 'default',
	visible = true,
}: MapOverlayMultipleStopsProps) {
	//

	//
	// A. Setup variables

	const mapViewContext = useMapViewContext();

	const interactiveLayerIds = [`${id}:multiple-stops:layer:points`];

	const primaryColorHexValue = useCssVariable('--color-primary', '#000000');
	const secondaryColorHexValue = useCssVariable('--color-secondary', '#000000');

	const [hoveredFeature, setHoveredFeature] = useState<Feature<Point, MapOverlayMultipleStopsDataProps> | null>(null);
	const [pinnedFeature, setPinnedFeature] = useState<Feature<Point, MapOverlayMultipleStopsDataProps> | null>(null);
	const interactivePopup = useInteractiveMapPopup<Feature<Point, MapOverlayMultipleStopsDataProps>>();
	const useHoverPanel = anchoredPopup && Boolean(renderPopup);
	const activeFeature = pinnedFeature ?? hoveredFeature;

	//
	// B. Handle actions

	useEffect(() => {
		if (data && includeInAutoZoom) mapViewContext.actions.registerOverlaySource(`${id}:multiple-stops:source:points`, data);
		return () => {
			mapViewContext.actions.unregisterOverlaySource(`${id}:multiple-stops:source:points`);
		};
	}, [data, id, includeInAutoZoom, mapViewContext.actions]);

	const handleClickEvent = useCallback((event: MapMouseEvent) => {
		if (useHoverPanel) return;
		if (isWithinInteractionReserve(event, interactionReserve)) return;

		const relevantFeature = event.target
			.queryRenderedFeatures(event.point)
			.find(feature => interactiveLayerIds.includes(feature.layer.id));

		if (!relevantFeature) {
			if (pinPopupOnClick) setPinnedFeature(null);
			return;
		}
		if (pinPopupOnClick) {
			setPinnedFeature(relevantFeature as unknown as Feature<Point, MapOverlayMultipleStopsDataProps>);
		}
		if (onClick) onClick(relevantFeature.properties as MapOverlayMultipleStopsDataProps);
	}, [interactionReserve, interactiveLayerIds, onClick, pinPopupOnClick, useHoverPanel]);

	const handleMouseOverEvent = useCallback((event: MapMouseEvent) => {
		if (isWithinInteractionReserve(event, interactionReserve)) {
			if (useHoverPanel) interactivePopup.handleMapMiss();
			else setHoveredFeature(null);
			mapViewContext.actions.toggleCursor('auto');
			return;
		}

		const relevantFeature = event.target
			.queryRenderedFeatures(event.point)
			.find(feature => interactiveLayerIds.includes(feature.layer.id));

		if (!relevantFeature) {
			if (useHoverPanel) {
				interactivePopup.handleMapMiss();
			} else {
				setHoveredFeature(null);
			}
			mapViewContext.actions.toggleCursor('auto');
			return;
		}

		const feature = relevantFeature as unknown as Feature<Point, MapOverlayMultipleStopsDataProps>;
		if (onClick || pinPopupOnClick || renderPopup || useHoverPanel) {
			mapViewContext.actions.toggleCursor('pointer');
		}
		if (useHoverPanel) {
			interactivePopup.showFeature(feature);
			return;
		}
		setHoveredFeature(feature);
	}, [interactionReserve, interactiveLayerIds, interactivePopup, mapViewContext.actions, onClick, pinPopupOnClick, renderPopup, useHoverPanel]);

	useEffect(() => {
		const map = mapViewContext.ref.map.current;
		if (!map) return;
		map.on('click', handleClickEvent);
		map.on('mousemove', handleMouseOverEvent);
		return () => {
			map.off('click', handleClickEvent);
			map.off('mousemove', handleMouseOverEvent);
		};
	}, [handleClickEvent, handleMouseOverEvent, mapViewContext.ref.map]);

	//
	// C. Render components

	if (!data) {
		return null;
	}

	const panelFeature = interactivePopup.activeFeature;

	return (
		<>
			<Source data={data} generateId id={`${id}:multiple-stops:source:points`} type="geojson">

				{!useHoverPanel && activeFeature && (
					<Popup
						anchor="bottom"
						closeButton={pinPopupOnClick}
						latitude={activeFeature.geometry.coordinates[1] ?? 0}
						longitude={activeFeature.geometry.coordinates[0] ?? 0}
						maxWidth="300px"
						offset={12}
						onClose={() => setPinnedFeature(null)}
					>
						{renderPopup ? renderPopup(activeFeature) : (
							<div className={styles.popup}>
								<span className={styles.id}>#{activeFeature.properties.id}</span>
								<span className={styles.name}>{activeFeature.properties.name}</span>
							</div>
						)}
					</Popup>
				)}

				<Layer
					id={`${id}:multiple-stops:layer:points`}
					layout={{
						visibility: visible ? 'visible' : 'none',
					}}
					paint={{
						'circle-color': primaryColorHexValue,
						'circle-pitch-alignment': 'map',
						'circle-radius': size === 'small'
							? ['interpolate', ['linear'], ['zoom'], 9, 0.75, 14, 1.5, 16, 3, 18, 6, 20, 9, 22, 12, 24, 16, 26, 20]
							: ['interpolate', ['linear'], ['zoom'], 9, 1, 26, 22],
						'circle-stroke-color': secondaryColorHexValue,
						'circle-stroke-width': size === 'small'
							? ['interpolate', ['linear'], ['zoom'], 9, 0.5, 16, 1, 18, 2, 20, 3, 22, 4, 24, 5, 26, 6]
							: ['interpolate', ['linear'], ['zoom'], 9, 1, 26, 10],
					}}
					source={`${id}:multiple-stops:source:points`}
					type="circle"
				/>

			</Source>

			{useHoverPanel && panelFeature && renderPopup && (
				<MapOverlayStopHoverPanel
					latitude={panelFeature.geometry.coordinates[1] ?? 0}
					longitude={panelFeature.geometry.coordinates[0] ?? 0}
					open={interactivePopup.popupOpen}
					{...interactivePopup.dropdownPointerHandlers}
				>
					{renderPopup(panelFeature)}
				</MapOverlayStopHoverPanel>
			)}
		</>
	);

	//
}