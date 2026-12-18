'use client';

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { useSchoolsDetailSchoolId } from '@/components/schools/detail/use-schools-detail-school-id';
import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { CloseButton, IdTag, keepUrlParams, Label, PublishStatusDisplay, Toolbar } from '@tmlmobilidade/ui';
import { useRouter } from 'next/navigation';

/* * */

export function SchoolsDetailHeader() {
	//

	//
	// A. Setup variables

	const router = useRouter();

	const { schoolId } = useSchoolsDetailSchoolId();

	const { data: schoolData } = useSchoolsDetailData();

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
			<Label size="lg" singleLine>{schoolData?.name}</Label>
			<PublishStatusDisplay value={schoolData?.publish_status} disabled />
		</Toolbar>
	);
}
