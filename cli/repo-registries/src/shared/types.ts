/**
 * A discovered Next.js frontend app that receives shared asset mounts.
 */
export interface FrontendApp {
	appDir: string
	groupKey: string
	moduleName: string
	publicDir: string
}

/**
 * A discovered route entry ready for PAGE_REGISTRY / API_REGISTRY emission.
 */
export interface RouteEntry {
	comment: string
	fileName: string
	groupKey: string
	moduleName: string
	name: string
	path: string
	type: 'api' | 'frontend'
	urlProperty: string
	variables: string[]
}
