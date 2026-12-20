import { type LanguageTag } from '@tmlmobilidade/go-types-shared';
import { Fragment, type ReactNode } from 'react';

import en from './locales/en.json' with { type: 'json' };
import es from './locales/es.json' with { type: 'json' };
import pt from './locales/pt.json' with { type: 'json' };

export function resolveEmailLanguage(value: unknown): LanguageTag {
	if (typeof value !== 'string') return 'pt';
	const language = value.toLowerCase();
	return language === 'en' || language === 'es' || language === 'pt' ? language : 'pt';
}

const translations: Record<LanguageTag, typeof pt> = { en, es, pt };

export function emailTranslations(value: unknown) {
	return translations[resolveEmailLanguage(value)];
}

export function Translation({ text, values }: { text: string, values: Record<string, ReactNode> }) {
	return text.split(/(\{[a-zA-Z]+\})/g).map((part, index) => (
		<Fragment key={index}>{part.startsWith('{') && part.endsWith('}') ? values[part.slice(1, -1)] : part}</Fragment>
	));
}
