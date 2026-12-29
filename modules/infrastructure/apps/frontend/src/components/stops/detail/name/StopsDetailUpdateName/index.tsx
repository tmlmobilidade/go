'use client';

import { useStopsDetailFormContext } from '@/components/stops/detail/StopsDetailForm.context'; import { useStopsDetailData } from '@/components/stops/detail/use-stops-detail-data'; import { IconPencil } from '@tabler/icons-react'; import { locationSlotOsmIds } from '@tmlmobilidade/go-types-locations'; import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions'; import { Divider, IconButton, Text, useMePermissions, useStandardFormWatch } from '@tmlmobilidade/ui';
import { Label, Section, Surface } from '@tmlmobilidade/go-ui-components';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { openStopsDetailUpdateNameModal } from '../StopsDetailUpdateName.modal';

/* * */

export function StopsDetailUpdateName() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { data } = useStopsDetailData();

	const { data: mePermissions } = useMePermissions();

	const { capabilities, form } = useStopsDetailFormContext();

	const nameValue = useStandardFormWatch({ control: form.control, name: 'name' });
	const shortNameValue = useStandardFormWatch({ control: form.control, name: 'short_name' });
	const ttsNameValue = useStandardFormWatch({ control: form.control, name: 'tts_name' });

	//
	// B. Setup flags

	const canUpdateName = useMemo(() => {
		if (!data?.location) return false;
		const hasPermission = PermissionCatalog.hasPermissionResource({
			action: PermissionCatalog.all.stops.actions.edit_name,
			permissions: mePermissions,
			resource_key: 'location_ids',
			scope: PermissionCatalog.all.stops.scope,
			value: locationSlotOsmIds(data.location),
		});
		return hasPermission && !capabilities.updateEnabled;
	}, [data?.location, mePermissions, capabilities.updateEnabled]);

	//
	// C. Render components

	return (
		<Section gap="md" padding="none">
			<Surface variant="bordered" withBackground>
				<Section alignItems="flex-start" flexDirection="row" gap="md" justifyContent="space-between" padding="md">
					<Section alignItems="flex-start" flexDirection="row" gap="md" padding="none">
						{/* <div className={styles.iconWrapper} aria-hidden>
							<IconBus size={22} stroke={1.5} />
						</div> */}
						<Section gap="sm" padding="none">
							{/* Name */}
							<Section gap="xs" padding="none">
								<Label size="sm" variant="muted" caps>{t('stops:detail.StopsDetailUpdateName.fields.name.label')}</Label>
								<Text size="base" weight="semibold">{nameValue || t('stops:detail.StopsDetailUpdateName.not_available')}</Text>
							</Section>
							<Divider />

							{/* Short Name */}
							<Section gap="xs" padding="none">
								<Label size="sm" variant="muted" caps>{t('stops:detail.StopsDetailUpdateName.fields.short_name.label')}</Label>
								<Text size="base" weight="semibold">{shortNameValue || t('stops:detail.StopsDetailUpdateName.not_available')}</Text>
							</Section>
							<Divider />

							{/* TTS Name */}
							<Section gap="xs" padding="none">
								<Label size="sm" variant="muted" caps>{t('stops:detail.StopsDetailUpdateName.fields.tts_name.label')}</Label>
								<Text size="base" weight="semibold">{ttsNameValue || t('stops:detail.StopsDetailUpdateName.not_available')}</Text>
							</Section>
						</Section>
					</Section>
					<IconButton
						icon={<IconPencil size={18} stroke={1.5} />}
						isDisabled={!canUpdateName}
						onClick={openStopsDetailUpdateNameModal}
						variant="subtle"
					/>
				</Section>
			</Surface>
		</Section>
	);
}
