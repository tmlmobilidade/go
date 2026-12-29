'use client';

import { NoDataLabel } from '@tmlmobilidade/ui';
import { Surface } from '@tmlmobilidade/go-ui-components';
import { useTranslation } from 'react-i18next';

/* * */

export function TypologiesListPlaceholder() {
	const { t } = useTranslation();

	return (
		<Surface align="center" justify="center" variant="transparent">
			<NoDataLabel text={t('default:typologies.list.select')} />
		</Surface>
	);
}
