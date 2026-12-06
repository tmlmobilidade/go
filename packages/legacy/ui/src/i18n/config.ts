'use client';

import { createInstance, type Resource } from 'i18next';
import ICU from 'i18next-icu';
import { initReactI18next } from 'react-i18next';

import { DEFAULT_LOCALE_CODE } from './locales';
import { i18nResourceKeysEnShared, i18nResourceKeysEsShared, i18nResourceKeysPtShared } from './resources';

/* * */

export function createI18nInstance(resources: Resource = {}) {
	const instance = createInstance();

	instance
		.use(ICU)
		.use(initReactI18next);

	void instance.init({
		fallbackLng: DEFAULT_LOCALE_CODE,
		initAsync: false,
		interpolation: {
			escapeValue: true,
		},
		lng: DEFAULT_LOCALE_CODE,
		resources: {
			en: {
				...i18nResourceKeysEnShared,
				...(resources.en ?? {}),
			},
			es: {
				...i18nResourceKeysEsShared,
				...(resources.es ?? {}),
			},
			pt: {
				...i18nResourceKeysPtShared,
				...(resources.pt ?? {}),
			},
		},
		// v27 treats '' as a missing translation. These catalogs use '' for a blank column title.
		returnEmptyString: true,
	});

	return instance;
}
