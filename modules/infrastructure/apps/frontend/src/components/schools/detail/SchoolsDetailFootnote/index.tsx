/* * */

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { Label, Section, UserTag } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

/* * */

export function SchoolsDetailFootnote() {
	//

	//
	// A. Setup variables

	const { data: schoolData } = useSchoolsDetailData();
	const { i18n, t } = useTranslation();

	//
	// B. Transform data

	const formattedDateString = useMemo(() => {
		if (!schoolData?.created_at) return t('schools:detail.SchoolsDetailFootnote.not_available');
		return Dates
			.fromUnixMilliseconds(schoolData.created_at)
			.toLocaleString('full', i18n.language === 'es' ? 'es-ES' : 'pt-PT');
	}, [i18n.language, schoolData?.created_at, t]);

	//
	// C. Render components

	return (
		<Section>
			<Label size="sm">
				{t('schools:detail.SchoolsDetailFootnote.created_by')} <UserTag userId={schoolData?.created_by} variant="inline" /> {t('schools:detail.SchoolsDetailFootnote.at')} {formattedDateString}
			</Label>
		</Section>
	);
}
