'use client';

import { Button, Section } from '@tmlmobilidade/ui';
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
						description: t('landing:LandingModules.infrastructure.stops.description'),
						subtitle: t('landing:LandingModules.infrastructure.stops.subtitle'),
						thumbnailSrc: '/core/assets/landing/modules/stops-video-thumbnail.jpg',
						videoContent: {
							sections: [
								{
									description: t('landing:LandingModules.infrastructure.stops.sections.1.description'),
									title: t('landing:LandingModules.infrastructure.stops.sections.1.title'),
								},
								{
									description: t('landing:LandingModules.infrastructure.stops.sections.2.description'),
									title: t('landing:LandingModules.infrastructure.stops.sections.2.title'),
								},
							],
							// subtitlesSrc: {
							// 	en: 'https://storage.carrismetropolitana.pt/static/go/stops.en.vtt',
							// 	es: 'https://storage.carrismetropolitana.pt/static/go/stops.es.vtt',
							// 	pt: 'https://storage.carrismetropolitana.pt/static/go/stops.pt.vtt',
							// },
							videoSrc: 'https://storage.carrismetropolitana.pt/static/go/stops.mp4',
						},
					}]}
				/>

				<div className={styles.connector} />

				<LandingModuleBlock
					index={2}
					title={t('landing:LandingModules.offer.title')}
					content={[{
						description: t('landing:LandingModules.offer.offer.description'),
						subtitle: t('landing:LandingModules.offer.offer.subtitle'),
						thumbnailSrc: '/core/assets/landing/modules/offer-video-thumbnail.jpg',
						videoContent: {
							sections: [
								{
									description: 'iuhiuhiu',
									title: 'iuhiuhiu',
								},
							],
							// subtitlesSrc: {
							// 	en: 'https://storage.carrismetropolitana.pt/static/go/offer.en.vtt',
							// 	es: 'https://storage.carrismetropolitana.pt/static/go/offer.es.vtt',
							// 	pt: 'https://storage.carrismetropolitana.pt/static/go/offer.pt.vtt',
							// },
							videoSrc: 'https://storage.carrismetropolitana.pt/static/go/offer.mp4',
						},
					}]}
				/>

				<div className={styles.connector} />

				<LandingModuleBlock
					index={3}
					title={t('landing:LandingModules.operation.title')}
					content={[
						{
							description: t('landing:LandingModules.operation.plans.description'),
							subtitle: t('landing:LandingModules.operation.plans.subtitle'),
							thumbnailSrc: '/core/assets/landing/modules/plans-video-thumbnail.jpg',
							videoContent: {
								sections: [
									{
										description: 'iuhiuhiu',
										title: 'iuhiuhiu',
									},
								],
								// subtitlesSrc: {
								// 	en: 'https://storage.carrismetropolitana.pt/static/go/plans.en.vtt',
								// 	es: 'https://storage.carrismetropolitana.pt/static/go/plans.es.vtt',
								// 	pt: 'https://storage.carrismetropolitana.pt/static/go/plans.pt.vtt',
								// },
								videoSrc: 'https://storage.carrismetropolitana.pt/static/go/plans.mp4',
							},
						},
						{
							description: t('landing:LandingModules.operation.rides.description'),
							subtitle: t('landing:LandingModules.operation.rides.subtitle'),
							thumbnailSrc: '/core/assets/landing/modules/rides-video-thumbnail.jpg',
							videoContent: {
								sections: [
									{
										description: 'iuhiuhiu',
										title: 'iuhiuhiu',
									},
								],
								subtitlesSrc: {
									// en: 'https://storage.carrismetropolitana.pt/static/go/rides/rides.en.vtt',
									// es: 'https://storage.carrismetropolitana.pt/static/go/rides/rides.es.vtt',
									pt: '/core/assets/landing/modules/rides/rides.pt.vtt',
								},
								videoSrc: 'https://storage.carrismetropolitana.pt/static/go/rides.mp4',
							},
						},
						{
							description: t('landing:LandingModules.operation.alerts.description'),
							subtitle: t('landing:LandingModules.operation.alerts.subtitle'),
							thumbnailSrc: '/core/assets/landing/modules/alerts-video-thumbnail.jpg',
							videoContent: {
								sections: [
									{
										description: 'iuhiuhiu',
										title: 'iuhiuhiu',
									},
								],
								// subtitlesSrc: {
								// 	en: 'https://storage.carrismetropolitana.pt/static/go/alerts.en.vtt',
								// 	es: 'https://storage.carrismetropolitana.pt/static/go/alerts.es.vtt',
								// 	pt: 'https://storage.carrismetropolitana.pt/static/go/alerts.pt.vtt',
								// },
								videoSrc: 'https://storage.carrismetropolitana.pt/static/go/alerts.mp4',
							},
						},
					]}
				/>

				<div className={styles.connector} />

				<LandingModuleBlock
					index={4}
					title={t('landing:LandingModules.performance.title')}
					content={[{
						description: t('landing:LandingModules.performance.performance.description'),
						subtitle: t('landing:LandingModules.performance.performance.subtitle'),
						thumbnailSrc: '/core/assets/landing/modules/performance-video-thumbnail.jpg',
						videoContent: {
							sections: [
								{
									description: 'iuhiuhiu',
									title: 'iuhiuhiu',
								},
							],
							// subtitlesSrc: {
							// 	en: 'https://storage.carrismetropolitana.pt/static/go/performance.en.vtt',
							// 	es: 'https://storage.carrismetropolitana.pt/static/go/performance.es.vtt',
							// 	pt: 'https://storage.carrismetropolitana.pt/static/go/performance.pt.vtt',
							// },
							videoSrc: 'https://storage.carrismetropolitana.pt/static/go/performance.mp4',
						},
					}]}
				/>

				<div className={styles.connector} />

				<LandingModuleBlock
					index={5}
					title={t('landing:LandingModules.hub.open_data.title')}
					content={[{
						description: t('landing:LandingModules.hub.open_data.description'),
						subtitle: t('landing:LandingModules.hub.open_data.subtitle'),
						thumbnailSrc: '/core/assets/landing/modules/hub-video-thumbnail.jpg',
						videoContent: {
							sections: [
								{
									description: 'iuhiuhiu',
									title: 'iuhiuhiu',
								},
							],
							// subtitlesSrc: {
							// 	en: 'https://storage.carrismetropolitana.pt/static/go/hub.en.vtt',
							// 	es: 'https://storage.carrismetropolitana.pt/static/go/hub.es.vtt',
							// 	pt: 'https://storage.carrismetropolitana.pt/static/go/hub.pt.vtt',
							// },
							videoSrc: 'https://storage.carrismetropolitana.pt/static/go/hub.mp4',
						},
					}]}
				/>

			</div>

			<div className={styles.meetingsBlock}>
				<LandingInfoBlock
					description={t('landing:LandingModules.meetings.description')}
					title={t('landing:LandingModules.meetings.title')}
				>
					<Section className={styles.meetingActions} flexDirection="row" gap="md" padding="none">
						<Button classNames={{ label: styles.meetingActionLabel }} label={t('landing:LandingModules.meetings.actions.send_email')} />
						<Button classNames={{ label: styles.meetingActionLabel }} label={t('landing:LandingModules.meetings.actions.schedule_meeting')} />
					</Section>
				</LandingInfoBlock>
			</div>

		</LandingSection>
	);
}
