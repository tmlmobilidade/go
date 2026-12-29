'use client';

import { Collapsible, StandardFormController, Switch } from '@tmlmobilidade/ui';
import { Section } from '@tmlmobilidade/go-ui-components';
import { useTranslation } from 'react-i18next';

import { useOrganizationsDetailFormContext } from '../OrganizationsDetailForm.context';

/* * */

export function OrganizationsDetailOpenData() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { capabilities, form } = useOrganizationsDetailFormContext();

	//
	// B. Render components

	return (
		<Collapsible
			description={t('default:organizations.detail.SectionOpenData.description')}
			title={t('default:organizations.detail.SectionOpenData.title')}
		>
			<Section>
				<StandardFormController
					control={form.control}
					name="open_data.enabled"
					render={({ field, fieldState }) => (
						<Switch
							checked={field.value ?? false}
							error={fieldState.error?.message}
							label={t('default:organizations.detail.SectionOpenData.fields.enabled.label')}
							onChange={field.onChange}
							readOnly={!capabilities.editEnabled}
						/>
					)}
				/>
			</Section>
		</Collapsible>
	);
}
