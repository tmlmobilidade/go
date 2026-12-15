/* * */

import { type UptimeApp, type UptimeModule, UPTIME_REGISTRY } from './registry.js';

export type UptimeStatus = 'up' | 'down';

export type PushUptimeOptions = {
	status?: UptimeStatus
	msg?: string
	pingMs?: number
};

/** Keep under Kuma’s typical 60s push window so we do not flap while traffic is continuous. */
const UP_THROTTLE_MS = 20_000;
const lastUpAt = new Map<string, number>();

/**
 * Send one heartbeat to an Uptime Kuma Push monitor.
 * No-ops outside `prd` or when the URL is missing. Never throws.
 */
export async function pushUptime<Mod extends UptimeModule>(
	module: Mod,
	app: UptimeApp<Mod>,
	options: PushUptimeOptions = {},
): Promise<void> {
	//if ((process.env.ENVIRONMENT ?? process.env.NEXT_PUBLIC_ENVIRONMENT ?? 'dev') !== 'prd') return;

	const pushUrl = UPTIME_REGISTRY[module][app] as string;
	if (!pushUrl) return;

	const status = options.status ?? 'up';
	const key = `${String(module)}/${String(app)}`;
	if (status === 'up') {
		const now = Date.now();
		if ((lastUpAt.get(key) ?? 0) + UP_THROTTLE_MS > now) return;
	}

	const url = new URL(pushUrl);
	url.searchParams.set('status', status);
	url.searchParams.set('msg', options.msg ?? 'OK');
	if (options.pingMs != null) {
		url.searchParams.set('ping', String(Math.round(options.pingMs)));
	}

	try {
		await fetch(url, { method: 'GET', signal: AbortSignal.timeout(5_000) });
		if (status === 'up') lastUpAt.set(key, Date.now());
	}
	catch {
		// ignore — do not advance throttle on failed push
	}
}
