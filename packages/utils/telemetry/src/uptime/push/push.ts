/* * */

import { getNormalizedEnvironment } from '@tmlmobilidade/go-consts-environment';

import { UptimeMonitorPushRegistryValues } from './registry.js';

/**
 * Represents a module within the Uptime Monitor registry.
 */
type UptimeMonitorRegistyModule = keyof typeof UptimeMonitorPushRegistryValues;

/**
 * Represents an app within a specific module of the Uptime Monitor registry.
 */
type UptimeMonitorRegistyApp<Module extends UptimeMonitorRegistyModule> = keyof typeof UptimeMonitorPushRegistryValues[Module];

/**
 * Send one heartbeat to an Uptime Kuma Push monitor.
 * No-ops when the URL is missing. Never throws.
 * `up` starts keepalive immediately; only an explicit `down` stops it.
 * @param module The module within the Uptime Monitor registry.
 * @param app The app within the specified module.
 * @param status The status to report ('up' or 'down'). Defaults to 'up' if not explicitly specified.
 */
export async function push<Module extends UptimeMonitorRegistyModule>(module: Module, app: UptimeMonitorRegistyApp<Module>, status: 'down' | 'up' = 'up'): Promise<void> {
	//

	//
	// Retrieve the correct URL for the specified module, app and environment
	// from the uptime registry. Skip if no URL is available.

	const currentEnvironment = getNormalizedEnvironment();

	const pushUrl = UptimeMonitorPushRegistryValues[module][app][currentEnvironment];

	if (!pushUrl) return;

	//
	// Prepare the URL based on the given status.
	// Defaults to 'up' if no explicit status is provided.

	const preparedUrl = new URL(pushUrl);

	preparedUrl.searchParams.set('status', status === 'down' ? 'down' : 'up');

	//
	// Execute the request to the prepared URL.
	// Do not wait for the response; fire-and-forget.

	try {
		fetch(preparedUrl, { method: 'GET', signal: AbortSignal.timeout(5_000) });
	} catch {
		console.log(`Uptime push failed for module: ${module}, app: ${String(app)}, environment: ${currentEnvironment}`);
	}
}
