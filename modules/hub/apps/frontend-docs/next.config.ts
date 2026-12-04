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
				destination: '/llms.mdx/reference',
				source: '/reference/index.md',
			},
			{
				destination: '/llms.mdx/reference/:path*',
				source: '/reference/:path*.md',
			},
			// local / direct access; prod ingress only exposes /reference/*
			{
				destination: '/llms.mdx/reference',
				source: '/reference.md',
			},
		];
	},
};

/* * */

export default createMDX()(nextConfig);
