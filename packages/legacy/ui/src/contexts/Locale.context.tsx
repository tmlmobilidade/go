'use client';

import { type LocaleContextProps, LocaleContextProvider as UiLocaleContextProvider } from '@tmlmobilidade/go-ui-i18n';
import { type PropsWithChildren } from 'react';

import { withSharedResources } from '../i18n/config';

export { type LocaleContextProps, useLocaleContext } from '@tmlmobilidade/go-ui-i18n';

/* * */

export function LocaleContextProvider({ children, i18n }: PropsWithChildren<LocaleContextProps>) {
	return (
		<UiLocaleContextProvider i18n={withSharedResources(i18n)}>
			{children}
		</UiLocaleContextProvider>
	);
}
