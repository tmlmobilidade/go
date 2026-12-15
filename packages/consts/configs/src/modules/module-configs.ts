/* * */

import { type NormalizedEnvironment } from '@tmlmobilidade/go-consts-environment';

import { ModuleConfigGroup } from './types.js';

/* * */

const DEFAULT_PRD_CONFIG: Omit<ModuleConfigGroup, 'api_url' | 'frontend_url'> = {
	api_port: 5050,
	cors_origin: /^https:\/\/go\.tmlmobilidade\.pt$/,
	frontend_port: 3000,
};

const DEFAULT_STG_CONFIG: Omit<ModuleConfigGroup, 'api_url' | 'frontend_url'> = {
	api_port: 5050,
	cors_origin: /^https:\/\/[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.go-stg\.tmlmobilidade\.pt$/,
	frontend_port: 3000,
};

export const MODULE_CONFIGS: Record<string, Record<NormalizedEnvironment, ModuleConfigGroup>> = {

	core: {
		dev: {
			api_port: 52000,
			api_url: 'http://localhost:52000',
			cors_origin: true,
			frontend_port: 51000,
			frontend_url: 'http://localhost:51000/core',
		},
		prd: {
			api_url: 'https://go.tmlmobilidade.pt/core/api',
			frontend_url: 'https://go.tmlmobilidade.pt/core',
			...DEFAULT_PRD_CONFIG,
		},
		stg: {
			api_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/core/api`,
			frontend_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/core`,
			...DEFAULT_STG_CONFIG,
		},
	},

	dates: {
		dev: {
			api_port: 52008,
			api_url: 'http://localhost:52008',
			cors_origin: true,
			frontend_port: 51008,
			frontend_url: 'http://localhost:51008/dates',
		},
		prd: {
			api_url: 'https://go.tmlmobilidade.pt/dates/api',
			frontend_url: 'https://go.tmlmobilidade.pt/dates',
			...DEFAULT_PRD_CONFIG,
		},
		stg: {
			api_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/dates/api`,
			frontend_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/dates`,
			...DEFAULT_STG_CONFIG,
		},
	},

	exporter: {
		dev: {
			api_port: 52007,
			api_url: 'http://localhost:52007',
			cors_origin: true,
			frontend_port: 51007,
			frontend_url: 'http://localhost:51007/exporter',
		},
		prd: {
			api_url: 'https://go.tmlmobilidade.pt/exporter/api',
			frontend_url: 'https://go.tmlmobilidade.pt/exporter',
			...DEFAULT_PRD_CONFIG,
		},
		stg: {
			api_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/exporter/api`,
			frontend_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/exporter`,
			...DEFAULT_STG_CONFIG,
		},
	},

	hub: {
		dev: {
			api_port: 52100,
			api_url: 'http://localhost:52100',
			cors_origin: true,
			frontend_navegante_app_url: 'http://localhost:51101/hub',
			frontend_port: 51100,
			frontend_url: 'http://localhost:51100/hub',
			frontend_videowall_url: 'http://localhost:51102/hub',
		},
		prd: {
			api_url: 'https://go.tmlmobilidade.pt/hub/api',
			frontend_navegante_app_url: 'https://go.tmlmobilidade.pt/hub/navegante-app',
			frontend_url: 'https://go.tmlmobilidade.pt/hub',
			frontend_videowall_url: 'https://go.tmlmobilidade.pt/hub/videowall',
			...DEFAULT_PRD_CONFIG,
		},
		stg: {
			api_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/hub/api`,
			frontend_navegante_app_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/hub/navegante-app`,
			frontend_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/hub`,
			frontend_videowall_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/hub/videowall`,
			...DEFAULT_STG_CONFIG,
		},
	},

	infrastructure: {
		dev: {
			api_port: 52003,
			api_url: 'http://localhost:52003',
			cors_origin: true,
			frontend_port: 51003,
			frontend_url: 'http://localhost:51003/infrastructure',
		},
		prd: {
			api_url: 'https://go.tmlmobilidade.pt/infrastructure/api',
			frontend_url: 'https://go.tmlmobilidade.pt/infrastructure',
			...DEFAULT_PRD_CONFIG,
		},
		stg: {
			api_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/infrastructure/api`,
			frontend_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/infrastructure`,
			...DEFAULT_STG_CONFIG,
		},
	},

	offer: {
		dev: {
			api_port: 52010,
			api_url: 'http://localhost:52010',
			cors_origin: true,
			frontend_port: 51010,
			frontend_url: 'http://localhost:51010/offer',
		},
		prd: {
			api_url: 'https://go.tmlmobilidade.pt/offer/api',
			frontend_url: 'https://go.tmlmobilidade.pt/offer',
			...DEFAULT_PRD_CONFIG,
		},
		stg: {
			api_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/offer/api`,
			frontend_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/offer`,
			...DEFAULT_STG_CONFIG,
		},
	},

	operation: {
		dev: {
			api_port: 52004,
			api_url: 'http://localhost:52004',
			cors_origin: true,
			frontend_port: 51004,
			frontend_url: 'http://localhost:51004/operation',
		},
		prd: {
			api_url: 'https://go.tmlmobilidade.pt/operation/api',
			frontend_url: 'https://go.tmlmobilidade.pt/operation',
			...DEFAULT_PRD_CONFIG,
		},
		stg: {
			api_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/operation/api`,
			frontend_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/operation`,
			...DEFAULT_STG_CONFIG,
		},
	},

	performance: {
		dev: {
			api_port: 52006,
			api_url: 'http://localhost:52006',
			cors_origin: true,
			frontend_port: 51006,
			frontend_url: 'http://localhost:51006/performance',
		},
		prd: {
			api_url: 'https://go.tmlmobilidade.pt/performance/api',
			frontend_url: 'https://go.tmlmobilidade.pt/performance',
			...DEFAULT_PRD_CONFIG,
		},
		stg: {
			api_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/performance/api`,
			frontend_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt/performance`,
			...DEFAULT_STG_CONFIG,
		},
	},

	root: {
		dev: {
			api_port: 50000,
			api_url: 'http://localhost:50000',
			cors_origin: true,
			frontend_port: 51000,
			frontend_url: 'http://localhost:51000',
		},
		prd: {
			api_url: 'https://go.tmlmobilidade.pt',
			frontend_url: 'https://go.tmlmobilidade.pt',
			...DEFAULT_PRD_CONFIG,
		},
		stg: {
			api_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt`,
			frontend_url: `https://${process.env.ENVIRONMENT || process.env.NEXT_PUBLIC_ENVIRONMENT}.go-stg.tmlmobilidade.pt`,
			...DEFAULT_STG_CONFIG,
		},
	},
} as const satisfies Record<string, Record<NormalizedEnvironment, ModuleConfigGroup>>;
