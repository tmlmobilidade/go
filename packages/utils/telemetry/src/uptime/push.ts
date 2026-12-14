/* * */

import { getEnvironmentValue } from '@tmlmobilidade/go-consts-environment';
import { type UptimeApp, type UptimeModule, UPTIME_REGISTRY } from '@tmlmobilidade/go-consts-registries';

export type UptimeStatus = 'up' | 'down';

export type PushUptimeOptions = {
	status?: UptimeStatus
	msg?: string
	pingMs?: number
};

/** Throttle successful heartbeats so busy streams do not flood Kuma. */
const UP_THROTTLE_MS = 60_000;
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
	// if (getEnvironmentValue() !== 'prd') return;

	const pushUrl = UPTIME_REGISTRY[module][app];
	if (!pushUrl) return;

	const status = options.status ?? 'up';
	if (status === 'up') {
		const key = `${String(module)}/${String(app)}`;
		const now = Date.now();
		if ((lastUpAt.get(key) ?? 0) + UP_THROTTLE_MS > now) return;
		lastUpAt.set(key, now);
	}

	const url = new URL(pushUrl);
	url.searchParams.set('status', status);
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
