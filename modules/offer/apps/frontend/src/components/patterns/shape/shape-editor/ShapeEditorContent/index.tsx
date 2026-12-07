/* * */

import { usePatternDetailContext } from '@/components/patterns/detail/PatternDetail.context';
import { buildShapeEditorRouteLineCoordinates } from '@/utils/build-shape-editor-route-line';
import { guessStopInsertIndex } from '@/utils/guess-stop-insert-index';
import { buildRoutePreviewModel } from '@/utils/route-preview';
import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { PatternsDetailPathItem } from '@tmlmobilidade/go-offer-pckg-types';
import { formatDistanceMeters } from '@tmlmobilidade/go-utils-offer';
import { type Stop } from '@tmlmobilidade/go-types-infrastructure';
import { fetchApiData, MapOverlayMultipleStops, type MapOverlayMultipleStopsDataProps, MapOverlayPatternShape, type MapOverlayPatternShapeLineData, type MapOverlayPatternShapeStopsDataProps, MapView, Section, Switch, useToast } from '@tmlmobilidade/ui';
import { type Feature, type FeatureCollection, type Point } from 'geojson';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './styles.module.css';

import { ShapeEditorMapStopPopup } from '../ShapeEditorMapStopPopup';
import { useShapeEditorContext } from '../ShapeEditor.context';
import { ShapeEditorFooter } from '../ShapeEditorFooter';
import { InitialStopSelector } from '../ShapeEditorInitialSelector';
import { StopsList } from '../ShapeEditorStopsList';
import { useShapeEditorStopsMapData } from '../use-shape-editor-stops-map-data';

/* * */

const OFF_ROUTE_WARNING_METERS = 75;

