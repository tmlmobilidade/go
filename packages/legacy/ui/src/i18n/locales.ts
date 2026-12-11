'use client';

export const DEFAULT_LOCALE_CODE = 'pt';

/* * */

export interface LocaleConfig {
	_id: string
	alias: string[]
	enabled: boolean
	name: string
}

export const availableLocales: LocaleConfig[] = [
	{
		_id: 'pt',
		alias: ['pt-PT', 'pt_PT', 'pt-BR', 'pt_BR', 'pt-GW', 'pt_GW', 'pt-MZ', 'pt_MZ'],
		enabled: true,
		name: 'Português',
	},
	{
		_id: 'es',
		alias: ['es-ES', 'es_ES', 'es-MX', 'es_MX', 'es-AR', 'es_AR'],
		enabled: true,
		name: 'Castellano',
	},
	{
		_id: 'en',
		alias: ['en-US', 'en_US', 'en-GB', 'en_GB'],
		enabled: true,
		name: 'English',
	},
];

/* * */

export const enabledLocales = availableLocales.filter(item => item.enabled);
export const enabledLocaleCodes = enabledLocales.map(item => item._id);
export const allEnabledLocaleCodesAndAliases = enabledLocales.reduce((acc, item) => [...acc, item._id, ...item.alias], []);

export const defaultLocale = availableLocales.find(item => item._id === DEFAULT_LOCALE_CODE);

/* * */

export function getMatchingLocale(localeCode: string) {
	const matchingLocale = enabledLocales.find(item => item._id === localeCode || item.alias.includes(localeCode));
	if (matchingLocale) return matchingLocale;
	else return null;
}

export function getBrowserLocale() {
	// Skip if not in browser
	if (typeof window === 'undefined') return DEFAULT_LOCALE_CODE;
	// Get browser locales
	const browserLocales = navigator.languages ? navigator.languages : [navigator.language];
	for (const browserLocale of browserLocales) {
		const matchingBrowserLocale = getMatchingLocale(browserLocale.split('-')[0]);
		if (matchingBrowserLocale) return matchingBrowserLocale._id;
	}

	return DEFAULT_LOCALE_CODE;
}
