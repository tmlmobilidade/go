/* * */

import { getModuleConfig } from '@tmlmobilidade/go-consts-configs';
import { getNormalizedEnvironment } from '@tmlmobilidade/go-consts-environment';
import { ASSET_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Metadata } from 'next';

/**
 * The default metadata for the app.
 * @param pageName The name of the page to get the metadata for.
 * @see https://nextjs.org/docs/app/api-reference/config/metadata
 */
export function getPageMetadata(pageName: string = ''): Metadata {
	//

	//
	// Metadata values depend on the current environment,
	// so we need to get the current environment.

	const currentEnv = getNormalizedEnvironment();

	//
	// For the given page name, compose the title

	let composedTitle = 'GO';

	if (currentEnv === 'dev') composedTitle = `(dev) ${composedTitle}`;
	else if (currentEnv === 'stg') composedTitle = `(stg) ${composedTitle}`;

	if (pageName.length) composedTitle += `• ${pageName}`;

	//
	// Compose the icon URL based on the current environment.
	// Icons are relative URLs but NextJS does not apply the base path automatically.

	let iconUrl = `${process.env.NEXT_PUBLIC_BASE_PATH}/`;

	if (currentEnv === 'prd') iconUrl += ASSET_REGISTRY.shared.METADATA_ICONS_FAVICON_PRD;
	else if (currentEnv === 'dev') iconUrl += ASSET_REGISTRY.shared.METADATA_ICONS_FAVICON_DEV;
	else iconUrl += ASSET_REGISTRY.shared.METADATA_ICONS_FAVICON_STG;

	//
	// Compose the open graph image URL based on the current environment.
	// Open graph images are absolute URLs that NextJS generates from the metadataBase property,
	// so these URLs should be relative

	let openGraphImageUrl: string;

	if (currentEnv === 'prd') openGraphImageUrl = ASSET_REGISTRY.shared.METADATA_OPENGRAPH_OPENGRAPH_PRD;
	else openGraphImageUrl = ASSET_REGISTRY.shared.METADATA_OPENGRAPH_OPENGRAPH_STG;

	//
	// Return the final metadata object

	return {
		alternates: {
			canonical: getModuleConfig('root', 'frontend_url'),
		},
		applicationName: 'GO',
		description: 'Gestão Inteligente da Mobilidade',
		icons: iconUrl,
		metadataBase: getModuleConfig(process.env.NEXT_PUBLIC_MODULE_TAG, 'frontend_url'),
		openGraph: {
			alternateLocale: ['en', 'es'],
			description: 'O GO é uma plataforma aberta que permite as autoridades de transporte gerir as redes de forma mais ágil e disponibilizar ao público informação atualizada e em tempo real.',
			images: [{
				alt: 'GO • Gestão Inteligente da Mobilidade',
				height: 900,
				url: openGraphImageUrl,
				width: 1200,
			}],
			locale: 'pt_PT',
			siteName: 'GO',
			title: 'GO • Gestão Inteligente da Mobilidade',
			type: 'website',
			url: getModuleConfig('root', 'frontend_url'),
		},
		publisher: 'ISO/TML',
		title: composedTitle,
	};
};
