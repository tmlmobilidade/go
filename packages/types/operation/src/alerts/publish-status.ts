/* * */

import { type Alert } from '@/alerts/alert.js';
import { type PublishStatus, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';

/* * */

export type AlertPublishWindow = Pick<Alert, 'publish_end_date' | 'publish_start_date' | 'publish_status'>;

/**
 * Resolves the effective publish status of an alert at a given timestamp.
 * Draft and archived alerts preserve their stored status; published alerts
 * become archived once their configured publish_end_date is reached.
 * @param alert The alert publish status and schedule fields.
 * @param now Current timestamp in Unix milliseconds.
 * @returns The effective publish status.
 */
export function resolveAlertPublishStatus(alert: AlertPublishWindow, now: number | UnixMilliseconds = Date.now()): PublishStatus {
	if (alert.publish_status !== 'published') return alert.publish_status;
	if (alert.publish_end_date !== null && alert.publish_end_date !== undefined && alert.publish_end_date <= now) return 'archived';
	return 'published';
}

/**
 * Returns whether an alert should be publicly exposed in feeds at a given timestamp.
 * Publication follows the half-open window [publish_start_date, publish_end_date).
 * @param alert The alert publish status and schedule fields.
 * @param now Current timestamp in Unix milliseconds.
 * @returns True if the alert is published and within its active publication window.
 */
export function isAlertPublic(alert: AlertPublishWindow, now: number | UnixMilliseconds = Date.now()): boolean {
	if (resolveAlertPublishStatus(alert, now) !== 'published') return false;
	if (alert.publish_start_date !== null && alert.publish_start_date !== undefined && alert.publish_start_date > now) return false;
	return true;
}

/**
 * Builds the MongoDB filter matching publicly active alerts for an agency at a given timestamp.
 * @param agencyId The agency identifier.
 * @param now Current timestamp in Unix milliseconds.
 * @returns A MongoDB filter matching alerts active in public feeds.
 */
export function buildPublicAlertsFilter(agencyId: string, now: number | UnixMilliseconds = Date.now()) {
	const currentTime = now as UnixMilliseconds;
	return {
		$and: [
			{
				$or: [
					{ publish_start_date: null },
					{ publish_start_date: { $lte: currentTime } },
				],
			},
			{
				$or: [
					{ publish_end_date: null },
					{ publish_end_date: { $gt: currentTime } },
				],
			},
		],
		agency_id: agencyId,
		publish_status: 'published' as const,
	};
}

/**
 * Builds the MongoDB filter matching published alerts whose publish_end_date has elapsed.
 * @param now Current timestamp in Unix milliseconds.
 * @returns A MongoDB filter matching expired published alerts.
 */
export function buildExpiredAlertsFilter(now: number | UnixMilliseconds = Date.now()) {
	const currentTime = now as UnixMilliseconds;
	return {
		publish_end_date: { $lte: currentTime, $ne: null },
		publish_status: 'published' as const,
	};
}

/**
 * Builds the MongoDB aggregation $set stage that derives effective publish_status
 * so expired published alerts appear as archived even before background archival runs.
 * @param now Current timestamp in Unix milliseconds.
 * @returns A MongoDB aggregation $set stage.
 */
export function buildEffectiveAlertPublishStatusStage(now: number | UnixMilliseconds = Date.now()) {
	return {
		$set: {
			publish_status: {
				$cond: {
					else: '$publish_status',
					if: {
						$and: [
							{ $eq: ['$publish_status', 'published'] },
							{ $isNumber: '$publish_end_date' },
							{ $lte: ['$publish_end_date', now] },
						],
					},
					then: 'archived',
				},
			},
		},
	};
}
