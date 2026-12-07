/* * */

import { getModuleConfig } from '@tmlmobilidade/go-consts-configs';
import { ASSET_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Metadata } from 'next';

/**
 * The default metadata for the app.
 * @param pageName The name of the page to get the metadata for.
 * @see https://nextjs.org/docs/app/api-reference/config/metadata
 */
export function getPageMetadata(pageName?: string): Metadata {
	//

	//
	// For the given page name, compose the title

	const composedTitle = `GO • ${pageName}`.trim();

	//
	// Return the final metadata object

	return {
		description: 'Gestão Inteligente da Mobilidade',
		icons: ASSET_REGISTRY.shared.METADATA_ICONS_DEFAULT,
		metadataBase: `${getModuleConfig('root', 'api_url')}/${process.env.NEXT_PUBLIC_BASE_PATH}`,
		openGraph: {
			images: [
				ASSET_REGISTRY.shared.METADATA_OPENGRAPH_DEFAULT,
			],
		},
		title: composedTitle,
	};
};
