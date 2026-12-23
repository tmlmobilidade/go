'use client';

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { IconBrandGoogleMaps, IconPencil } from '@tabler/icons-react';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { IconButton, Label, Section, Surface, Text, useMePermissions } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { openSchoolsDetailUpdateCoordinatesModal } from '../SchoolsDetailUpdateCoordinates.modal';

/* * */

export function SchoolsDetailUpdateCoordinates() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { data } = useSchoolsDetailData();

	const { data: mePermissions } = useMePermissions();

	//
	// B. Setup flags

	const canUpdateCoordinates = PermissionCatalog.hasPermission(mePermissions ?? [], PermissionCatalog.all.schools.scope, PermissionCatalog.all.schools.actions.edit_coordinates);

	//
	// C. Transform data

	const coordinatesDisplay = useMemo(() => {
		if (typeof data?.latitude !== 'number' || typeof data?.longitude !== 'number') {
			return t('schools:detail.SchoolsDetailUpdateCoordinates.not_available');
		}
		return `${data.latitude.toFixed(6)}, ${data.longitude.toFixed(6)}`;
	}, [data?.latitude, data?.longitude, t]);

	const googleMapsHref = useMemo(() => {
		if (typeof data?.latitude !== 'number' || typeof data?.longitude !== 'number') return undefined;
		return `https://www.google.com/maps/search/?api=1&query=${data.latitude},${data.longitude}`;
	}, [data?.latitude, data?.longitude]);

	//
	// D. Render components

	return (
		<Surface variant="bordered" withBackground>
			<Section alignItems="center" flexDirection="row" justifyContent="space-between" padding="md">
				<Section gap="xs" padding="none">
					<Label size="sm" variant="muted" caps>{t('schools:detail.SchoolsDetailUpdateCoordinates.coordinates')}</Label>
					<Text size="base" weight="semibold">{coordinatesDisplay}</Text>
				</Section>
				<Section alignItems="flex-end" flexDirection="row" flexWrap="nowrap" padding="none" width="fit-content">
					<IconButton
						icon={<IconPencil size={18} stroke={1.5} />}
						isDisabled={!canUpdateCoordinates}
						onClick={openSchoolsDetailUpdateCoordinatesModal}
						tooltip={t('schools:detail.SchoolsDetailUpdateCoordinates.edit_link')}
						variant="subtle"
					/>
					<IconButton
						icon={<IconBrandGoogleMaps size={18} stroke={1.5} />}
						isDisabled={!googleMapsHref}
						onClick={() => window.open(googleMapsHref, '_blank')}
						tooltip={t('schools:detail.SchoolsDetailUpdateCoordinates.open_in_google_maps')}
						variant="subtle"
					/>
				</Section>
			</Section>
		</Surface>
	);
}
