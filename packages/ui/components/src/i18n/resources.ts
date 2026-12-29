'use client';

import namespaceOverlaysEn from './namespaces/overlays/en.json' with { type: 'json' };
import namespaceOverlaysEs from './namespaces/overlays/es.json' with { type: 'json' };
import namespaceOverlaysPt from './namespaces/overlays/pt.json' with { type: 'json' };
import namespaceSelectsEn from './namespaces/selects/en.json' with { type: 'json' };
import namespaceSelectsEs from './namespaces/selects/es.json' with { type: 'json' };
import namespaceSelectsPt from './namespaces/selects/pt.json' with { type: 'json' };
import namespaceTagsEn from './namespaces/tags/en.json' with { type: 'json' };
import namespaceTagsEs from './namespaces/tags/es.json' with { type: 'json' };
import namespaceTagsPt from './namespaces/tags/pt.json' with { type: 'json' };

/* * */

export const uiComponentsResources = {
	en: {
		'ui-components': {
			overlays: namespaceOverlaysEn,
			selects: namespaceSelectsEn,
			tags: namespaceTagsEn,
		},
	},
	es: {
		'ui-components': {
			overlays: namespaceOverlaysEs,
			selects: namespaceSelectsEs,
			tags: namespaceTagsEs,
		},
	},
	pt: {
		'ui-components': {
			overlays: namespaceOverlaysPt,
			selects: namespaceSelectsPt,
			tags: namespaceTagsPt,
		},
	},
} as const;
