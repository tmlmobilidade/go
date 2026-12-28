'use client';

import { useStopsDetailFormContext } from '@/components/stops/detail/StopsDetailForm.context';
import { useStopsDetailData } from '@/components/stops/detail/use-stops-detail-data';
import { IconBrandGoogleMaps, IconPencil } from '@tabler/icons-react';
import { locationSlotOsmIds } from '@tmlmobilidade/go-types-locations';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { Divider, IconButton, Label, Section, Surface, Text, useMePermissions, useStandardFormWatch } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { StopsDetailPosition } from '../../position/StopsDetailPosition';
import { openStopsDetailUpdateCoordinatesModal } from '../StopsDetailUpdateCoordinates.modal';

/* * */

export function StopsDetailUpdateCoordinates() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { data } = useStopsDetailData();

	const { data: mePermissions } = useMePermissions();

	const { capabilities, form } = useStopsDetailFormContext();

	const latitudeValue = useStandardFormWatch({ control: form.control, name: 'latitude' });
	const longitudeValue = useStandardFormWatch({ control: form.control, name: 'longitude' });

	//
	// B. Setup flags

	const canUpdateCoordinates = useMemo(() => {
		if (!data?.location) return false;
		const hasPermission = PermissionCatalog.hasPermissionResource({
			action: PermissionCatalog.all.stops.actions.edit_coordinates,
			permissions: mePermissions,
			resource_key: 'location_ids',
			scope: PermissionCatalog.all.stops.scope,
			value: locationSlotOsmIds(data.location),
		});
		return hasPermission && !capabilities.updateEnabled;
	}, [data?.location, mePermissions, capabilities.updateEnabled]);

	//
	// C. Transform data

	const coordinatesDisplay = useMemo(() => {
		if (typeof latitudeValue !== 'number' || typeof longitudeValue !== 'number') {
			return t('stops:detail.StopsDetailUpdateCoordinates.not_available');
		}
		return `${latitudeValue.toFixed(6)}, ${longitudeValue.toFixed(6)}`;
	}, [latitudeValue, longitudeValue, t]);

	const googleMapsHref = useMemo(() => {
		if (typeof latitudeValue !== 'number' || typeof longitudeValue !== 'number') return undefined;
		return `https://www.google.com/maps/search/?api=1&query=${latitudeValue},${longitudeValue}`;
	}, [latitudeValue, longitudeValue]);

	//
	// D. Render components

	return (
		<Surface variant="bordered" withBackground>
			<Section alignItems="center" flexDirection="row" justifyContent="space-between" padding="md">
				<Section alignItems="flex-start" flexDirection="row" gap="md" padding="none">
					{/* <div className={styles.iconWrapper} aria-hidden>
						<IconMapPin size={22} stroke={1.5} />
					</div> */}
					<Section gap="xs" padding="none">
						<Label size="sm" variant="muted" caps>{t('stops:detail.StopsDetailUpdateCoordinates.coordinates')}</Label>
						<Text size="base" weight="semibold">{coordinatesDisplay}</Text>
					</Section>
				</Section>
				<Section alignItems="flex-end" flexDirection="row" flexWrap="nowrap" padding="none" width="fit-content">
					<IconButton
						icon={<IconPencil size={18} stroke={1.5} />}
						isDisabled={!canUpdateCoordinates}
						onClick={openStopsDetailUpdateCoordinatesModal}
						tooltip={t('stops:detail.StopsDetailUpdateCoordinates.edit_link')}
						variant="subtle"
					/>
					<IconButton
						icon={<IconBrandGoogleMaps size={18} stroke={1.5} />}
						onClick={() => window.open(googleMapsHref, '_blank')}
						tooltip={t('stops:detail.StopsDetailUpdateCoordinates.open_in_google_maps')}
						variant="subtle"
					/>
				</Section>
			</Section>
			<Divider />
			<StopsDetailPosition />
		</Surface>
	);
}
