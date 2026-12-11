'use client';

import { buildRoutePreviewModel, buildRoutePreviewRecalculationPlan, composeRoutePreviewResponse, mergeRoutePreviewRange, type RoutePreviewPoint, type RoutePreviewResponse } from '@/utils/route-preview';
import { applyRouteToPath, type ShapeEditorDraft } from '@/utils/shape-editor-draft';
import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type PatternsDetail, type PatternsDetailPathItem, PatternsResolveZonesResponseSchema, RoutePreviewResponseSchema, ShapesRoutePreviewRequestSchema } from '@tmlmobilidade/go-offer-pckg-types';
import { populateEmptyPathZones, withSimplifiedPatternShape } from '@tmlmobilidade/go-offer-pckg-utils';
import { type ShapeAnchor } from '@tmlmobilidade/go-types-offer';
import { fetchApiData, useToast } from '@tmlmobilidade/ui';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

/* * */

interface UseShapeRoutePreviewOptions {
	draft: ShapeEditorDraft
	editEnabled: boolean
	onApply: (path: PatternsDetailPathItem[], shape: NonNullable<ShapeEditorDraft['shape']>) => void
	patternId: string
}

interface UseShapeRoutePreviewReturnType {
	cancelPending: () => void
	dispose: () => void
	isLoading: boolean
	preview: (path: PatternsDetailPathItem[], anchors: ShapeAnchor[]) => Promise<void>
	recompute: (path: PatternsDetailPathItem[], anchors: ShapeAnchor[], forceFull?: boolean) => Promise<void>
	routeData: null | RoutePreviewResponse
}

async function requestRoutePreview(patternId: string, points: RoutePreviewPoint[], signal: AbortSignal, emptyResponseMessage: string): Promise<RoutePreviewResponse> {
	const response = await fetchApiData<RoutePreviewResponse>({
		body: ShapesRoutePreviewRequestSchema.parse({
			costing: 'bus',
			costing_options: { bus: { use_ferry: 0 } },
			pattern_id: patternId,
			points,
		}),
		method: 'POST',
		options: { signal },
		url: API_REGISTRY.offer.SHAPES_ROUTE_PREVIEW,
	});
	if (response.error || !response.data) throw new Error(response.error || emptyResponseMessage);
	return RoutePreviewResponseSchema.parse(response.data);
}

async function refreshPatternStops(patternId: string, path: PatternsDetailPathItem[], signal: AbortSignal, errorMessage: string) {
	const response = await fetchApiData<PatternsDetail>({
		options: { signal },
		url: API_REGISTRY.offer.PATTERNS_DETAIL(patternId),
	});
	if (response.error || !response.data) throw new Error(response.error || errorMessage);

	const stopsById = new Map(response.data.path.map(item => [item.stop_id, item.stop]));
	return path.map(item => ({
		...item,
		stop: stopsById.get(item.stop_id) ?? item.stop,
	}));
}

async function resolvePathZones(patternId: string, path: PatternsDetailPathItem[], signal: AbortSignal, errorMessage: string) {
	const stopIds = [...new Set(path.filter(item => !item.zones?.length).map(item => item.stop_id))];
	if (!stopIds.length) return path;
	const response = await fetchApiData<Record<string, string[]>>({
		body: { stop_ids: stopIds },
		method: 'POST',
		options: { signal },
		url: API_REGISTRY.offer.PATTERNS_DETAIL_RESOLVE_ZONES(patternId),
	});
	if (response.error || !response.data) throw new Error(response.error || errorMessage);
	return populateEmptyPathZones(path, PatternsResolveZonesResponseSchema.parse(response.data));
}

