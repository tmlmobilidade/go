'use client';

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { Divider, Pane } from '@tmlmobilidade/ui';

import { SchoolsDetailFootnote } from '../SchoolsDetailFootnote';
import { SchoolsDetailHeader } from '../SchoolsDetailHeader';
import { SchoolsDetailSectionEducation } from '../SchoolsDetailSectionEducation';
import { SchoolsDetailSectionGeneral } from '../SchoolsDetailSectionGeneral';
import { SchoolsDetailSectionLocation } from '../SchoolsDetailSectionLocation';
import { SchoolsDetailSectionOperations } from '../SchoolsDetailSectionOperations';

/* * */

export function SchoolsDetail() {
	//

	//
	// A. Setup variables

	const { isLoading } = useSchoolsDetailData();

	//
	// B. Render components

	return (
		<Pane header={[<SchoolsDetailHeader key="header" />]} isLoading={isLoading}>
			<Divider />
			<SchoolsDetailSectionGeneral />
			<SchoolsDetailSectionLocation />
			<SchoolsDetailSectionEducation />
			<SchoolsDetailSectionOperations />
			<SchoolsDetailFootnote />
		</Pane>
	);
}
