'use client';

import { Pane, Section, Select } from '@tmlmobilidade/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PlansPostersExtractHeader } from '../PlansPostersExtractHeader';
import { PlansPostersExtractV1 } from '../versions/operation-posters-v1/PlansPostersExtractV1';

/* * */

export function PlansPostersExtract() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const [selectedVersion, setSelectedVersion] = useState<string>('operation-rides-v1');

	//
	// B. Render components

	return (
		<Pane header={[<PlansPostersExtractHeader key="header" />]}>
			<Section>
				<Select
					label={t('default:rides.extract.PlansPostersExtract.fields.version.label')}
					onChange={setSelectedVersion}
					value={selectedVersion}
					data={[
						{ label: t('shared:extractions.versions.operation-rides-v1.title'), value: 'operation-rides-v1' },
						{ label: t('shared:extractions.versions.operation-rides-v2.title'), value: 'operation-rides-v2' },
					]}
				/>
			</Section>

			{selectedVersion === 'operation-rides-v1' && <PlansPostersExtractV1 />}
			{selectedVersion === 'operation-rides-v2' && <PlansPostersExtractV2 />}

		</Pane>
	);
}
