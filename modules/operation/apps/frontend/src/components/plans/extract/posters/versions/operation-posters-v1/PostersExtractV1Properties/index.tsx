'use client';

import { Divider } from '@tmlmobilidade/ui';

import { PostersExtractV1PropertiesCanvasProfile } from '../PostersExtractV1PropertiesCanvasProfile';
import { PostersExtractV1PropertiesFilters } from '../PostersExtractV1PropertiesFilters';
import { PostersExtractV1PropertiesPlanIds } from '../PostersExtractV1PropertiesPlanIds';
import { PostersExtractV1PropertiesStartDate } from '../PostersExtractV1PropertiesStartDate';
import { PostersExtractV1PropertiesTemplateDates } from '../PostersExtractV1PropertiesTemplateDates';

/* * */

export function PostersExtractV1Properties() {
	return (
		<>

			<Divider />

			<PostersExtractV1PropertiesPlanIds />

			<Divider />

			<PostersExtractV1PropertiesStartDate />

			<Divider />

			<PostersExtractV1PropertiesTemplateDates />

			<Divider />

			<PostersExtractV1PropertiesFilters />

			<Divider />

			<PostersExtractV1PropertiesCanvasProfile />

		</>
	);
}
