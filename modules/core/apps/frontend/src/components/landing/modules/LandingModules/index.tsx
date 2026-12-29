'use client';

import { Button } from '@tmlmobilidade/ui';
import { IdTag, Section } from '@tmlmobilidade/go-ui-components';
import { useTranslation } from 'react-i18next';

import styles from './styles.module.css';

import { LandingSection } from '../../shared/LandingContainer';
import { LandingInfoBlock } from '../../shared/LandingInfoBlock';
import { LandingModuleBlock } from '../LandingModuleBlock';

/* * */

export function LandingModules() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	//
	// B. Render components

	return (
		<LandingSection>

			<div className={styles.intro}>
				<Section className={styles.introSection} gap="lg">
					<LandingInfoBlock
						description={t('landing:LandingModules.intro.description')}
						title={t('landing:LandingModules.intro.title')}
					/>
				</Section>
			</div>

			<div className={styles.timeline}>

				<LandingModuleBlock
					index={1}
					title={t('landing:LandingModules.infrastructure.title')}
					content={[{
						_id: 'stops',
						description: t('landing:LandingModules.infrastructure.stops.description'),
						subtitle: t('landing:LandingModules.infrastructure.stops.subtitle'),
					}]}
				/>

				<div className={styles.connector} />

				<LandingModuleBlock
					index={2}
					title={t('landing:LandingModules.offer.title')}
					content={[{
						_id: 'offer',
						description: t('landing:LandingModules.offer.offer.description'),
						subtitle: t('landing:LandingModules.offer.offer.subtitle'),
					}]}
				/>

				<div className={styles.connector} />

				<LandingModuleBlock
					index={3}
					title={t('landing:LandingModules.operation.title')}
					content={[
						{
							_id: 'plans',
							description: t('landing:LandingModules.operation.plans.description'),
							subtitle: t('landing:LandingModules.operation.plans.subtitle'),
						},
						{
							_id: 'rides',
							description: t('landing:LandingModules.operation.rides.description'),
							subtitle: t('landing:LandingModules.operation.rides.subtitle'),
						},
						{
							_id: 'alerts',
							description: t('landing:LandingModules.operation.alerts.description'),
							subtitle: t('landing:LandingModules.operation.alerts.subtitle'),
						},
					]}
				/>

				<div className={styles.connector} />

				<LandingModuleBlock
					index={4}
					title={t('landing:LandingModules.performance.title')}
					content={[{
						_id: 'performance',
						description: t('landing:LandingModules.performance.performance.description'),
						subtitle: t('landing:LandingModules.performance.performance.subtitle'),
					}]}
				/>

				<div className={styles.connector} />

				<LandingModuleBlock
					index={5}
					title={t('landing:LandingModules.hub.open_data.title')}
					content={[{
						_id: 'hub',
						description: t('landing:LandingModules.hub.open_data.description'),
						subtitle: t('landing:LandingModules.hub.open_data.subtitle'),
					}]}
				/>

			</div>

			<div className={styles.meetingsBlock}>
				<LandingInfoBlock
					description={t('landing:LandingModules.meetings.description')}
					title={t('landing:LandingModules.meetings.title')}
				>
					<Section gap="md" padding="none">
						<Button
							href="mailto:info@tmlmobilidade.pt"
							label={t('landing:LandingModules.meetings.actions.send_email')}
						/>
						<IdTag id="info@tmlmobilidade.pt" copyOnClick />
					</Section>
				</LandingInfoBlock>
			</div>

		</LandingSection>
	);
}
