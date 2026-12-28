'use client';

import { useStopsDetailData } from '@/components/stops/detail/use-stops-detail-data';
import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type StopsUpdatePositionRequest, StopsUpdatePositionRequestSchema } from '@tmlmobilidade/go-infrastructure-pckg-types';
import { type Stop } from '@tmlmobilidade/go-types-infrastructure';
import { Button, CloseButton, closeModal, CoordinatesInput, fetchApiData, Label, MapOverlayMultipleStops, type MapOverlayMultipleStopsDataProps, MapOverlayPins, type MapOverlayPinsPointDataProps, MapView, Pane, Section, Spacer, Toolbar, useHandleAction, useStandardForm, useStandardFormWatch } from '@tmlmobilidade/ui';
import { type FeatureCollection, type Point } from 'geojson';
import { type ComponentProps, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

/* * */

type MapClick = NonNullable<ComponentProps<typeof MapView>['onClick']>;

/* * */

export function StopsDetailPositionModal({ stop }: { stop: Stop }) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	//
	// B. Fetch data

	const { mutate } = useStopsDetailData();

	//
	// C. Setup form

	const [initial] = useState<StopsUpdatePositionRequest>(() => StopsUpdatePositionRequestSchema.parse({ stop_position: stop.stop_position ?? null }));
	const { form, isDirty, unblock } = useStandardForm<StopsUpdatePositionRequest, typeof StopsUpdatePositionRequestSchema>({ apiData: initial, schema: StopsUpdatePositionRequestSchema });
	const position = useStandardFormWatch({ control: form.control, name: 'stop_position' });
	const [hasInvalidCoordinates, setHasInvalidCoordinates] = useState(false);

	//
	// D. Transform data

	const passengerPin = useMemo<FeatureCollection<Point, MapOverlayMultipleStopsDataProps>>(() => ({
		features: [{
			geometry: { coordinates: [stop.longitude, stop.latitude], type: 'Point' },
			properties: { id: stop._id, name: stop.name },
			type: 'Feature',
		}],
		type: 'FeatureCollection',
	}), [stop]);

	const positionPin = useMemo<FeatureCollection<Point, MapOverlayPinsPointDataProps>>(() => ({
		features: position ? [{
			geometry: { coordinates: [position.longitude, position.latitude], type: 'Point' },
			properties: { id: stop._id },
			type: 'Feature',
		}] : [],
		type: 'FeatureCollection',
	}), [position, stop._id]);

	//
	// E. Handle actions

	const { action: save, isLoading } = useHandleAction({
		fetchFn: async () => await fetchApiData<Stop>({ body: form.getValues(), method: 'PUT', url: API_REGISTRY.infrastructure.STOPS_UPDATE_POSITION(stop._id) }),
		onSuccess: (response) => {
			void mutate(response);
			unblock();
			closeModal('stops-detail-position');
		},
	});

	const handleCoordinatesChange = (coordinates?: [number | undefined, number | undefined]) => {
		if (isLoading) return;
		const result = StopsUpdatePositionRequestSchema.safeParse({
			stop_position: { latitude: coordinates?.[0], longitude: coordinates?.[1] },
		});
		setHasInvalidCoordinates(!result.success);
		if (result.success) form.setValue('stop_position', result.data.stop_position, { shouldDirty: true, shouldValidate: true });
	};

	const handleMapClick: MapClick = (event) => {
		handleCoordinatesChange([event.lngLat.lat, event.lngLat.lng]);
	};

	const handleClear = () => {
		setHasInvalidCoordinates(false);
		form.setValue('stop_position', null, { shouldDirty: true, shouldValidate: true });
	};

	const handleClose = () => {
		unblock();
		closeModal('stops-detail-position');
	};

	//
	// F. Render components

	return (
		<Pane
			header={[
				<Toolbar key="header">
					<CloseButton onClick={handleClose} type="close" />
					<Label size="lg" singleLine>{t('stops:detail.StopsDetailPositionModal.title')}</Label>
					<Spacer />
					<Button disabled={!isDirty || hasInvalidCoordinates} label={t('stops:detail.StopsDetailPositionModal.save')} loading={isLoading} onClick={() => void save()} />
				</Toolbar>,
			]}
		>
			<MapView cursor="crosshair" height={400} id="stop-position-map" onClick={handleMapClick} toolbar={false}>
				<MapOverlayMultipleStops data={passengerPin} id="passenger-pin" visible />
				<MapOverlayPins id="stop-position" pinsData={positionPin} visible />
			</MapView>
			<Section gap="sm">
				<CoordinatesInput
					description={t('stops:detail.StopsDetailPositionModal.instructions')}
					disabled={isLoading}
					label={`${t('stops:detail.StopsDetailUpdateCoordinatesModal.fields.latitude.label')} / ${t('stops:detail.StopsDetailUpdateCoordinatesModal.fields.longitude.label')}`}
					onDraftChange={handleCoordinatesChange}
					value={[position?.latitude, position?.longitude]}
				/>
				<Section alignItems="flex-start" padding="none">
					<Button disabled={(!position && !hasInvalidCoordinates) || isLoading} label={t('stops:detail.StopsDetailPositionModal.clear')} onClick={handleClear} variant="secondary" />
				</Section>
			</Section>
		</Pane>
	);
}
