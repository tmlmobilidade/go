/* * */

import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type NextConfig } from 'next';

/* * */

const nextConfig: NextConfig = {
	basePath: '/performance',
	devIndicators: false,
	env: {
		NEXT_PUBLIC_BASE_PATH: '/performance',
		NEXT_PUBLIC_ENVIRONMENT: process.env.ENVIRONMENT,
		NEXT_PUBLIC_MODULE_TAG: 'performance',
	},
	experimental: {
		optimizePackageImports: ['@tmlmobilidade/ui'],
	},
	output: 'standalone',
	reactStrictMode: true,
	async redirects() {
		return [
			{
				basePath: false,
				destination: PAGE_REGISTRY.performance.BASE,
				permanent: true,
				source: '/',
			},
		];
	},
};

/* * */

export default nextConfig;
