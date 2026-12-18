'use client';

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { useSchoolsDetailSchoolId } from '@/components/schools/detail/use-schools-detail-school-id';
import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { CloseButton, IdTag, keepUrlParams, PublishStatusDisplay, Text, Toolbar } from '@tmlmobilidade/ui';
import { useRouter } from 'next/navigation';

/* * */

export function SchoolsDetailHeader() {
	//

	//
	// A. Setup variables

	const router = useRouter();

	const { schoolId } = useSchoolsDetailSchoolId();
	const { data } = useSchoolsDetailData();

	//
	// B. Handle actions

	const handleClose = () => {
		router.push(keepUrlParams(PAGE_REGISTRY.infrastructure.SCHOOLS_LIST));
	};

	//
	// C. Render components

	return (
		<Toolbar>
			<CloseButton onClick={handleClose} type="close" />
			<IdTag id={schoolId} copyOnClick />
			<PublishStatusDisplay value={data?.publish_status} disabled />
			<Text size="base" weight="semibold">{data?.name}</Text>
		</Toolbar>
	);
}
