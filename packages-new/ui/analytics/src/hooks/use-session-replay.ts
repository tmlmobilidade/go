'use client';

/* * */

import { type UserAnalytics } from '@tmlmobilidade/go-types-core';
import { useEffect } from 'react';

/* * */

interface UseSessionReplayArgs {
	enabled: UserAnalytics['session_replay_enabled']
	userId: string
}

/* * */

// Idk if this is correct............................
const AMPLITUDE_API_KEY = '4d70f96e98b5b24d4e3898dcb50f2ec7';

// The SDK is a single instance per page, so every init and shutdown runs in
// this queue. A shutdown therefore waits for the init it belongs to and can
// never stop a capture that started after it.
const SESSION_REPLAY_QUEUE: { tail: Promise<void> } = { tail: Promise.resolve() };

function enqueueSessionReplayTask(task: () => Promise<void> | void) {
	SESSION_REPLAY_QUEUE.tail = SESSION_REPLAY_QUEUE.tail
		.then(task)
		.catch(error => console.error('[analytics] Session replay failed:', error));
}

/* * */

export function useSessionReplay({ enabled, userId }: UseSessionReplayArgs) {
	useEffect(() => {
		//

		//
		// A. Skip when the user has not opted in

		if (!enabled || !userId || !AMPLITUDE_API_KEY) return;

		let isCurrentCapture = true;
		let isCaptureStarted = false;

		//
		// B. Start one capture for this user and page session

		enqueueSessionReplayTask(async () => {
			// Skip a start that was cancelled before its turn in the queue
			if (!isCurrentCapture) return;
			// Load the SDK only in the browser and only for users who opted in
			const sessionReplay = await import('@amplitude/session-replay-browser');
			isCaptureStarted = true;
			await sessionReplay.init(AMPLITUDE_API_KEY, {
				// No analytics SDK provides a device id yet, so the GO user id
				// groups this user's replays in Amplitude
				deviceId: userId,
				sampleRate: 1,
				serverZone: 'EU',
				sessionId: Date.now(),
			}).promise;
		});

		//
		// C. Stop the capture when disabled, on logout, on user change or on unmount

		return () => {
			isCurrentCapture = false;
			enqueueSessionReplayTask(async () => {
				if (!isCaptureStarted) return;
				const sessionReplay = await import('@amplitude/session-replay-browser');
				sessionReplay.shutdown();
			});
		};

		//
	}, [enabled, userId]);
}
