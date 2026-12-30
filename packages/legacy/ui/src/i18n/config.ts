'use client';

import { createI18nInstance as createUiI18nInstance } from '@tmlmobilidade/go-ui-i18n';
import { type Resource } from 'i18next';

import { i18nResourceKeysEnShared, i18nResourceKeysEsShared, i18nResourceKeysPtShared } from './resources';

/* * */

export function withSharedResources(resources: Resource = {}) {
	return {
		...resources,
		en: { ...i18nResourceKeysEnShared, ...resources.en },
		es: { ...i18nResourceKeysEsShared, ...resources.es },
		pt: { ...i18nResourceKeysPtShared, ...resources.pt },
	};
}

export function createI18nInstance(resources?: Resource) {
	return createUiI18nInstance(withSharedResources(resources));
}
