/* * */

import { createMDX } from 'fumadocs-mdx/next';
import { type NextConfig } from 'next';

/* * */

const nextConfig: NextConfig = {
	devIndicators: false,
	images: {
		remotePatterns: [
			{
				hostname: '*.carrismetropolitana.pt',
				port: '',
				protocol: 'https',
			},
			{
				hostname: '*.oraclecloud.com',
				port: '',
				protocol: 'https',
			},
		],
		unoptimized: true,
	},
	output: 'standalone',
	reactStrictMode: true,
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
