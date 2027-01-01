'use client';

import { Section, Select } from '@tmlmobilidade/go-ui-components';
import { Pane } from '@tmlmobilidade/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PostersExtractHeader } from '../PostersExtractHeader';
import { PostersExtractV1 } from '../versions/operation-posters-v1/PostersExtractV1';

/* * */

export function PostersExtract() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const [selectedVersion, setSelectedVersion] = useState<null | string | undefined>('operation-posters-v1');

	//
	// B. Render components

	return (
		<Pane header={[<PostersExtractHeader key="header" />]}>
			<Section>
				<Select
					label={t('plans:extract.PostersExtract.fields.version.label')}
					onChange={setSelectedVersion}
					value={selectedVersion}
					data={[
						{ label: t('shared:extractions.versions.operation-posters-v1.title'), value: 'operation-posters-v1' },
					]}
				/>
			</Section>

			{selectedVersion === 'operation-posters-v1' && <PostersExtractV1 />}

		</Pane>
	);
}
