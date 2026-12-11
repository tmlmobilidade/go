/* * */

import { pushUptime } from './push.js';
import { type UptimeApp, type UptimeModule } from './uptime-configs.js';

export type StartUptimeOptions = {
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
export function startUptime<Mod extends UptimeModule>(
	module: Mod,
	app: UptimeApp<Mod>,
	options: StartUptimeOptions = {},
): StartUptimeHandle {
	const intervalMs = options.intervalMs ?? 60_000;
	const msg = options.msg ?? 'OK';

	let stopped = false;
	let timer: NodeJS.Timeout | undefined;

	const tick = async () => {
		if (stopped) return;
		await pushUptime(module, app, { msg, status: 'up' });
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
