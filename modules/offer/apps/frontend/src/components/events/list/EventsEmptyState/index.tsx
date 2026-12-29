'use client';

import { Surface } from '@tmlmobilidade/go-ui-components';
import { NoDataLabel } from '@tmlmobilidade/ui';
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
