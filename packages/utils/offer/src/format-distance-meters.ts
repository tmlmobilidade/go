/* * */

const KM_THRESHOLD_METERS = 1000;

export interface FormatDistanceMetersOptions {
	kmFractionDigits?: number
}

/**
 * Formats a length in meters for display. Values from 1000 m upward are shown in km.
 */
export function formatDistanceMeters(meters: number, options: FormatDistanceMetersOptions = {}): string {
	const { kmFractionDigits = 1 } = options;
	if (!Number.isFinite(meters)) return '0 m';

	const absoluteMeters = Math.max(0, meters);
	if (absoluteMeters >= KM_THRESHOLD_METERS) {
		return `${(absoluteMeters / 1000).toFixed(kmFractionDigits)} km`;
	}

	return `${Math.round(absoluteMeters)} m`;
}