/** Owns cancellable routing work. Only the latest request may update the local draft. */
export function useShapeRoutePreview(options: UseShapeRoutePreviewOptions): UseShapeRoutePreviewReturnType {
	//

	//
	// A. Setup the request lifecycle

	const { t } = useTranslation();
	const latest = useRef(options);
	latest.current = options;
	const mounted = useRef(true);
	const closed = useRef(false);
	const revision = useRef(0);
	const calculation = useRef<AbortController | null>(null);
	const previewRequest = useRef<AbortController | null>(null);
	const routingPointsByShape = useRef(new WeakMap<NonNullable<ShapeEditorDraft['shape']>, RoutePreviewPoint[]>());
	const [isLoading, setIsLoading] = useState(false);
	const [routeData, setRouteData] = useState<null | RoutePreviewResponse>(null);

	const cancelPending = useCallback(() => {
		revision.current++;
		calculation.current?.abort();
		previewRequest.current?.abort();
		calculation.current = null;
		previewRequest.current = null;
		if (mounted.current) {
			setIsLoading(false);
			setRouteData(null);
		}
	}, []);

	const dispose = useCallback(() => {
		closed.current = true;
		cancelPending();
	}, [cancelPending]);

	useEffect(() => {
		mounted.current = true;
		return () => {
			mounted.current = false;
			cancelPending();
		};
	}, [cancelPending]);

	//
	// B. Calculate a complete result before publishing any draft changes

	const calculate = useCallback(async (path: PatternsDetailPathItem[], anchors: ShapeAnchor[], signal: AbortSignal, forceFull = false) => {
		if (path.length < 2 || path.some(item => !item.stop)) {
			throw new Error(t('default:patterns.shapeEditor.missingStops'));
		}
		const current = latest.current;
		// Only reuse legs whose inputs were calculated in this editor session.
		const previousShape = current.draft.shape;
		const previousPoints = previousShape ? routingPointsByShape.current.get(previousShape) ?? [] : [];
		const points = buildRoutePreviewModel(path, anchors).points;
		const plan = buildRoutePreviewRecalculationPlan(previousPoints, points, forceFull ? [] : previousShape?.legs ?? []);
		const results = await Promise.all(plan.ranges.map(async range => ({
			range,
			response: await requestRoutePreview(current.patternId, points.slice(range.from_index, range.to_index + 1), signal, t('patterns:shape.useShapeRoutePreview.empty_response')),
		})));
		for (const { range, response } of results) mergeRoutePreviewRange(plan.legs, range, response.legs);
		return { points, response: composeRoutePreviewResponse(plan.legs) };
	}, [t]);

	const recompute = useCallback(async (path: PatternsDetailPathItem[], anchors: ShapeAnchor[], forceFull = false) => {
		if (!mounted.current || closed.current || !latest.current.editEnabled) return;
		cancelPending();
		const controller = new AbortController();
		calculation.current = controller;
		const currentRevision = revision.current;
		setIsLoading(true);
		try {
			const patternId = latest.current.patternId;
			const errorMessage = t('default:patterns.shapeEditor.unknownError');
			const routePath = forceFull ? await refreshPatternStops(patternId, path, controller.signal, errorMessage) : path;
			const [{ points, response }, populatedPath] = await Promise.all([
				calculate(routePath, anchors, controller.signal, forceFull),
				resolvePathZones(patternId, routePath, controller.signal, errorMessage),
			]);
			if (controller.signal.aborted || !mounted.current || closed.current || !latest.current.editEnabled || currentRevision !== revision.current) return;
			const shape = withSimplifiedPatternShape({
				...latest.current.draft.shape,
				anchors,
				encoded_polyline: response.encoded_polyline,
				extension: Math.round(response.distance),
				geojson: response.geojson,
				legs: response.legs,
			});
			routingPointsByShape.current.set(shape, points);
			latest.current.onApply(applyRouteToPath(populatedPath, response, points), shape);
			setRouteData(response);
		} catch (error) {
			const reportError = !controller.signal.aborted && mounted.current && !closed.current && currentRevision === revision.current;
			controller.abort();
			if (reportError) {
				useToast.error({ message: error instanceof Error ? error.message : t('default:patterns.shapeEditor.unknownError'), title: t('default:patterns.shapeEditor.routeErrorTitle') });
			}
		} finally {
			if (calculation.current === controller) {
				calculation.current = null;
				if (mounted.current) setIsLoading(false);
			}
		}
	}, [calculate, cancelPending, t]);

	const preview = useCallback(async (path: PatternsDetailPathItem[], anchors: ShapeAnchor[]) => {
		if (!mounted.current || closed.current || !latest.current.editEnabled || calculation.current) return;
		previewRequest.current?.abort();
		const controller = new AbortController();
		previewRequest.current = controller;
		const currentRevision = revision.current;
		try {
			const { response } = await calculate(path, anchors, controller.signal);
			if (!controller.signal.aborted && mounted.current && !closed.current && latest.current.editEnabled && previewRequest.current === controller && currentRevision === revision.current) {
				setRouteData(response);
			}
		} catch {
			// Drag previews are temporary; failure leaves the saved draft unchanged.
			controller.abort();
		} finally {
			if (previewRequest.current === controller) previewRequest.current = null;
		}
	}, [calculate]);

	//
	// C. Return request state

	return useMemo(() => ({
		cancelPending,
		dispose,
		isLoading,
		preview,
		recompute,
		routeData,
	}), [cancelPending, dispose, isLoading, preview, recompute, routeData]);
}
