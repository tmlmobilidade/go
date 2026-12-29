import { type uiComponentsResources } from './resources';

declare module 'i18next' {
	interface CustomTypeOptions {
		resources: typeof uiComponentsResources.pt
	}
}
