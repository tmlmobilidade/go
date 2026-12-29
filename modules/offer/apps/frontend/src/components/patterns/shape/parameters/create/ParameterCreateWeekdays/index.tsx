'use client';

import { WEEKDAYS } from '@tmlmobilidade/go-types-shared';
import { useTranslation } from 'react-i18next';

/* * */

import { useParameterCreateContext } from '@/components/patterns/shape/parameters/create/ParameterCreate.context';
import { SelectChipGroup, Text, WeekdaySelector } from '@tmlmobilidade/ui';
import { Section } from '@tmlmobilidade/go-ui-components';

/* * */

const WEEKDAY_PRESETS = {
	all: [WEEKDAYS.Mon, WEEKDAYS.Tue, WEEKDAYS.Wed, WEEKDAYS.Thu, WEEKDAYS.Fri, WEEKDAYS.Sat, WEEKDAYS.Sun],
	business: [WEEKDAYS.Mon, WEEKDAYS.Tue, WEEKDAYS.Wed, WEEKDAYS.Thu, WEEKDAYS.Fri],
	weekend: [WEEKDAYS.Sat, WEEKDAYS.Sun],
} as const;

type WeekdayPresetKey = keyof typeof WEEKDAY_PRESETS;

/* * */

function getSelectedPresetKey(currentWeekdays: number[] | undefined): null | WeekdayPresetKey {
	if (!currentWeekdays?.length) return null;

	const keys = Object.keys(WEEKDAY_PRESETS) as WeekdayPresetKey[];

	for (const key of keys) {
		const preset = WEEKDAY_PRESETS[key];
		const isExactMatch = preset.every(day => currentWeekdays.includes(day)) && currentWeekdays.length === preset.length;

		if (isExactMatch) return key;
	}

	return null;
}

/* * */

export function ParameterCreateWeekdays() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const createParameterContext = useParameterCreateContext();

	//
	// B. Handle actions

	if (createParameterContext.data.values.kind === 'default') return null;

	const currentWeekdays = createParameterContext.data.values.weekdays || [];
	const selectedPresetKey = getSelectedPresetKey(currentWeekdays);

	const applyPreset = (key: null | WeekdayPresetKey) => {
		if (!key) {
			createParameterContext.form.setValue('weekdays', [], { shouldDirty: true, shouldValidate: true });
			return;
		}

		createParameterContext.form.setValue('weekdays', [...WEEKDAY_PRESETS[key]], { shouldDirty: true, shouldValidate: true });
	};

	//
	// C. Render components

	return (
		<Section gap="md">

			<Section gap="xs" padding="none">
				<Text>{t('default:scheduling.copy.weekdays')}</Text>
			</Section>

			{/* Quick Select Tags */}
			<SelectChipGroup<WeekdayPresetKey>
				onChange={applyPreset}
				value={selectedPresetKey}
				options={[
					{ label: t('default:scheduling.copy.all'), value: 'all' },
					{ label: t('default:scheduling.copy.businessDays'), value: 'business' },
					{ label: t('default:scheduling.copy.weekend'), value: 'weekend' },
				]}
			/>

			<WeekdaySelector
				value={currentWeekdays}
				onChange={(selectedDays) => {
					createParameterContext.form.setValue('weekdays', selectedDays, { shouldDirty: true, shouldValidate: true });
				}}
			/>

		</Section>
	);
}
