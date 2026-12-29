'use client';

import { Surface } from '@tmlmobilidade/go-ui-components';
import { NoDataLabel } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

/* * */

export function HolidaysEmptyState() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	//
	// B. Render components

	return (
		<Surface align="center" justify="center" variant="transparent">
			<NoDataLabel text={t('default:holidays.empty')} />
		</Surface>
	);
}
