'use client';

import { NoDataLabel } from '@tmlmobilidade/ui';
import { Surface } from '@tmlmobilidade/go-ui-components';
import { useTranslation } from 'react-i18next';

/* * */

export function EventsEmptyState() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	//
	// B. Render components

	return (
		<Surface align="center" justify="center" variant="transparent">
			<NoDataLabel text={t('default:events.empty')} />
		</Surface>
	);
}
