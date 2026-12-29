'use client';

import { Surface } from '@tmlmobilidade/go-ui-components';
import { NoDataLabel } from '@tmlmobilidade/ui';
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
