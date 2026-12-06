/**
 * A discovered Next.js frontend app that receives shared asset mounts.
 */

export interface FrontendApp {
	appDir: string
	groupKey: string
	moduleName: string
	publicDir: string
}
