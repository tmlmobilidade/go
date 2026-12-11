'use client';

import { useStopsDetailData } from '@/components/stops/detail/use-stops-detail-data';
import { IconHelpCircle, IconPencil } from '@tabler/icons-react';
import { locationSlotOsmIds } from '@tmlmobilidade/go-types-locations';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { IconButton, Label, MapContextProvider, openModal, Section, Text, useMePermissions } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { StopsDetailPositionModal } from '../StopsDetailPositionModal';

/* * */

export function StopsDetailPosition() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { actions, scope } = PermissionCatalog.all.stops;

	//
	// B. Fetch data

	const { data: stop } = useStopsDetailData();
	const { data: permissions } = useMePermissions();

	if (!stop) return null;

	//
	// C. Transform data

	const position = stop.stop_position;

	//
	// D. Handle actions

	const handleOpen = () => openModal({
		children: <MapContextProvider><StopsDetailPositionModal stop={stop} /></MapContextProvider>,
		closeOnClickOutside: false,
		closeOnEscape: false,
		modalId: 'stops-detail-position',
		padding: 0,
		size: 'xl',
		withCloseButton: false,
	});

	//
	// E. Setup flags

	const canEdit = PermissionCatalog.hasPermissionResource({
		action: actions.edit_coordinates,
		permissions,
		resource_key: 'location_ids',
		scope,
		value: locationSlotOsmIds(stop.location),
	});

	//
	// F. Render components

	return (
		<Section alignItems="center" flexDirection="row" justifyContent="space-between" padding="md">
			<Section gap="xs" padding="none">
				<Label size="sm" variant="muted" caps>{t('stops:detail.StopsDetailPosition.title')}</Label>
				<Text size="base" weight="semibold">
					{position ? `${position.latitude.toFixed(6)}, ${position.longitude.toFixed(6)}` : t('stops:detail.StopsDetailPosition.uses_stop_coordinates')}
				</Text>
				{position && <Text size="sm">{t(position.source === 'osm' ? 'stops:detail.StopsDetailPosition.source_osm' : 'stops:detail.StopsDetailPosition.source_manual')}</Text>}
			</Section>
			<Section alignItems="flex-end" flexDirection="row" flexWrap="nowrap" padding="none" width="fit-content">
				{canEdit && <IconButton icon={<IconPencil size={18} stroke={1.5} />} onClick={handleOpen} tooltip={t('stops:detail.StopsDetailPosition.edit')} variant="subtle" />}
				<IconButton
					icon={<IconHelpCircle size={18} stroke={1.5} />}
					tooltip={t('stops:detail.StopsDetailPosition.help')}
					tooltipOptions={{ events: { focus: true, hover: true, touch: true }, multiline: true, w: 280 }}
					variant="subtle"
				/>
			</Section>
		</Section>
	);
}
