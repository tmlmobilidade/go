'use client';

import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type EventsPatternsResponse } from '@tmlmobilidade/go-offer-pckg-types';
import { MenuItem } from '@tmlmobilidade/ui';

/* * */

export function EventsDetailPatternsMenuItem({ item: pattern }: { item: EventsPatternsResponse[number] }) {
	return (
		<MenuItem
			description={pattern.headsign}
			href={PAGE_REGISTRY.offer.PATTERN_DETAIL(pattern.line_id, pattern.route_id, pattern._id)}
			rel="noopener noreferrer"
			target="_blank"
			title={pattern.code}
		/>
	);
}
