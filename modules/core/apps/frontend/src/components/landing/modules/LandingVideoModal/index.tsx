'use client';

import { Button, closeModal, openModal, Section } from '@tmlmobilidade/ui';

import styles from './styles.module.css';

import { LandingSection } from '../../shared/LandingContainer';

/* * */

const MODAL_ID = 'landing-video-modal';

/* * */

export interface LandingVideoModalContentProps {
	sections: { description: string, title: string }[]
	src: string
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

export function LandingVideoModalContent({ sections, src }: LandingVideoModalContentProps) {
	return (
		<div className={styles.overlay}>
			<LandingSection>
				<div className={styles.container}>
					<video className={styles.video} preload="metadata" autoPlay controls>
						<source src={src} type="video/mp4" />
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
