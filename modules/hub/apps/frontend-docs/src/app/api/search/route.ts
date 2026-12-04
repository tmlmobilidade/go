/* * */

import { sourceReference } from '@/lib/source';
import { createFromSource } from 'fumadocs-core/search/server';

/* * */

export const { GET } = createFromSource(sourceReference, {
	language: 'portuguese',
});
