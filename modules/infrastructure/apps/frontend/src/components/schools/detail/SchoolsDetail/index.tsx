'use client';

import { SchoolsDetailFootnote } from '@/components/schools/detail/SchoolsDetailFootnote';
import { useSchoolsDetailFormContext } from '@/components/schools/detail/SchoolsDetailForm.context';
import { SchoolsDetailHeader } from '@/components/schools/detail/SchoolsDetailHeader';
import { SchoolsDetailSectionAddress } from '@/components/schools/detail/SchoolsDetailSectionAddress';
import { SchoolsDetailSectionAdministrative } from '@/components/schools/detail/SchoolsDetailSectionAdministrative';
import { SchoolsDetailSectionEducation } from '@/components/schools/detail/SchoolsDetailSectionEducation';
import { SchoolsDetailSectionGeneral } from '@/components/schools/detail/SchoolsDetailSectionGeneral';
import { SchoolsDetailSectionOperations } from '@/components/schools/detail/SchoolsDetailSectionOperations';
import { SchoolsDetailSectionOrganization } from '@/components/schools/detail/SchoolsDetailSectionOrganization';
import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { ErrorDisplay, LoadingOverlay, Pane } from '@tmlmobilidade/ui';

/* * */

export function SchoolsDetail() {
	//

	//
	// A. Setup variables

	const { status } = useSchoolsDetailFormContext();

	const { error } = useSchoolsDetailData();

	//
	// B. Render components

	if (status.isLoading) {
		return <LoadingOverlay />;
	}

	if (error) {
		return <ErrorDisplay message={error} />;
	}

	return (
		<Pane header={[<SchoolsDetailHeader key="header" />]}>
			<SchoolsDetailSectionGeneral />
			<SchoolsDetailSectionOrganization />
			<SchoolsDetailSectionAddress />
			<SchoolsDetailSectionAdministrative />
			<SchoolsDetailSectionEducation />
			<SchoolsDetailSectionOperations />
			<SchoolsDetailFootnote />
		</Pane>
	);
}
