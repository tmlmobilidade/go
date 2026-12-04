'use client';

import { Fragment } from 'react';

import styles from './styles.module.css';

import { type LandingVideoModalContentProps } from '../LandingVideoModal';
import { LandingVideoModalButton } from '../LandingVideoModalButton';

/* * */

export interface LandingModuleBlockContent {
	description: string
	subtitle: string
	thumbnailSrc: string
	videoContent?: LandingVideoModalContentProps
}

interface LandingModuleBlockProps {
	content: LandingModuleBlockContent[]
	index: number
	title: string
}

/* * */

export function LandingModuleBlock({ content, index, title }: LandingModuleBlockProps) {
	return (
		<div className={styles.container}>

			<div className={styles.header}>
				<p className={styles.index}>{index}</p>
				<p className={styles.title}>{title}</p>
			</div>

			{content.map((item, idx) => (
				<Fragment key={idx}>
					<div className={styles.wrapper}>
						<div className={styles.text}>
							<h2 className={styles.subtitle}>{item.subtitle}</h2>
							<p className={styles.description}>{item.description}</p>
						</div>
						<LandingVideoModalButton
							className={styles.video}
							thumbnailSrc={item.thumbnailSrc}
							videoContent={item.videoContent}
						/>
					</div>
					{idx < content.length - 1 && <div className={styles.divider} />}
				</Fragment>
			))}

		</div>
	);
}
