'use client';

import { ASSET_REGISTRY, PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { Section } from '@tmlmobilidade/go-ui-components';
import { Image, WhenMode } from '@tmlmobilidade/ui';
import { type HTMLAttributeAnchorTarget } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './styles.module.css';

import { LandingSection } from '../../shared/LandingContainer';

/* * */

export function LandingFooter() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const footerLinks: { href: string, label: string, target: HTMLAttributeAnchorTarget }[] = [
		{ href: `${PAGE_REGISTRY.root.BASE}/hub/docs`, label: t('landing:LandingFooter.links.documentation'), target: '_self' },
		{ href: 'https://github.com/tmlmobilidade/go', label: t('landing:LandingFooter.links.github'), target: '_blank' },
		{ href: 'https://uptime.go.tmlmobilidade.pt/status/go', label: t('landing:LandingFooter.links.uptime'), target: '_blank' },
		{ href: 'https://github.com/tmlmobilidade/go/issues/views/MDQ6VmlldzM4NjMx', label: t('landing:LandingFooter.links.roadmap'), target: '_blank' },
		{ href: 'https://github.com/tmlmobilidade/go-infra', label: t('landing:LandingFooter.links.infrastructure'), target: '_blank' },
	];

	//
	// B. Render components

	return (
		<LandingSection>
			<Section className={styles.section}>
				<footer className={styles.footer}>
					<a href="https://tmlmobilidade.pt" target="_blank">
						<WhenMode
							dark={<Image alt="TML Mobilidade" className={styles.tmlmobilidade} src={`${process.env.NEXT_PUBLIC_BASE_PATH}${ASSET_REGISTRY.core.BRAND_TMLMOBILIDADE_DARK}`} />}
							light={<Image alt="TML Mobilidade" className={styles.tmlmobilidade} src={`${process.env.NEXT_PUBLIC_BASE_PATH}${ASSET_REGISTRY.core.BRAND_TMLMOBILIDADE_LIGHT}`} />}
						/>
					</a>
					<div className={styles.links}>
						{footerLinks.map(({ href, label, target }) => (
							<a key={label} className={styles.link} href={href} target={target}>{label}</a>
						))}
					</div>
				</footer>
			</Section>
		</LandingSection>
	);
}
