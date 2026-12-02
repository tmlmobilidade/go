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

// Every start and cleanup runs in this queue. A cleanup therefore waits for the
// start it belongs to and can never stop a capture that started after it.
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
		let stopCapture: (() => Promise<void>) | undefined;

		//
		// B. Start one capture for this user and page session

		enqueueSessionReplayTask(async () => {
			// Skip a start that was cancelled before its turn in the queue
			if (!isCurrentCapture) return;
			// Load the SDK only in the browser and only for users who opted in
			const { createInstance } = await import('@amplitude/analytics-browser');
			const { sessionReplayPlugin } = await import('@amplitude/plugin-session-replay-browser');
			// Skip a start that was cancelled while the SDK was loading
			if (!isCurrentCapture) return;
			// Each capture has its own instance, so a new user never reuses the previous identity
			const amplitude = createInstance();
			const replayPlugin = sessionReplayPlugin({ sampleRate: 1 });
			stopCapture = async () => await amplitude.remove(replayPlugin.name).promise;
			// The SDK queues add() until init() finishes, so only init() is awaited
			amplitude.add(replayPlugin);
			await amplitude.init(AMPLITUDE_API_KEY, {
				autocapture: false,
				// The GO user id groups this user's replays in Amplitude
				deviceId: userId,
				instanceName: 'go',
				serverZone: 'EU',
				sessionId: Date.now(),
			}).promise;
		});

		//
		// C. Stop the capture when disabled, on logout, on user change or on unmount

		return () => {
			isCurrentCapture = false;
			// Removing the plugin shuts down the replay and sends the last batch
			enqueueSessionReplayTask(async () => await stopCapture?.());
		};

		//
	}, [enabled, userId]);
}
