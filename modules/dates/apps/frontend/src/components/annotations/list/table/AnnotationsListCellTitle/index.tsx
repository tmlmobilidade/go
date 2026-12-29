'use client';

import { Text } from '@tmlmobilidade/ui';
import { Tooltip } from '@tmlmobilidade/go-ui-components';

import styles from './styles.module.css';

/* * */

export function AnnotationsListCellTitle({ title }: { title: string }) {
	return (
		<Tooltip label={title} multiline withArrow>
			<Text className={styles.title} weight="semibold" truncate>{title}</Text>
		</Tooltip>
	);
}
