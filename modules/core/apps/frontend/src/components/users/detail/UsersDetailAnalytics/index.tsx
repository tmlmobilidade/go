'use client';

import { Section } from '@tmlmobilidade/go-ui-components';
import { Collapsible, StandardFormController, Switch } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { useUsersDetailFormContext } from '../UsersDetailForm.context';

/* * */

export function UsersDetailAnalytics() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { capabilities, form } = useUsersDetailFormContext();

	//
	// B. Render components

	return (
		<Collapsible description={t('default:users.detail.Analytics.description')} title={t('default:users.detail.Analytics.title')}>
			<Section>
				<StandardFormController
					control={form.control}
					name="analytics.session_replay_enabled"
					render={({ field, fieldState }) => (
						<Switch
							checked={field.value ?? false}
							description={t('default:users.detail.Analytics.fields.session_replay_enabled.description')}
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('default:users.detail.Analytics.fields.session_replay_enabled.label')}
							onChange={field.onChange}
						/>
					)}
				/>
			</Section>
		</Collapsible>
	);
}
