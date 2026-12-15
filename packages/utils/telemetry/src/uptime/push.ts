/* * */

import { type UptimeApp, type UptimeModule, UPTIME_REGISTRY } from './registry.js';

export type UptimeStatus = 'up' | 'down';

export type PushUptimeOptions = {
	status?: UptimeStatus
	msg?: string
	pingMs?: number
};

/** Keep well under Kuma’s typical 60s push timeout. */
const UP_INTERVAL_MS = 15_000;
const lastUpAt = new Map<string, number>();
const healthy = new Map<string, boolean>();
const keepaliveStarted = new Set<string>();

function monitorKey(module: string, app: string) {
	return `${module}/${app}`;
}

/**
 * Keep pinging while the last requested status was `up`, so Kuma does not
 * mark the monitor down between work. Stops after an explicit `down`.
 */
function ensureKeepalive<Mod extends UptimeModule>(module: Mod, app: UptimeApp<Mod>) {
	const key = monitorKey(String(module), String(app));
	if (keepaliveStarted.has(key)) return;
	keepaliveStarted.add(key);
	setInterval(() => {
		if (!healthy.get(key)) return;
		void pushUptime(module, app, { status: 'up' });
	}, UP_INTERVAL_MS);
}

/**
 * Send one heartbeat to an Uptime Kuma Push monitor.
 * No-ops when the URL is missing. Never throws.
 * `up` starts keepalive immediately; only an explicit `down` stops it.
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
		// Optimistic: keep trying even if this fetch fails (network blip).
		healthy.set(key, true);
		ensureKeepalive(module, app);
		const now = Date.now();
		if ((lastUpAt.get(key) ?? 0) + UP_INTERVAL_MS > now) return;
		// Reserve the slot before await so concurrent callers do not stampede.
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
		// ignore — keepalive will retry
	}
}
