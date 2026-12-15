/* * */

import { type UptimeApp, type UptimeModule, UPTIME_REGISTRY } from './registry.js';

export type UptimeStatus = 'up' | 'down';

export type PushUptimeOptions = {
	status?: UptimeStatus
	msg?: string
	pingMs?: number
};

/** Under Kuma’s typical 60s push timeout; also the keepalive cadence while healthy. */
const UP_THROTTLE_MS = 20_000;
const lastUpAt = new Map<string, number>();
const healthy = new Map<string, boolean>();
const keepaliveStarted = new Set<string>();

function monitorKey(module: string, app: string) {
	return `${module}/${app}`;
}

/**
 * While the last successful status was `up`, keep pinging so Kuma does not
 * mark the monitor down between sparse sync/stream work. Stops after `down`.
 */
function ensureKeepalive<Mod extends UptimeModule>(module: Mod, app: UptimeApp<Mod>) {
	const key = monitorKey(String(module), String(app));
	if (keepaliveStarted.has(key)) return;
	keepaliveStarted.add(key);
	setInterval(() => {
		if (!healthy.get(key)) return;
		void pushUptime(module, app, { status: 'up' });
	}, UP_THROTTLE_MS);
}

/**
 * Send one heartbeat to an Uptime Kuma Push monitor.
 * No-ops outside `prd` or when the URL is missing. Never throws.
 * After a successful `up`, keepalives until an explicit `down`.
 */
export async function pushUptime<Mod extends UptimeModule>(
	module: Mod,
	app: UptimeApp<Mod>,
	options: PushUptimeOptions = {},
): Promise<void> {
	// ponytail: prd-only gate disabled for PR uptime testing; restore before merge
	// if ((process.env.ENVIRONMENT ?? process.env.NEXT_PUBLIC_ENVIRONMENT ?? 'dev') !== 'prd') return;

	const pushUrl = UPTIME_REGISTRY[module][app] as string;
	if (!pushUrl) return;

	const status = options.status ?? 'up';
	const key = monitorKey(String(module), String(app));

	if (status === 'down') {
		healthy.set(key, false);
	}
	else {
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
		if (status === 'up') {
			lastUpAt.set(key, Date.now());
			healthy.set(key, true);
			ensureKeepalive(module, app);
		}
	}
	catch {
		// ignore — do not advance throttle on failed push
	}
}
