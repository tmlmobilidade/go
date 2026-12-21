import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

interface SampleNotificationDependencies {
	now: () => number
	request: typeof fetch
	subscriptions: Pick<typeof goDb.hub.arrivalSubscriptions, 'claimDailyNotification' | 'findMany'>
}

/** Polls subscriptions and sends at most one HTTP request per subscription per UTC day. */
export async function sendSampleNotifications({ now = Date.now, request = fetch, subscriptions = goDb.hub.arrivalSubscriptions }: Partial<SampleNotificationDependencies> = {}) {
	const activeSubscriptions = await subscriptions.findMany({ status: 'active' });

	for (const subscription of activeSubscriptions) {
		try {
			const claim = await subscriptions.claimDailyNotification(subscription._id, now());
			if (!claim) continue;

			const response = await request(claim.callback_url, {
				body: JSON.stringify({
					data: claim.data,
					sample: true,
					subscription_id: claim._id,
					timestamp: claim.last_triggered_at,
					type: 'arrival.notification',
				}),
				headers: { 'content-type': 'application/json' },
				method: 'POST',
				redirect: 'error',
				signal: AbortSignal.timeout(5_000),
			});
			await response.body?.cancel();
			if (!response.ok) Logger.error({ message: `Sample callback for ${subscription._id} returned HTTP ${response.status}` });
		} catch (error) {
			Logger.error({ error, message: `Failed to send sample notification for ${subscription._id}` });
		}
	}
}
