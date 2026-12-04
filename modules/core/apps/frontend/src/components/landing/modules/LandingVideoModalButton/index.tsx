'use client';

import { IconPlayerPlayFilled } from '@tabler/icons-react';
import { Image } from '@tmlmobilidade/ui';

import styles from './styles.module.css';

import { openLandingVideoModal } from '../LandingVideoModal';

/* * */

interface LandingVideoModalButtonProps {
	videoId: string
}

/* * */

export function LandingVideoModalButton({ videoId }: LandingVideoModalButtonProps) {
	return (
		<div className={styles.container} onClick={() => openLandingVideoModal(videoId)}>
			<IconPlayerPlayFilled
				className={styles.icon}
				color="#ffffff"
				size={30}
			/>
			<Image
				className={styles.image}
				fallbackSrc="/images/landing/video-modal-button.png"
				src={`/core/assets/landing/modules/${videoId}/${videoId}-thumbnail.jpg`}
			/>
		</div>
	);
}
