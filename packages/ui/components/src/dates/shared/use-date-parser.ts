'use client';

import { useDatesContext } from '@mantine/dates';
import { useMemo } from 'react';

import { createDateParser } from './date-parser';

/* * */

export function useDateParser(locale?: string) {
	const dates = useDatesContext();
	const language = dates.getLocale(locale);
	return useMemo(() => createDateParser(language), [language]);
}
