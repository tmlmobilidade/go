'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Event } from '@tmlmobilidade/go-types-offer';
import { type ApiResponse } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface EventsContextState {
	data: {
		raw: Event[]
	}
}

/* * */

const EventsContext = createContext<EventsContextState | undefined>(undefined);

export function useEventsContext() {
	const context = useContext(EventsContext);
	if (!context) {
		throw new Error('useEventsContext must be used within a EventsContextProvider');
	}
	return context;
}

/* * */

export const EventsContextProvider = ({ agencyId, children }: PropsWithChildren<{ agencyId?: string }>) => {
	//

	//
	// A. Fetch data

	const { data: eventsData } = useSWR<ApiResponse<Event[]>>(API_REGISTRY.offer.EVENTS_LIST, {
		fetcher: async url => await fetchApiData<Event[]>({ url }),
	});

	//
	// B. Define context value

	const contextValue: EventsContextState = useMemo(() => ({

		data: {
			raw: eventsData?.data?.filter(event => !agencyId || event.agency_ids.includes(agencyId)) || [],
		},
	}), [eventsData, agencyId]);

	//
	// H. Render components

	return (
		<EventsContext.Provider value={contextValue}>
			{children}
		</EventsContext.Provider>
	);

	//
};
