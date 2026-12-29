'use client';

import namespaceOverlaysEn from './namespaces/overlays/en.json' with { type: 'json' };
import namespaceOverlaysEs from './namespaces/overlays/es.json' with { type: 'json' };
import namespaceOverlaysPt from './namespaces/overlays/pt.json' with { type: 'json' };
import namespaceSelectsEn from './namespaces/selects/en.json' with { type: 'json' };
import namespaceSelectsEs from './namespaces/selects/es.json' with { type: 'json' };
import namespaceSelectsPt from './namespaces/selects/pt.json' with { type: 'json' };

/**
 * Resource keys for i18n translations in Portuguese.
 * These keys map to the respective translation files
 * for each language and namespace. They are the glue that
 * connects the i18n system to the actual translation strings.
 * Don't forget to import shared keys from the UI package.
 */
export const i18nResourceKeysPt = {
	overlays: namespaceOverlaysPt,
	selects: namespaceSelectsPt,
} as const;

/**
 * Resource keys for i18n translations in Spanish.
 */
export const i18nResourceKeysEs = {
	overlays: namespaceOverlaysEs,
	selects: namespaceSelectsEs,
} as const;

/**
 * Resource keys for i18n translations in English.
 */
export const i18nResourceKeysEn = {
	overlays: namespaceOverlaysEn,
	selects: namespaceSelectsEn,
} as const;
