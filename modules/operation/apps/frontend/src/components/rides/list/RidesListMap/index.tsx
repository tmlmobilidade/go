'use client';

import { IconBus } from '@tabler/icons-react';
import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { Checkbox, keepUrlParams, Label, MapView } from '@tmlmobilidade/ui';
import { type MapLayerMouseEvent } from '@vis.gl/react-maplibre';
import { type GeoJSONSource } from 'maplibre-gl';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './styles.module.css';

import {
	buildRidesMapFeatures,
	buildRidesMapSchedule,
	CLUSTERS_LAYER,
	type RidesMapRecord,
	SHAPES_LAYER,
	STOPS_LAYER,
	VEHICLE_ICONS_LAYER,
	VEHICLES_LAYER,
} from '../../../../utils/build-rides-map-features';
import { useRidesDetailCurrentView } from '../../detail/shared/use-rides-detail-current-view';
import { RidesListMapLayers } from '../RidesListMapLayers';
import { RidesListMapPopup, type RidesMapSelection } from '../RidesListMapPopup';
import { useRidesListMapData } from '../use-rides-list-map-data';

/* * */

const vehicleLayers = [VEHICLES_LAYER, VEHICLE_ICONS_LAYER];
const interactiveLayers = [CLUSTERS_LAYER, ...vehicleLayers, STOPS_LAYER, SHAPES_LAYER];

/* * */

export function RidesListMap() {
	//

	//
	// A. Setup variables

	const router = useRouter();
	const { availableViews, setCurrentView } = useRidesDetailCurrentView();
	const { t } = useTranslation('default', { keyPrefix: 'list.RidesListMap' });
	const { error, isLoading, isPreviousData, positions, rides, scheduledRides, selection, timestamp } = useRidesListMapData();

	const [showVehicles, setShowVehicles] = useState(true);
	const [showSchedules, setShowSchedules] = useState(true);
	const [popup, setPopup] = useState<null | RidesMapSelection>(null);

	//
	// B. Keep planned geometry stable while the latest vehicle positions change.

	const schedule = useMemo(() => buildRidesMapSchedule(scheduledRides), [scheduledRides]);
	const data = useMemo(() => buildRidesMapFeatures(schedule, positions, rides, timestamp), [schedule, positions, rides, timestamp]);
	const hasError = error || data.invalidShape;

	// Each loaded ride has an entry, even when it has no recent vehicle position.
	const loaded = positions.size;
	const showLoading = isLoading && (isPreviousData || !rides.length);

	//
	// C. Prefer vehicles over the stops and routes underneath them.

	const handleClick = async (event: MapLayerMouseEvent) => {
		if (event.originalEvent.target instanceof Element && event.originalEvent.target.closest('.maplibregl-popup')) return;

		const hits = event.features ?? [];
		const vehicle = hits.find(hit => vehicleLayers.includes(hit.layer.id));
		if (vehicle?.properties.rideId) {
			// Ride detail remembers its last tab. Vehicle history lives in Analysis.
			if (availableViews.includes('analysis')) setCurrentView('analysis');
			router.push(keepUrlParams(PAGE_REGISTRY.operation.RIDES_DETAIL(vehicle.properties.rideId)));
			return;
		}

		const cluster = hits.find(hit => hit.layer.id === CLUSTERS_LAYER);
		if (cluster?.geometry.type === 'Point') {
			setPopup(null);
			const map = event.target;
			const source = map.getSource<GeoJSONSource>(VEHICLES_LAYER);
			if (!source) return;

			const [lon, lat] = cluster.geometry.coordinates;
			// A refresh can replace a cluster between the click and the worker response.
			const zoom = await source.getClusterExpansionZoom(cluster.properties.cluster_id).catch(() => map.getZoom() + 1);
			if (map.getSource(VEHICLES_LAYER) === source) map.easeTo({ center: [lon, lat], duration: 400, zoom });
			return;
		}

		// Prefer stop times when a stop and its route overlap. MapLibre can
		// return the same feature twice where two map tiles meet.
		const layer = hits.some(hit => hit.layer.id === STOPS_LAYER) ? STOPS_LAYER : SHAPES_LAYER;
		const records = new Set<RidesMapRecord>();
		for (const hit of hits) {
			if (hit.layer.id !== layer) continue;
			schedule.records[layer][Number(hit.id)]?.forEach(record => records.add(record));
		}

		if (!records.size) return setPopup(null);
		setPopup({ latitude: event.lngLat.lat, longitude: event.lngLat.lng, records: [...records], selection });
	};

	//
	// D. Render components

	return (
		<div className={styles.container}>
			<div className={styles.controls}>
				<Checkbox
					checked={showVehicles}
					label={<span className={styles.vehicles}><IconBus aria-hidden="true" size={17} />{t('vehicles', { count: data.vehicles.features.length })}</span>}
					onChange={() => {
						setPopup(null);
						setShowVehicles(value => !value);
					}}
				/>
				<Checkbox
					checked={showSchedules}
					label={<span className={styles.schedules}>{t('schedules', { count: data.scheduleCount })}</span>}
					onChange={() => {
						setPopup(null);
						setShowSchedules(value => !value);
					}}
				/>
				<div aria-live="polite" className={styles.progress}>
					<Label variant="muted">{showLoading ? t('loading') : t('loaded', { loaded, total: rides.length })}</Label>
				</div>
				{hasError && <Label variant="danger">{t(isPreviousData ? 'refresh_error' : 'error')}</Label>}
				{!isLoading && !hasError && !data.bounds && <Label variant="muted">{t('empty')}</Label>}
			</div>
			<MapView
				id="RidesListMap"
				interactiveLayerIds={interactiveLayers}
				layers={{ fullscreen: true, navigation: true }}
				onClick={handleClick}
				showSearchPin={false}
				toolbar={false}
			>
				<RidesListMapLayers
					data={data}
					selection={`${selection}:${loaded}`}
					showSchedules={showSchedules}
					showVehicles={showVehicles}
				/>
				{popup?.selection === selection && <RidesListMapPopup onClose={() => setPopup(null)} value={popup} />}
			</MapView>
		</div>
	);
}
