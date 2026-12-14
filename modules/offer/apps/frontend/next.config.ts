/* * */

import { type NextConfig } from 'next';

/* * */

const nextConfig: NextConfig = {
	basePath: '/offer',
	devIndicators: false,
	env: {
		NEXT_PUBLIC_BASE_PATH: '/offer',
		NEXT_PUBLIC_ENVIRONMENT: process.env.ENVIRONMENT,
		NEXT_PUBLIC_MODULE_TAG: 'offer',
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
				destination: '/offer',
				permanent: true,
				source: '/',
			},
		];
	},
};

/* * */

export default nextConfig;
