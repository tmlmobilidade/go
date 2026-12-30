'use client';

/* * */

import { createInstance, Identify } from '@amplitude/analytics-browser';
import { sessionReplayPlugin } from '@amplitude/plugin-session-replay-browser';
import { type MeUser, type UserAnalytics } from '@tmlmobilidade/go-types-core';

/* * */

interface UseSessionReplayArgs {
	enabled: UserAnalytics['session_replay_enabled']
	user: Pick<MeUser, '_id' | 'email' | 'first_name' | 'last_name'>
}

/* * */

// Amplitude API key for initializing the analytics instance
const AMPLITUDE_API_KEY = '4d70f96e98b5b24d4e3898dcb50f2ec7';

// Every start and cleanup runs in this queue. A cleanup therefore waits for the
// start it belongs to and can never stop a capture that started after it.
const SESSION_REPLAY_QUEUE: { tail: Promise<void> } = { tail: Promise.resolve() };

function enqueueSessionReplayTask(task: () => Promise<void> | void) {
	SESSION_REPLAY_QUEUE.tail = SESSION_REPLAY_QUEUE.tail
		.then(task)
		// eslint-disable-next-line no-console
		.catch(error => console.error('[analytics] Session replay failed:', error));
}

/**
 * Hooks into the session replay feature of Amplitude.
 * It starts a capture when enabled and stops it when disabled, on logout, on user change or on unmount.
 * The capture is associated with the user id, so it can be used to group replays in Amplitude.
 */
export function useSessionReplay({ enabled, user }: UseSessionReplayArgs) {
	//

	//
	// A. Skip when the user has not opted in

	if (!enabled || !user._id || !AMPLITUDE_API_KEY) return;

	let isCurrentCapture = true;
	let stopCapture: (() => Promise<void>) | undefined;

	//
	// B. Start one capture for this user and page session

	enqueueSessionReplayTask(async () => {
		// Skip a start that was cancelled before its turn in the queue
		if (!isCurrentCapture) return;
		// Each capture has its own instance, so a new user never reuses the previous identity
		const amplitudeClient = createInstance();
		// Skip plugin setup if this capture is no longer current
		if (!isCurrentCapture) return;
		const replayPlugin = sessionReplayPlugin({ sampleRate: 1 });
		stopCapture = async () => await amplitudeClient.remove(replayPlugin.name).promise;
		// The SDK queues add() until init() finishes, so only init() is awaited
		amplitudeClient.add(replayPlugin);
		await amplitudeClient.init(AMPLITUDE_API_KEY, {
			autocapture: false,
			// The GO user id groups this user's replays in Amplitude
			deviceId: user._id,
			instanceName: 'go',
			serverZone: 'EU',
			sessionId: Date.now(),
			userId: user._id,
		}).promise;
		await amplitudeClient.identify(
			new Identify()
				.set('email', user.email)
				.set('name', `${user.first_name} ${user.last_name}`),
		).promise;
	});

	//
	// C. Stop the capture when disabled, on logout, on user change or on unmount

	return () => {
		isCurrentCapture = false;
		// Removing the plugin shuts down the replay and sends the last batch
		enqueueSessionReplayTask(async () => await stopCapture?.());
	};
}
