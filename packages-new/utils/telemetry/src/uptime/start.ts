/* * */

import { pushUptime } from './push.js';
import { resolveUptimePushUrl } from './resolve-push-url.js';

export type StartUptimeOptions = {
	/** Override the push URL. Defaults to `UPTIME_KUMA_PUSH_URL`. */
	pushUrl?: string
	/** Heartbeat interval. Default 60s. */
	intervalMs?: number
	msg?: string
};

export type StartUptimeHandle = {
	stop: () => void
};

/**
 * Push `up` to Uptime Kuma on an interval for the life of the process.
 * No-ops when the URL is empty.
 */
export function startUptime(options: StartUptimeOptions = {}): StartUptimeHandle {
	const pushUrl = resolveUptimePushUrl(options.pushUrl);
	const intervalMs = options.intervalMs ?? 60_000;
	const msg = options.msg ?? 'OK';

	if (!pushUrl) {
		return { stop() {} };
	}

	let stopped = false;
	let timer: NodeJS.Timeout | undefined;

	const tick = async () => {
		if (stopped) return;
		await pushUptime({ msg, pushUrl, status: 'up' });
		if (!stopped) timer = setTimeout(tick, intervalMs);
	};

	void tick();

	return {
		stop() {
			stopped = true;
			if (timer) clearTimeout(timer);
		},
	};
}
