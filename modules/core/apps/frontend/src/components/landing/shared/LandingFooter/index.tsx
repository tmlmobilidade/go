'use client';

import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { ASSET_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { Image, Section, WhenMode } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import styles from './styles.module.css';

import { LandingSection } from '../../shared/LandingContainer';

/* * */

export function LandingFooter() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const footerLinks = [
		{ href: `${PAGE_REGISTRY.root.BASE}/hub/docs`, label: t('landing:LandingFooter.links.documentation') },
		{ href: 'https://github.com/tmlmobilidade/go', label: t('landing:LandingFooter.links.github') },
		{ href: 'https://uptime.go.tmlmobilidade.pt', label: t('landing:LandingFooter.links.uptime') },
		{ href: 'https://github.com/orgs/tmlmobilidade/projects/3/views/12', label: t('landing:LandingFooter.links.roadmap') },
		{ href: 'https://github.com/tmlmobilidade/go-infra', label: t('landing:LandingFooter.links.infrastructure') },
	];

	//
	// B. Render components

	return (
		<LandingSection>
			<Section className={styles.section}>
				<footer className={styles.footer}>
					<WhenMode
						dark={<Image alt="TML Mobilidade" className={styles.tmlmobilidade} src={`${process.env.NEXT_PUBLIC_BASE_PATH}${ASSET_REGISTRY.shared.LANDING_BRAND_TMLMOBILIDADE_DARK}`} />}
						light={<Image alt="TML Mobilidade" className={styles.tmlmobilidade} src={`${process.env.NEXT_PUBLIC_BASE_PATH}${ASSET_REGISTRY.shared.LANDING_BRAND_TMLMOBILIDADE_LIGHT}`} />}
					/>
					<div className={styles.links}>
						{footerLinks.map(({ href, label }) => (
							<a key={label} className={styles.link} href={href} target="_blank">{label}</a>
						))}
					</div>
				</footer>
			</Section>
		</LandingSection>
	);
}
