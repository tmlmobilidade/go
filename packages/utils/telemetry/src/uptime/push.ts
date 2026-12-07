/* * */

import { resolveUptimePushUrl } from './resolve-push-url.js';

export type UptimeStatus = 'up' | 'down';

export type PushUptimeOptions = {
	/** Override the push URL. Defaults to `UPTIME_KUMA_PUSH_URL`. */
	pushUrl?: string
	status?: UptimeStatus
	msg?: string
	pingMs?: number
};

/**
 * Send one heartbeat to an Uptime Kuma Push monitor.
 * No-ops when the URL is empty. Never throws — monitoring must not kill the worker.
 */
export async function pushUptime(options: PushUptimeOptions = {}): Promise<void> {
	const pushUrl = resolveUptimePushUrl(options.pushUrl);
	if (!pushUrl) return;

	const url = new URL(pushUrl);
	url.searchParams.set('status', options.status ?? 'up');
	url.searchParams.set('msg', options.msg ?? 'OK');
	if (options.pingMs != null) {
		url.searchParams.set('ping', String(Math.round(options.pingMs)));
	}

	try {
		await fetch(url, { method: 'GET', signal: AbortSignal.timeout(5_000) });
	}
	catch {
		// ignore
	}
}
