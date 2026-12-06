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
