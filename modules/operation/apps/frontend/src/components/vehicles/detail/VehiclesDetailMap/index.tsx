'use client';

import { getBaseGeoJsonFeatureCollection, transformVehicleDataIntoGeoJsonFeature } from '@tmlmobilidade/geo';
import { Collapsible, Label, LoadingSection, MapOverlayVehicles, MapView, Section, UnixMillisecondsDisplay } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './styles.module.css';

import { useVehiclesDetailData } from '../use-vehicles-detail-data';
import { useVehiclesDetailPositionData } from '../use-vehicles-detail-position-data';

/* * */

export function VehiclesDetailMap() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('vehicles', { keyPrefix: 'detail.VehiclesDetailMap' });

	const { data: vehicleData } = useVehiclesDetailData();
	const { data: positionData, isLoading } = useVehiclesDetailPositionData();

	const vehiclePositionGeoJson = useMemo(() => {
		const collection = getBaseGeoJsonFeatureCollection<GeoJSON.Point, GeoJSON.GeoJsonProperties>();
		if (positionData) {
			collection.features.push(transformVehicleDataIntoGeoJsonFeature(positionData, vehicleData));
		}
		return collection;
	}, [positionData, vehicleData]);

	//
	// B. Render components

	return (
		<Collapsible title={t('title')} defaultOpen>
			{isLoading && <LoadingSection />}
			{!isLoading && !positionData && (
				<Section>
					<Label variant="muted">{t('no_position')}</Label>
				</Section>
			)}
			{positionData && (
				<Section gap="sm">
					<UnixMillisecondsDisplay value={positionData.created_at} showDate />
					<div className={styles.mapWrapper}>
						<MapView
							key={vehicleData?._id}
							id="VehiclesDetailMap"
							initialViewState={{ latitude: positionData.latitude, longitude: positionData.longitude, zoom: 15 }}
							toolbar={false}
						>
							<MapOverlayVehicles vehiclesData={vehiclePositionGeoJson} />
						</MapView>
					</div>
				</Section>
			)}
		</Collapsible>
	);
}
