'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Extraction } from '@tmlmobilidade/go-types-extractions';
import { fetchApiData, LockButton, useExtractionsListData, useHandleAction } from '@tmlmobilidade/ui';

/* * */

interface ExtractionsListActionLockProps {
	extractionItem: Extraction
}

/* * */

/* * */

export function ExtractionsListActionLock({ extractionItem }: ExtractionsListActionLockProps) {
	//

	//
	// A. Setup variables

	const { mutate } = useExtractionsListData();

	//
	// B. Handle actions

	const { action: handleLock, isLoading } = useHandleAction({
		fetchFn: async () => await fetchApiData<Extraction[]>({ url: API_REGISTRY.core.EXTRACTIONS_LOCK(extractionItem._id) }),
		onSuccess: response => mutate(response),
	});

	//
	// C. Render components

	return (
		<LockButton
			isLoading={isLoading}
			isLocked={extractionItem?.is_locked}
			onClick={handleLock}
		/>
	);
}
