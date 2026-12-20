/* * */

import { ASSET_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type MetadataRoute } from 'next';

/**
 * The default manifest for the app.
 * This allows the app to be installed as a PWA.
 * @see https://nextjs.org/docs/app/guides/progressive-web-apps
 */
export function defaultManifest(): MetadataRoute.Manifest {
	return {
		background_color: '#F6F8FA',
		description: 'Gestão Inteligente da Mobilidade',
		display: 'standalone',
		icons: [
			{
				sizes: '192x192',
				src: `${process.env.NEXT_PUBLIC_BASE_PATH}/${ASSET_REGISTRY.shared.METADATA_PWA_192X192}`,
				type: 'image/png',
			},
			{
				sizes: '512x512',
				src: `${process.env.NEXT_PUBLIC_BASE_PATH}/${ASSET_REGISTRY.shared.METADATA_PWA_512X512}`,
				type: 'image/png',
			},
		],
		name: 'GO',
		orientation: 'landscape',
		short_name: 'GO',
		start_url: '/',
		theme_color: '#000000',
	};
};
