/* * */

import { type PatternsStopListItem } from '@tmlmobilidade/go-offer-pckg-types';
import { type StopId } from '@tmlmobilidade/go-types-infrastructure';

/* * */

type StopSearchableItem = Pick<PatternsStopListItem, '_id' | 'flags' | 'location' | 'name'>;

type StopOptionItem = Partial<StopSearchableItem> & Pick<StopSearchableItem, '_id' | 'name'>;

interface CreateStopOptionsParams {
	excludeStopIds: StopId[]
	results: StopSearchableItem[]
	value: null | StopOptionItem
}

/* * */

function normalizeStopId(stopId: StopId): string {
	return String(stopId);
}

export function getStopAgencyIds(stop: Pick<PatternsStopListItem, 'flags'>): string[] {
	return [...new Set(stop.flags.flatMap(flag => flag.agency_ids))].sort();
}

export function getStopFlagStopIds(stop: Pick<PatternsStopListItem, 'flags'>): string[] {
	return [...new Set(stop.flags.map(flag => flag.stop_id).filter(stopId => stopId.length > 0))].sort();
}

export function getStopLocationLabel(stop: Partial<Pick<PatternsStopListItem, 'location'>>): string {
	if (!stop.location) return '';
	const names = [stop.location.primary, stop.location.secondary, stop.location.tertiary, stop.location.neighbourhood]
		.filter(item => item?.name)
		.map(item => item.name)
		.filter((name, index, levelNames) => levelNames.indexOf(name) === index);

	return names.slice(-2).join(' > ');
}

export function getStopSearchKeywords(stop: Partial<StopSearchableItem> & Pick<StopSearchableItem, '_id' | 'name'>): string {
	return [
		stop.name,
		String(stop._id),
		getStopLocationLabel(stop),
		...getStopAgencyIds({ flags: stop.flags ?? [] }),
		...getStopFlagStopIds({ flags: stop.flags ?? [] }),
	].join(' ');
}

export function filterStopSearchResults<T extends StopSearchableItem>(stops: T[], query: string): T[] {
	const normalizedQuery = query.trim().toLocaleLowerCase();
	if (normalizedQuery.length < 2) return [];

	return stops.filter(stop =>
		normalizeStopId(stop._id).toLocaleLowerCase().includes(normalizedQuery)
		|| stop.name.toLocaleLowerCase().includes(normalizedQuery)
		|| (stop.location && Object.values(stop.location).some(location => location?.name.toLocaleLowerCase().includes(normalizedQuery)))
		|| stop.flags.some(flag => flag.agency_ids.some(agencyId => agencyId.toLocaleLowerCase().includes(normalizedQuery)))
		|| stop.flags.some(flag => flag.stop_id.toLocaleLowerCase().includes(normalizedQuery)),
	).slice(0, 25);
}

export function createStopOptions({ excludeStopIds, results, value }: CreateStopOptionsParams) {
	const excludedIds = new Set(excludeStopIds.map(normalizeStopId));
	const seenIds = new Set<string>();
	const items: StopOptionItem[] = [];

	for (const stop of results) {
		const stopId = normalizeStopId(stop._id);
		if (excludedIds.has(stopId) || seenIds.has(stopId)) continue;
		seenIds.add(stopId);
		items.push(stop);
	}

	if (value) {
		const selectedId = normalizeStopId(value._id);
		if (!seenIds.has(selectedId) && !excludedIds.has(selectedId)) {
			items.unshift(value);
		}
	}

	return items.map(stop => ({
		keywords: getStopSearchKeywords(stop),
		label: `${stop.name} #${normalizeStopId(stop._id)}`,
		value: normalizeStopId(stop._id),
	}));
}
