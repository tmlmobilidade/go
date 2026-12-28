'use client';

import { Section, Select, StandardFormController } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { usePostersExtractV1FormContext } from '../PostersExtractV1Form.context';

/* * */

export function PostersExtractV1PropertiesCanvasProfile() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { capabilities, form } = usePostersExtractV1FormContext();

	//
	// B. Transform data

	const availableCanvasProfiles = [
		{ label: t('default:posterExport.PlanPostersExtractBody.canvasProfileAutomatic'), value: 'auto' },
		{ label: t('default:posterExport.PlanPostersExtractBody.canvas_profiles.a'), value: '0Master.A' },
		{ label: t('default:posterExport.PlanPostersExtractBody.canvas_profiles.b'), value: '0Master.B' },
		{ label: t('default:posterExport.PlanPostersExtractBody.canvas_profiles.c'), value: '0Master.C' },
		{ label: t('default:posterExport.PlanPostersExtractBody.canvas_profiles.f'), value: '0Master.F' },
	];

	//
	// B. Render components

	return (
		<Section gap="md">
			<StandardFormController
				control={form.control}
				name="canvas_profile"
				render={({ field, fieldState }) => (
					<Select
						data={availableCanvasProfiles}
						disabled={!capabilities.editEnabled}
						error={fieldState.error?.message}
						label={t('default:posterExport.PlanPostersExtractBody.canvasProfileLabel')}
						onChange={field.onChange}
						value={field.value}
						w="100%"
					/>
				)}
			/>
		</Section>
	);
}
