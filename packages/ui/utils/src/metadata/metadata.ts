/* * */

import { getModuleConfig } from '@tmlmobilidade/go-consts-configs';
import { ASSET_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Metadata } from 'next';

/**
 * The default metadata for the app.
 * @see https://nextjs.org/docs/app/api-reference/config/metadata
 */
export function defaultMetadata(): Metadata {
	return {
		icons: ASSET_REGISTRY.shared.METADATA_ICONS_DEFAULT,
		metadataBase: `${getModuleConfig('root', 'api_url')}/${process.env.NEXT_PUBLIC_BASE_PATH}`,
		openGraph: {
			images: [
				ASSET_REGISTRY.shared.METADATA_OPENGRAPH_DEFAULT,
			],
		},
	};
};
