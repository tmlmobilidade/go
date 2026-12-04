'use client';

import { Button, closeModal, openModal, Section } from '@tmlmobilidade/ui';

import styles from './styles.module.css';

import { LandingSection } from '../../shared/LandingContainer';

/* * */

const MODAL_ID = 'landing-video-modal';

/* * */

export interface LandingVideoModalContentProps {
	sections: { description: string, title: string }[]
	subtitlesSrc?: { en?: string, es?: string, pt?: string }
	videoSrc: string
}

/* * */

export const openLandingVideoModal = (props: LandingVideoModalContentProps) => {
	openModal({
		children: (
			<LandingVideoModalContent {...props} />
		),
		closeOnClickOutside: true,
		closeOnEscape: true,
		fullScreen: true,
		modalId: MODAL_ID,
		padding: 0,
		styles: {
			body: { backgroundColor: 'transparent' },
			content: { backgroundColor: 'transparent' },
			overlay: { backdropFilter: 'blur(5px)', backgroundColor: 'rgba(0, 0, 0, 0.5)' },
		},
		withCloseButton: false,
	});
};

/* * */

export const closeLandingVideoModal = () => {
	closeModal(MODAL_ID);
};

/* * */

export function LandingVideoModalContent({ sections, subtitlesSrc, videoSrc }: LandingVideoModalContentProps) {
	console.log(subtitlesSrc);
	return (
		<div className={styles.overlay}>
			<LandingSection>
				<div className={styles.container}>

					<video className={styles.video} preload="metadata" autoPlay controls>
						<source src={videoSrc} type="video/mp4" />
						{subtitlesSrc?.pt && <track kind="subtitles" label="Português" src={subtitlesSrc.pt} srcLang="pt" default />}
						{subtitlesSrc?.en && <track kind="subtitles" label="English" src={subtitlesSrc.en} srcLang="en" />}
						{subtitlesSrc?.es && <track kind="subtitles" label="Español" src={subtitlesSrc.es} srcLang="es" />}
					</video>

					<Section gap="md" padding="lg">
						<Button label="Fechar" onClick={closeLandingVideoModal} />
						{sections?.map(item => (
							<div key={item.title} className={styles.text}>
								<h2 className={styles.subtitle}>{item.title}</h2>
								<p className={styles.description}>{item.description}</p>
							</div>
						))}
					</Section>

				</div>
			</LandingSection>
		</div>
	);
}