export function ShapeEditorContent() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const patternDetailContext = usePatternDetailContext();
	const shapeEditorContext = useShapeEditorContext();
	const stopsMapData = useShapeEditorStopsMapData();
	const [addingAccessibleStopId, setAddingAccessibleStopId] = useState<null | string>(null);
	const [removingPathIndex, setRemovingPathIndex] = useState<null | number>(null);
	const [showStops, setShowStops] = useState(true);

	const path = shapeEditorContext.data.path as PatternsDetailPathItem[];

	const lineData = useMemo(() => {
		if (shapeEditorContext.flags.needsMigration) return patternDetailContext.geojson.pattern_line;
		const legs = shapeEditorContext.data.routeData?.legs ?? shapeEditorContext.data.shape?.legs;
		const routePreviewLegSegments = new Map(
			buildRoutePreviewModel(
				shapeEditorContext.data.path as PatternsDetailPathItem[],
				shapeEditorContext.data.anchors,
			).legSegments.map(segment => [
				`${segment.leg_from_index}:${segment.leg_to_index}`,
				segment,
			]),
		);

		if (legs?.length) {
			if (legs.every(leg => leg.encoded_polyline)) {
				return {
					features: legs.map(leg => ({
						encoded_polyline: leg.encoded_polyline ?? '',
						properties: {
							color: patternDetailContext.data.typologyData?.color,
							from_index: leg.from_index,
							id: `${patternDetailContext.data.id}:${leg.from_index}-${leg.to_index}`,
							stop_from_index: routePreviewLegSegments.get(`${leg.from_index}:${leg.to_index}`)?.stop_from_index,
							stop_to_index: routePreviewLegSegments.get(`${leg.from_index}:${leg.to_index}`)?.stop_to_index,
							to_index: leg.to_index,
						},
					})),
					type: 'EncodedPolylineCollection' as const,
				} satisfies MapOverlayPatternShapeLineData;
			}

			return {
				features: legs.map(leg => ({
					geometry: {
						coordinates: leg.geometry,
						type: 'LineString' as const,
					},
					properties: {
						color: patternDetailContext.data.typologyData?.color,
						from_index: leg.from_index,
						id: `${patternDetailContext.data.id}:${leg.from_index}-${leg.to_index}`,
						stop_from_index: routePreviewLegSegments.get(`${leg.from_index}:${leg.to_index}`)?.stop_from_index,
						stop_to_index: routePreviewLegSegments.get(`${leg.from_index}:${leg.to_index}`)?.stop_to_index,
						to_index: leg.to_index,
					},
					type: 'Feature' as const,
				})),
				type: 'FeatureCollection' as const,
			};
		}

		return patternDetailContext.geojson.pattern_line;
	}, [
		shapeEditorContext.flags.needsMigration,
		shapeEditorContext.data.shape?.legs,
		patternDetailContext.data.id,
		patternDetailContext.data.typologyData?.color,
		patternDetailContext.geojson.pattern_line,
		shapeEditorContext.data.anchors,
		shapeEditorContext.data.path,
		shapeEditorContext.data.routeData,
	]);

	const sequenceStopIds = useMemo(() => new Set(path.map(pathItem => String(pathItem.stop_id))), [path]);

	const accessibleStopsData = useMemo<FeatureCollection<Point, MapOverlayMultipleStopsDataProps>>(() => ({
		features: stopsMapData.data
			.filter(stop => !sequenceStopIds.has(String(stop._id)))
			.map(stop => ({
				geometry: {
					coordinates: [stop.longitude, stop.latitude],
					type: 'Point' as const,
				},
				properties: {
					id: String(stop._id),
					name: stop.name,
				},
				type: 'Feature' as const,
			})),
		type: 'FeatureCollection',
	}), [sequenceStopIds, stopsMapData.data]);

	const routeLineCoordinates = useMemo(() => buildShapeEditorRouteLineCoordinates(
		path,
		shapeEditorContext.data.routeData?.geometry,
		shapeEditorContext.data.shape?.legs,
	), [path, shapeEditorContext.data.routeData?.geometry, shapeEditorContext.data.shape?.legs]);

	const pathStopPositions = useMemo(() => path
		.filter((pathItem): pathItem is PatternsDetailPathItem & { stop: NonNullable<PatternsDetailPathItem['stop']> } => Boolean(pathItem.stop))
		.map(pathItem => ({ latitude: pathItem.stop.latitude, longitude: pathItem.stop.longitude })), [path]);

	const patternStopsData = useMemo(() => ({
		features: path.flatMap((pathItem, pathIndex) => {
			if (!pathItem.stop) return [];
			return [{
				geometry: {
					coordinates: [pathItem.stop.longitude, pathItem.stop.latitude] as [number, number],
					type: 'Point' as const,
				},
				properties: {
					id: String(pathItem.stop._id),
					name: pathItem.stop.name,
					path_index: pathIndex,
					sequence: 0,
				},
				type: 'Feature' as const,
			}];
		}).map((feature, sequenceIndex) => ({
			...feature,
			properties: {
				...feature.properties,
				sequence: sequenceIndex + 1,
			},
		})),
		type: 'FeatureCollection' as const,
	}), [path]);

	const stopsById = useMemo(() => {
		const entries = stopsMapData.data.map(stop => [String(stop._id), stop] as const);
		for (const pathItem of path) {
			if (!pathItem.stop) continue;
			const stopId = String(pathItem.stop._id);
			if (!entries.some(([id]) => id === stopId)) {
				entries.push([stopId, {
					_id: pathItem.stop._id,
					flags: pathItem.stop.flags ?? [],
					latitude: pathItem.stop.latitude,
					location: pathItem.stop.location,
					longitude: pathItem.stop.longitude,
					name: pathItem.stop.name,
				}]);
			}
		}
		return new Map(entries);
	}, [path, stopsMapData.data]);

	const stopsToolbarControl = (
		<Switch
			checked={showStops}
			label={t('patterns:shape.ShapeEditorContent.show_stops')}
			onChange={event => setShowStops(event.currentTarget.checked)}
		/>
	);

	//
	// B. Handle actions

	const handleAddAccessibleStop = useCallback(async (feature: Feature<Point, MapOverlayMultipleStopsDataProps>) => {
		const stopId = feature.properties.id;
		if (sequenceStopIds.has(stopId) || addingAccessibleStopId) return;

		const listStop = stopsMapData.data.find(stop => String(stop._id) === stopId);
		const latitude = listStop?.latitude ?? feature.geometry.coordinates[1];
		const longitude = listStop?.longitude ?? feature.geometry.coordinates[0];
		if (latitude === undefined || longitude === undefined) return;

		setAddingAccessibleStopId(stopId);
		const response = await fetchApiData<Stop>({ url: API_REGISTRY.offer.PATTERNS_STOPS_DETAIL(stopId) });
		setAddingAccessibleStopId(null);

		if (response.error || !response.data) {
			useToast.error({
				message: response.error ?? t('patterns:shape.ShapeEditorStopSelect.load_stop_error'),
				title: t('patterns:shape.ShapeEditorContent.add_stop_failed'),
			});
			return;
		}

		const guess = guessStopInsertIndex({
			candidate: { latitude, longitude },
			routeLine: routeLineCoordinates,
			stops: pathStopPositions,
		});
		const insertIndex = guess?.index ?? path.length;

		await shapeEditorContext.actions.addStop(response.data, insertIndex);

		const successTitle = t('patterns:shape.ShapeEditorContent.add_stop_success');
		const successMessage = guess && guess.distanceFromRouteMeters > OFF_ROUTE_WARNING_METERS
			? t('patterns:shape.ShapeEditorContent.add_stop_far_from_route', {
				distance: formatDistanceMeters(guess.distanceFromRouteMeters),
			})
			: successTitle;

		useToast.success({
			message: successMessage,
			title: successTitle,
		});
	}, [
		addingAccessibleStopId,
		path.length,
		pathStopPositions,
		routeLineCoordinates,
		sequenceStopIds,
		shapeEditorContext.actions,
		stopsMapData.data,
		t,
	]);

	const canEditStops = shapeEditorContext.flags.isEditableShape && path.length > 2;

	const handleRemoveSequenceStop = useCallback(async (pathIndex: number) => {
		setRemovingPathIndex(pathIndex);
		await shapeEditorContext.actions.removeStop(pathIndex);
		setRemovingPathIndex(null);
	}, [shapeEditorContext.actions]);

	const renderAccessibleStopPopup = useCallback((feature: Feature<Point, MapOverlayMultipleStopsDataProps>) => (
		<ShapeEditorMapStopPopup
			canEdit={shapeEditorContext.flags.isEditableShape}
			isLoading={addingAccessibleStopId === feature.properties.id}
			mode="add"
			onAdd={() => void handleAddAccessibleStop(feature)}
			stop={stopsById.get(feature.properties.id) ?? null}
		/>
	), [
		addingAccessibleStopId,
		handleAddAccessibleStop,
		shapeEditorContext.flags.isEditableShape,
		stopsById,
	]);

	const renderSequenceStopPopup = useCallback((feature: Feature<Point, MapOverlayPatternShapeStopsDataProps>) => {
		const pathIndex = feature.properties.path_index;
		if (pathIndex === undefined) return null;

		return (
			<ShapeEditorMapStopPopup
				canEdit={canEditStops}
				isLoading={removingPathIndex === pathIndex}
				mode="sequence"
				onRemove={() => void handleRemoveSequenceStop(pathIndex)}
				sequence={feature.properties.sequence}
				sequenceCount={patternStopsData.features.length}
				stop={stopsById.get(feature.properties.id) ?? null}
			/>
		);
	}, [
		canEditStops,
		handleRemoveSequenceStop,
		patternStopsData.features.length,
		removingPathIndex,
		stopsById,
	]);

	const handleAnchorDrop = async (anchor: {
		lat: number
		lon: number
		segment?: {
			from_index: number
			to_index: number
		}
	}) => {
		if (!anchor.segment) {
			useToast.error({
				message: t('patterns:shape.ShapeEditorContent.not_editable_shape'),
				title: t('patterns:shape.ShapeEditorContent.add_detour_failed'),
			});
			return;
		}

		const afterPathItem = shapeEditorContext.data.path[anchor.segment.from_index];
		const beforePathItem = shapeEditorContext.data.path[anchor.segment.to_index];

		if (!afterPathItem || !beforePathItem) {
			useToast.error({
				message: t('patterns:shape.ShapeEditorContent.missing_segment'),
				title: t('patterns:shape.ShapeEditorContent.detour_error'),
			});
			return;
		}

		await shapeEditorContext.actions.addShapeAnchor({
			after_path_item_id: afterPathItem._id,
			before_path_item_id: beforePathItem._id,
			lat: anchor.lat,
			lon: anchor.lon,
			type: 'via',
		});
	};

	const handleAnchorDragPreview = useCallback(async (
		anchor: { lat: number, lon: number, segment?: { from_index?: number, to_index?: number } },
		draggingAnchorId: null | string,
	) => {
		const { anchors, path } = shapeEditorContext.data;

		if (draggingAnchorId !== null) {
			// Moving an existing anchor — swap its position in the anchors array
			const nextAnchors = anchors.map(a =>
				a._id === draggingAnchorId ? { ...a, lat: anchor.lat, lon: anchor.lon } : a,
			);
			await shapeEditorContext.actions.previewRoute(path as PatternsDetailPathItem[], nextAnchors);
		} else if (anchor.segment?.from_index !== undefined && anchor.segment?.to_index !== undefined) {
			// Dropping a new anchor — build a temporary anchor for preview
			const afterPathItem = path[anchor.segment.from_index];
			const beforePathItem = path[anchor.segment.to_index];

			if (!afterPathItem || !beforePathItem) return;

			const tempAnchor = {
				_id: '__preview__',
				after_path_item_id: afterPathItem._id,
				before_path_item_id: beforePathItem._id,
				lat: anchor.lat,
				lon: anchor.lon,
				sequence: anchors.filter(a =>
					a.after_path_item_id === afterPathItem._id && a.before_path_item_id === beforePathItem._id,
				).length,
				type: 'via' as const,
			};

			await shapeEditorContext.actions.previewRoute(path as PatternsDetailPathItem[], [...anchors, tempAnchor]);
		}
	}, [shapeEditorContext.actions, shapeEditorContext.data]);

	//
	// C. Render components

	if (!shapeEditorContext.data.path.length) {
		return (
			<InitialStopSelector
				accessibleStopsData={accessibleStopsData}
				isLoading={shapeEditorContext.flags.isLoadingRoute}
				lineColor={patternDetailContext.data.typologyData?.color || undefined}
				lineData={patternDetailContext.geojson.pattern_line}
				onInitialize={(s1, s2) => void shapeEditorContext.actions.initializePath(s1, s2)}
				showStops={showStops}
				stopsToolbarControl={stopsToolbarControl}
			/>
		);
	}

	return (
		<div className={styles.container}>
			<Section width="30%">
				<StopsList />
			</Section>

			<div className={styles.mapColumn}>
				<div className={styles.mapWrapper}>
					<MapView id="shapeMapView" showSearch={false} showZoomControls={false} toolbarChildren={stopsToolbarControl}>
						<MapOverlayMultipleStops
							anchoredPopup
							data={accessibleStopsData}
							id="accessible-stops"
							includeInAutoZoom={false}
							interactionReserve={{ points: pathStopPositions, radiusPx: 28 }}
							renderPopup={renderAccessibleStopPopup}
							size="small"
							visible={showStops}
						/>
						<MapOverlayPatternShape
							anchorsData={shapeEditorContext.data.anchors}
							enableAnchorPreview={shapeEditorContext.flags.isEditableShape}
							id="pattern-shape"
							lineColor={patternDetailContext.data.typologyData?.color || undefined}
							lineData={lineData}
							onAnchorDragPreview={(event, draggingId) => void handleAnchorDragPreview(event, draggingId)}
							onAnchorDrop={handleAnchorDrop}
							onAnchorMove={(anchorId, event) => void shapeEditorContext.actions.moveShapeAnchor(anchorId, event.lat, event.lon)}
							onAnchorRemove={anchorId => void shapeEditorContext.actions.removeShapeAnchor(anchorId)}
							renderStopPopup={renderSequenceStopPopup}
							stopsData={patternStopsData}
						/>
					</MapView>
				</div>

				<div className={styles.footer}>
					<ShapeEditorFooter />
				</div>
			</div>
		</div>
	);
}
