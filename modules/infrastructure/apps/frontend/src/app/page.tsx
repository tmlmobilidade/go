/* * */

import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { redirect } from 'next/navigation';

/* * */

export default function Page() {
	redirect(PAGE_REGISTRY.infrastructure.STOPS_LIST);
}
