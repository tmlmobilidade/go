'use client';

import { NoDataLabel } from '@tmlmobilidade/ui';
import { Surface } from '@tmlmobilidade/go-ui-components';
import { useTranslation } from 'react-i18next';

/* * */

export default function Page() {
	//

	const { t } = useTranslation();

	return (
		<Surface align="center" justify="center" variant="transparent">
			<NoDataLabel text={t('default:agencies.NoDataLabel.text')} />
		</Surface>
	);
}
