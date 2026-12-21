'use client';

import { type SimplifiedVehicleEvent } from '@tmlmobilidade/go-types-vehicle-events';
import { Collapsible, Label, LoadingSection, MapView, Section, Tag, UnixMillisecondsDisplay, useMapViewContext } from '@tmlmobilidade/ui';
import { Layer, Marker, Source } from '@vis.gl/react-maplibre';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './styles.module.css';

import { vehicleIconLayout, vehicleIcons } from '../../../../lib/vehicle-map-icons';
import { useVehiclesDetailPositionData } from '../use-vehicles-detail-position-data';
import { useVehiclesDetailVehicleId } from '../use-vehicles-detail-vehicle-id';

/* * */

function VehiclePosition({ position }: { position: SimplifiedVehicleEvent }) {
	//

	const { ref } = useMapViewContext();
	const { agency_id, bearing, latitude, longitude } = position;
	const icon = vehicleIcons.get(agency_id);

	// Follow new GPS fixes without resetting the user's zoom.
	useEffect(() => {
		ref.map.current?.easeTo({ center: [longitude, latitude], duration: 500 });
	}, [latitude, longitude, ref.map]);

	if (!icon) return <Marker latitude={latitude} longitude={longitude} />;

	const feature: GeoJSON.Feature<GeoJSON.Point> = {
		geometry: { coordinates: [longitude, latitude], type: 'Point' },
		properties: { bearing, icon },
		type: 'Feature',
	};

	return (
		<Source data={feature} id="vehicle-position" type="geojson">
			<Layer id="vehicle-icon" layout={vehicleIconLayout} type="symbol" />
		</Source>
	);
}

/* * */

export function VehiclesDetailMap() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('vehicles', { keyPrefix: 'detail.VehiclesDetailMap' });

	const { vehicleId } = useVehiclesDetailVehicleId();
	const { data: positionData, error, isLoading, isStale } = useVehiclesDetailPositionData();

	//
	// B. Render components

	return (
		<Collapsible title={t('title')} defaultOpen>
			{isLoading && <LoadingSection />}
			{!isLoading && !positionData && (
				<Section>
					<Label variant="muted">{error ? t('load_error') : t('no_position')}</Label>
				</Section>
			)}
			{positionData && (
				<Section gap="sm">
					<Section alignItems="center" flexDirection="row" gap="sm" padding="none">
						<UnixMillisecondsDisplay value={positionData.created_at} showDate showSeconds />
						{isStale && <Tag label={t('stale_position')} variant="warning" />}
					</Section>
					<div className={styles.mapWrapper}>
						<MapView
							key={vehicleId}
							defaultScrollZoom={false}
							id="VehiclesDetailMap"
							initialViewState={{ latitude: positionData.latitude, longitude: positionData.longitude, zoom: 15 }}
							showSearchPin={false}
							toolbar={false}
						>
							<VehiclePosition position={positionData} />
						</MapView>
					</div>
				</Section>
			)}
		</Collapsible>
	);
}
