/* * */

import { Logger } from '../logger/index.js';

let missingEnvWarned = false;

/**
 * Resolve the Uptime Kuma push URL from options or `UPTIME_KUMA_PUSH_URL`.
 * Warns once when the env var is unset and no override was passed.
 */
export function resolveUptimePushUrl(pushUrl?: string): string {
	if (pushUrl) return pushUrl;

	const fromEnv = process.env.UPTIME_KUMA_PUSH_URL ?? '';
	if (fromEnv) return fromEnv;

	if (!missingEnvWarned) {
		missingEnvWarned = true;
		Logger.warning({ message: 'UPTIME_KUMA_PUSH_URL is not set; Uptime Kuma heartbeats are disabled.' });
	}

	return '';
}
