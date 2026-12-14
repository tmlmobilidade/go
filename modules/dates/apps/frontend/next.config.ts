/* * */

import { type NextConfig } from 'next';

/* * */

const nextConfig: NextConfig = {
	basePath: '/dates',
	devIndicators: false,
	env: {
		NEXT_PUBLIC_BASE_PATH: '/dates',
		NEXT_PUBLIC_ENVIRONMENT: process.env.ENVIRONMENT,
		NEXT_PUBLIC_MODULE_TAG: 'dates',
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
				destination: '/dates',
				permanent: true,
				source: '/',
			},
		];
	},
};

/* * */

export default nextConfig;
