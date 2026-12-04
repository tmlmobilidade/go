'use client';

import { IconPlayerPauseFilled } from '@tabler/icons-react';
import { CloseButton, closeModal, openModal, Spacer, Switch, Toolbar, useSessionStorage } from '@tmlmobilidade/ui';
import { ChangeEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './styles.module.css';

import { LandingSection } from '../../shared/LandingContainer';

/* * */

const MODAL_ID = 'landing-video-modal';

/* * */

export const openLandingVideoModal = (videoId: string) => {
	openModal({
		children: (
			<LandingVideoModalContent videoId={videoId} />
		),
		closeOnClickOutside: true,
		closeOnEscape: true,
		// fullScreen: true,
		modalId: MODAL_ID,
		padding: 0,
		size: 'full',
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

interface LandingVideoModalContentProps {
	videoId: string
}

/* * */

export function LandingVideoModalContent({ videoId }: LandingVideoModalContentProps) {
	//

	//
	// A. Setup variables

	const { i18n, t } = useTranslation();

	const videoRef = useRef<HTMLVideoElement>(null);
	const [isPlaying, setIsPlaying] = useState(true);

	const [isSoundEnabled, setIsSoundEnabled] = useSessionStorage({
		defaultValue: false,
		key: 'landing-video-modal-sound-enabled',
	});

	const [isSubtitlesEnabled, setIsSubtitlesEnabled] = useSessionStorage({
		defaultValue: true,
		key: 'landing-video-modal-subtitles-enabled',
	});

	//
	// B. Handle actions

	const handleVideoClick = () => {
		if (!videoRef.current) return;
		const isPlaying = videoRef.current.paused;
		if (isPlaying) videoRef.current.play();
		else videoRef.current.pause();
	};

	const handleSoundChange = (event: ChangeEvent<HTMLInputElement>) => {
		setIsSoundEnabled(event.target.checked);
	};

	const handleSubtitlesChange = (event: ChangeEvent<HTMLInputElement>) => {
		setIsSubtitlesEnabled(event.target.checked);
	};

	const handleVideoEnded = () => {
		setTimeout(closeLandingVideoModal, 2_000);
	};

	//
	// C. Render components

	return (
		<div className={styles.overlay}>
			<LandingSection>
				<div className={styles.container}>

					<div className={styles.pauseIndicator} data-visible={!isPlaying}>
						<IconPlayerPauseFilled size={100} />
					</div>

					<video
						ref={videoRef}
						className={styles.video}
						controlsList="nodownload noplaybackrate nofullscreen"
						muted={!isSoundEnabled}
						onClick={handleVideoClick}
						onEnded={handleVideoEnded}
						onPause={() => setIsPlaying(false)}
						onPlay={() => setIsPlaying(true)}
						preload="metadata"
						autoPlay
						controls
						disablePictureInPicture
					>
						<source
							src={`/core/assets/landing/modules/${videoId}/${videoId}-video.mp4`}
							type="video/mp4"
						/>
						{isSubtitlesEnabled && (
							<>
								<track
									default={i18n.language === 'pt'}
									kind="subtitles"
									label="Português"
									src={`/core/assets/landing/modules/${videoId}/${videoId}-subtitles-pt.vtt`}
									srcLang="pt"
								/>
								<track
									default={i18n.language === 'es'}
									kind="subtitles"
									label="Español"
									src={`/core/assets/landing/modules/${videoId}/${videoId}-subtitles-es.vtt`}
									srcLang="es"
								/>
								<track
									default={i18n.language === 'en'}
									kind="subtitles"
									label="English"
									src={`/core/assets/landing/modules/${videoId}/${videoId}-subtitles-en.vtt`}
									srcLang="en"
								/>
							</>
						)}
					</video>

					<Toolbar>
						<CloseButton onClick={closeLandingVideoModal} type="close" />
						<Spacer size="full" shrink />
						<Switch
							checked={isSoundEnabled}
							label={t('landing:LandingVideoModalContent.controls.sound')}
							onChange={handleSoundChange}
						/>
						<Switch
							checked={isSubtitlesEnabled}
							label={t('landing:LandingVideoModalContent.controls.subtitles')}
							onChange={handleSubtitlesChange}
						/>
					</Toolbar>

				</div>
			</LandingSection>
		</div>
	);
}
