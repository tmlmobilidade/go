/* * */

import { type NextConfig } from 'next';

/* * */

const nextConfig: NextConfig = {
	agentRules: false,
	basePath: '/hub/navegante-app',
	devIndicators: false,
	env: {
		NEXT_PUBLIC_BASE_PATH: '/hub/navegante-app',
		NEXT_PUBLIC_ENVIRONMENT: process.env.ENVIRONMENT,
		NEXT_PUBLIC_MODULE_TAG: 'hub',
	},
	experimental: {
		optimizePackageImports: ['@tmlmobilidade/ui'],
	},
	images: {
		remotePatterns: [
			{
				hostname: '*.oraclecloud.com',
				port: '',
				protocol: 'https',
			},
		],
	},
	output: 'standalone',
	reactStrictMode: true,
	async redirects() {
		return [
			{
				basePath: false,
				destination: '/auth',
				permanent: true,
				source: '/',
			},
		];
	},
};

/* * */

export default nextConfig;
