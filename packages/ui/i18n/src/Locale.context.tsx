'use client';

import { useSessionStorage } from '@mantine/hooks';
import { type Resource } from 'i18next';
import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { I18nextProvider } from 'react-i18next';

import { createI18nInstance } from './config';
import { DEFAULT_LOCALE_CODE, getBrowserLocale, getMatchingLocale } from './locales';

/* * */

export interface LocaleContextProps {
	i18n?: Resource
};

interface LocaleContextState {
	actions: {
		setLocale: (locale: string) => void
	}
	data: {
		locale: string
	}
}

/* * */

const LocaleContext = createContext<LocaleContextState | undefined>(undefined);

export function useLocaleContext() {
	const context = useContext(LocaleContext);
	if (!context) {
		throw new Error('useLocaleContext must be used within a LocaleContextProvider');
	}
	return context;
}

/* * */

export const LocaleContextProvider = ({ children, i18n }: PropsWithChildren<LocaleContextProps>) => {
	//
	//

	//
	// A. Setup Variables

	const [i18nInstance] = useState(() => createI18nInstance(i18n));

	const [localeState, setLocaleState] = useSessionStorage<string | undefined>({
		defaultValue: DEFAULT_LOCALE_CODE,
		key: 'locale',
	});

	useEffect(() => {
		if (localeState) return;
		const detectedBrowserLocale = getBrowserLocale();
		if (detectedBrowserLocale) setLocaleState(detectedBrowserLocale);
	}, [localeState, setLocaleState]);

	//
	// B. Transform Data

	useEffect(() => {
		if (!localeState) return;
		void i18nInstance.changeLanguage(localeState);
		document.documentElement.lang = localeState;
	}, [i18nInstance, localeState]);

	const setLocale = useCallback((localeCode: string) => {
		const matchingLocale = getMatchingLocale(localeCode);
		setLocaleState(matchingLocale?._id ?? DEFAULT_LOCALE_CODE);
	}, [setLocaleState]);

	//
	// C. Context value

	const contextValue: LocaleContextState = useMemo(() => ({
		actions: {
			setLocale,
		},
		data: {
			locale: localeState ?? DEFAULT_LOCALE_CODE,
		},
	}), [localeState, setLocale]);

	//
	// D. Render components

	return (
		<I18nextProvider i18n={i18nInstance}>
			<LocaleContext.Provider value={contextValue}>
				{children}
			</LocaleContext.Provider>
		</I18nextProvider>
	);

	//
};
