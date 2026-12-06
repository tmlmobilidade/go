/**
 * Types for the module configuration objects.
 */
export type FrontendNamedUrlKey = `frontend_${string}_url`;

/**
 * Module configuration object type.
 */
export type ModuleConfigGroup = Partial<Record<FrontendNamedUrlKey, null | string>> & {
	api_port: number
	api_url: string
	cors_origin: RegExp | string | true
	frontend_port: null | number
	frontend_url?: null | string
};
