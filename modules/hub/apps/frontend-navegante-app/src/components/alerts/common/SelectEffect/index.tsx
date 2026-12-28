'use client';

/* * */

import { AlertEffectIcon } from '@/components/alerts/common/AlertEffectIcon';
import { IconBolt } from '@tabler/icons-react';
import { GtfsRtEffect, GtfsRtEffectValues } from '@tmlmobilidade/go-types-gtfs-rt';
import { Select, type SelectProps } from '@tmlmobilidade/go-ui-components';
import { Flex, Group } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './styles.module.css';

/* * */

type SelectAlertEffectProps = SelectProps;

export function SelectEffect({ onChange, value, ...props }: SelectAlertEffectProps) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const effectOptions = useMemo(
		() => GtfsRtEffectValues.map(effect => ({
			label: effect,
			value: effect,
		})),
		[],
	);

	//
	// B. Render components

	const renderSelectOption: SelectProps['renderOption'] = ({ option }) => {
		return (
			<Group gap={2}>
				<Flex direction="column">
					<AlertEffectIcon className={styles.icon} effect={option.value as GtfsRtEffect} withText />
				</Flex>
			</Group>
		);
	};

	return (
		<Select
			data={effectOptions}
			onChange={onChange}
			placeholder={t('default:alerts.SelectEffect.placeholder')}
			renderOption={renderSelectOption}
			value={value}
			w="100%"
			{...props}
			leftSection={
				value ? <AlertEffectIcon effect={value as GtfsRtEffect} /> : <IconBolt size={20} />
			}
			clearable
		/>
	);
}
