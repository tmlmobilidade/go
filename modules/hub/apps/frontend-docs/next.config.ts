/* * */

import { createMDX } from 'fumadocs-mdx/next';
import { type NextConfig } from 'next';

/* * */

const nextConfig: NextConfig = {
	agentRules: false,
	basePath: '/hub/docs',
	devIndicators: false,
	env: {
		NEXT_PUBLIC_BASE_PATH: '/hub/docs',
		NEXT_PUBLIC_ENVIRONMENT: process.env.ENVIRONMENT,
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
				destination: '/hub/docs',
				permanent: true,
				source: '/',
			},
		];
	},
	async rewrites() {
		return [
			{
				destination: '/llms.mdx/:path*',
				source: '/:path*.md',
			},
			{
				destination: '/llms.mdx/:path*',
				source: '/:path*.txt',
			},
		];
	},
};

/* * */

export default createMDX()(nextConfig);
