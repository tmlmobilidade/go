/* * */

/**
 * Loads the Amplitude SDKs and creates a new Browser SDK instance.
 * The SDKs are imported dynamically so they are only loaded in the browser
 * and only for users who opted in.
 */
export async function createAmplitudeClient() {
	const { createInstance } = await import('@amplitude/analytics-browser');
	const { sessionReplayPlugin } = await import('@amplitude/plugin-session-replay-browser');
	return { amplitude: createInstance(), sessionReplayPlugin };
}
