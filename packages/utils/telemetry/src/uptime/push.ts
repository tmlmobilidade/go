/* * */

import { getUptimeConfig, type UptimeApp, type UptimeModule } from './uptime-configs.js';

export type UptimeStatus = 'up' | 'down';

export type PushUptimeOptions = {
	status?: UptimeStatus
	msg?: string
	pingMs?: number
};

/** Drop UI query junk (`?status=up&msg=OK&ping=`) so we always set params ourselves. */
function basePushUrl(raw: string): string {
	if (!raw) return '';
	try {
		const url = new URL(raw);
		return `${url.origin}${url.pathname}`;
	}
	catch {
		return raw.split('?')[0] ?? '';
	}
}

/**
 * Send one heartbeat to an Uptime Kuma Push monitor.
 * No-ops when the URL is empty. Never throws — monitoring must not kill the worker.
 */
export async function pushUptime<Mod extends UptimeModule>(
	module: Mod,
	app: UptimeApp<Mod>,
	options: PushUptimeOptions = {},
): Promise<void> {
	const pushUrl = basePushUrl(getUptimeConfig(module, app, 'push_url'));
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
