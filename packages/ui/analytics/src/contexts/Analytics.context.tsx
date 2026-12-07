'use client';

/* * */

import { type MeUser } from '@tmlmobilidade/go-types-core';
import { createContext, type PropsWithChildren, useContext } from 'react';

import { useSessionReplay } from '../hooks/use-session-replay.js';

/* * */

interface AnalyticsContextState {
	flags: {
		sessionReplayEnabled: boolean
	}
}

interface AnalyticsContextProviderProps extends PropsWithChildren {
	user: MeUser
}

/* * */

const AnalyticsContext = createContext<AnalyticsContextState | undefined>(undefined);

export const useAnalyticsContext = () => {
	const context = useContext(AnalyticsContext);
	if (!context) throw new Error('useAnalyticsContext must be used within an AnalyticsContextProvider');
	return context;
};

/* * */

export const AnalyticsContextProvider = ({ children, user }: AnalyticsContextProviderProps) => {
	//

	//
	// A. Define context value

	// Users without stored analytics settings have not opted in to session replay
	const contextValue: AnalyticsContextState = {
		flags: {
			sessionReplayEnabled: user.analytics?.session_replay_enabled ?? false,
		},
	};

	//
	// B. Handle actions

	useSessionReplay({ enabled: contextValue.flags.sessionReplayEnabled, user });

	//
	// C. Render components

	return (
		<AnalyticsContext.Provider value={contextValue}>
			{children}
		</AnalyticsContext.Provider>
	);
};
