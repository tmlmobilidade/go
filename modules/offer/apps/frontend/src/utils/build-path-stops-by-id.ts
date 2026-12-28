import { type PatternsDetailPathItem, type PatternsStopListItem } from '@tmlmobilidade/go-offer-pckg-types';

/* * */

export type PathStopPopupData = Pick<PatternsStopListItem, '_id' | 'flags' | 'location' | 'name'>;

export function buildPathStopsById(
	path: PatternsDetailPathItem[],
	listStops: PatternsStopListItem[] = [],
): Map<string, PathStopPopupData> {
	const entries = listStops.map(stop => [String(stop._id), stop] as const);

	for (const pathItem of path) {
		if (!pathItem.stop) continue;

		const stopId = String(pathItem.stop._id);
		if (entries.some(([id]) => id === stopId)) continue;

		entries.push([stopId, {
			_id: pathItem.stop._id,
			flags: pathItem.stop.flags ?? [],
			latitude: pathItem.stop.latitude,
			location: pathItem.stop.location,
			longitude: pathItem.stop.longitude,
			name: pathItem.stop.name,
		}]);
	}

	return new Map(entries);
}