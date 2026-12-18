/* * */

import { push } from './push/push.js';

/**
 * Provides a unified interface for monitoring uptime status of applications and modules.
 * Currently supports sending heartbeat signals to Uptime Kuma Push monitors.
 */
export const UptimeMonitor = {
	push,
};
